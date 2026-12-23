package ai.aurora.lens;

import android.Manifest;
import android.app.Activity;
import android.bluetooth.BluetoothAdapter;
import android.bluetooth.BluetoothA2dp;
import android.bluetooth.BluetoothDevice;
import android.bluetooth.BluetoothHeadset;
import android.bluetooth.BluetoothProfile;
import android.content.BroadcastReceiver;
import android.content.ClipData;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.pm.ActivityInfo;
import android.content.pm.PackageManager;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Color;
import android.graphics.Matrix;
import android.hardware.Sensor;
import android.hardware.SensorEvent;
import android.hardware.SensorEventListener;
import android.hardware.SensorManager;
import android.location.Location;
import android.location.LocationListener;
import android.location.LocationManager;
import android.media.AudioAttributes;
import android.media.AudioDeviceInfo;
import android.media.AudioManager;
import android.media.MediaPlayer;
import android.media.session.MediaSession;
import android.media.session.PlaybackState;
import android.media.ExifInterface;
import android.media.MediaCodec;
import android.media.MediaExtractor;
import android.media.MediaFormat;
import android.media.MediaMetadataRetriever;
import android.media.MediaMuxer;
import android.net.Uri;
import android.net.ConnectivityManager;
import android.net.Network;
import android.net.NetworkCapabilities;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.widget.FrameLayout;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.view.View;
import android.view.KeyEvent;
import android.view.Window;
import android.webkit.ConsoleMessage;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.ArrayList;
import java.io.File;
import java.io.FileOutputStream;
import java.io.ByteArrayOutputStream;
import java.nio.ByteBuffer;
import java.util.Locale;

/**
 * JERSIX AI · Activity
 * 原生桥：真实 BLE（GlassLink）、可选云端模型（AiClient）、系统语音识别、TTS、文件选择。
 * UI：assets/index.html（本地离线页面，无远程脚本/样式）。
 */
public class MainActivity extends Activity {
    public static MainActivity INSTANCE;
    private WebView web;
    private String glassesVoiceSegments = "";
    private boolean captureKeysEnabled = false;
    private boolean captureForeground = false;
    private MediaSession mediaSession;   // 接管眼镜经经典蓝牙上报的媒体键（镜腿触摸/按键）
    private long lastGlassShutterMs = 0;
    private IntentClassifier intentClassifier;   // 端侧语音意图分类（对齐 HeyCyan）
    private String intentLanguage = "zh";
    private WifiBridge wifi;
    private GlassLink link;
    private AiClient ai;
    private AmapClient amap;
    private WebSearchClient webSearch;
    private DeepSeekAsrClient deepAsr;                 // v2.17.0 云端 ASR（DeepSeek 官网）
    private volatile boolean fileTranscribeMode = false; // v2.19.5：区分文件转写与眼镜语音的 ASR 回调
    private ByteArrayOutputStream glassesPcmBuf = null; // 累积眼镜 PCM，供云端 ASR 一次性上传
    private static final int CLOUD_ASR_MAX_BYTES = 8 * 1024 * 1024;
    private GeoIpClient geoIp;
    private SensorManager sportSensorManager;
    private Sensor sportStepSensor;
    private SensorEventListener sportStepListener;
    private boolean sportActive = false;
    private int sportBase = -1;
    private int sportSteps = 0;
    private long sportStartedAt = 0;
    private long sportFinalElapsed = 0;
    private boolean pendingLocate = false;
    private LocationManager navLocationManager;
    private LocationListener navLocationListener;
    private boolean navTrackingWanted = false;
    private long navLastLocationEmit = 0;
    private boolean askedSportPerm = false;
    private static final int RE_PERMS_LOCATION = 8104;
    private static final int RE_PERMS_SPORT = 8105;
    private boolean askedBt = false;
    private ValueCallback<Uri[]> fileCallback;
    private static final int RE_FILE = 8101;
    private static final int RE_AUDIO = 8106;  // v2.19.5 文件转写选音频
    private static final int RE_PERMS_BT = 8102;
    private static final int RE_PERMS_MIC = 8103;
    private boolean backPending = false;
    private AgoraCall agoraCall;   // Agora RTC 视频通话（完整功能）
    private DoubaoAstClient astClient;   // v2.18.0 豆包同传 2.0
    private boolean astActive = false;   // 同传是否进行中（眼镜音频同时送同传）
    private FrameLayout videoOverlay; // 覆盖在 WebView 上的视频层
    private MediaGenClient mediaGen;     // AI 创作（多米：生图/生视频/音乐）
    private boolean immersiveCall = false;
    private boolean pendingVoice = false;
    private org.vosk.Model voskModel;
    private org.vosk.Recognizer voskRecognizer;
    private org.vosk.android.SpeechService voskService;
    private boolean voskPreparing = false;
    private boolean voskFailed = false;
    private boolean pendingVoskStart = false;

    private SpeechRecognizer speech;
    private boolean listening = false;
    private TextToSpeech tts;
    private boolean ttsReady = false;
    private File ttsTestFile;
    private AudioManager audioManager;
    private MediaPlayer glassesReplyPlayer;
    private int replyGeneration = 0;
    private File replyWav;
    private BluetoothAdapter btAdapter;
    private BroadcastReceiver btReceiver;
    private BluetoothA2dp btA2dp;
    private BluetoothHeadset btHeadset;
    private final BluetoothProfile.ServiceListener btProfileListener = new BluetoothProfile.ServiceListener() {
        @Override public void onServiceConnected(int profile, BluetoothProfile proxy) {
            try {
                if (proxy == null || btAdapter == null) return;
                BluetoothDevice d = btAdapter.getRemoteDevice(link.mac);
                String kind = profile == BluetoothProfile.A2DP ? "A2DP" : profile == BluetoothProfile.HEADSET ? "HEADSET" : ("profile" + profile);
                if (proxy instanceof BluetoothA2dp) btA2dp = (BluetoothA2dp) proxy;
                if (proxy instanceof BluetoothHeadset) btHeadset = (BluetoothHeadset) proxy;
                java.lang.reflect.Method m = proxy.getClass().getMethod("connect", BluetoothDevice.class);
                Object r = m.invoke(proxy, d);
                emitLog("眼镜音频配置 " + kind + " connect=" + r);
            } catch (Throwable t) { emitLog("眼镜音频配置连接失败 " + t); }
        }
        @Override public void onServiceDisconnected(int profile) { emitLog("眼镜音频配置服务断开 profile=" + profile); }
    };
    private void connectGlassesAudioProfiles() {
        try {
            if (btAdapter == null) return;
            BluetoothDevice d = btAdapter.getRemoteDevice(link.mac);
            emitLog("眼镜蓝牙音频配对状态 bond=" + d.getBondState());
            if (d.getBondState() != BluetoothDevice.BOND_BONDED) return;
            boolean a = btAdapter.getProfileProxy(this, btProfileListener, BluetoothProfile.A2DP);
            boolean h = btAdapter.getProfileProxy(this, btProfileListener, BluetoothProfile.HEADSET);
            emitLog("请求连接眼镜音频配置 A2DP=" + a + " HEADSET=" + h);
        } catch (Throwable t) { emitLog("请求连接眼镜音频配置失败 " + t); }
    }
    private boolean glassesVoiceArmed = false;
    private boolean glassesVoiceStreaming = false;
    private org.vosk.Recognizer glassesRecognizer;
    private io.github.jaredmdobson.concentus.OpusDecoder glassesDecoder;
    private int glassesVoiceSilenceMs = 1800;
    private int glassesVoiceFrames = 0;
    private long glassesPcmSamples = 0;
    private long glassesPcmAbs = 0;
    private int glassesPcmPeak = 0;
    private String lastGlassesPartial = "";
    private final Handler main = new Handler(Looper.getMainLooper());
    private final android.media.AudioDeviceCallback audioDeviceCb = new android.media.AudioDeviceCallback() {
        @Override public void onAudioDevicesAdded(AudioDeviceInfo[] added) { emitAudioRoute(); }
        @Override public void onAudioDevicesRemoved(AudioDeviceInfo[] removed) { emitAudioRoute(); }
    };

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        INSTANCE = this;
        Window w = getWindow();
        w.setStatusBarColor(Color.parseColor("#F2F4EF"));
        w.setNavigationBarColor(Color.WHITE);
        w.getDecorView().setSystemUiVisibility(
                View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);

        web = new WebView(this);
        web.setBackgroundColor(Color.parseColor("#F2F4EF"));
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        // WebView 收紧：仅加载 APK 内置 file:///android_asset 页面。
        // AllowFileAccess 保留给 android_asset；禁止 file URL 跨源/通用访问与 content 访问，
        // 远程页面无法借此读本地文件。桥接对象仅注入此本地页面（见下方导航拦截）。
        s.setAllowFileAccess(true);
        s.setAllowContentAccess(false);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setTextZoom(100);
        s.setAllowFileAccessFromFileURLs(false);
        s.setAllowUniversalAccessFromFileURLs(false);
        s.setJavaScriptCanOpenWindowsAutomatically(false);
        if (Build.VERSION.SDK_INT >= 26) s.setSafeBrowsingEnabled(true);
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView v, String url) {
                // 来源校验：只允许内置 asset 页面，外部链接不进入带桥接的 WebView。
                return url == null || !url.startsWith("file:///android_asset/");
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams params) {
                if (fileCallback != null) { fileCallback.onReceiveValue(null); }
                fileCallback = cb;
                try {
                    Intent i = new Intent(Intent.ACTION_GET_CONTENT);
                    i.addCategory(Intent.CATEGORY_OPENABLE);
                    i.setType("image/*");
                    startActivityForResult(Intent.createChooser(i, "选择一张照片交给JERSIX AI"), RE_FILE);
                } catch (Throwable t) {
                    fileCallback = null; emitLog("无法打开相册选择器");
                    return false;
                }
                return true;
            }
            @Override public boolean onConsoleMessage(ConsoleMessage m) {
                emitLog("JS " + m.lineNumber() + ": " + m.message());
                return true;
            }
        });

        ai = new AiClient(main, new AiClient.Callback() {
            @Override public void onResult(String id, boolean ok, int status, String content, String error) {
                try {
                    JSONObject o = new JSONObject();
                    o.put("event", "ai"); o.put("id", id); o.put("ok", ok); o.put("status", status);
                    if (content != null) o.put("content", content);
                    if (error != null) o.put("error", error);
                    emit(o);
                } catch (Throwable ignored) { }
            }
        });

        link = new GlassLink(this, new GlassLink.Listener() {
            @Override public void onState(String state, String detail) {
                try { JSONObject o = base("state"); o.put("state", state); o.put("detail", detail); emit(o); } catch (Throwable ignored) { }
                if (!"ready".equals(state) && glassesVoiceArmed) stopVoiceInternal();
                if ("ready".equals(state)) main.postDelayed(new Runnable() { @Override public void run() { emitAudioRoute(); } }, 1500);
            }
            @Override public void onBattery(int level, int flag) {
                try { JSONObject o = base("battery"); o.put("level", level); o.put("flag", flag); emit(o); } catch (Throwable ignored) { }
            }
            @Override public void onDeviceInfo(String hw, String fw, String sysId) {
                try { JSONObject o = base("device"); o.put("hw", hw); o.put("fw", fw); o.put("sys", sysId); o.put("serial", link.serial); emit(o); } catch (Throwable ignored) { }
            }
            @Override public void onPeerInfo(String name, String field2) {
                try { JSONObject o = base("peer"); o.put("name", name); o.put("field2", field2); emit(o); } catch (Throwable ignored) { }
            }
            @Override public void onFrame(String dir, String hex) {
                try { JSONObject o = base("frame"); o.put("dir", dir); o.put("hex", hex); emit(o); } catch (Throwable ignored) { }
            }
            @Override public void onLog(String msg) {
                try { JSONObject o = base("log"); o.put("msg", msg); emit(o); } catch (Throwable ignored) { }
            }
            @Override public void onCommand(String action, String status, String detail) {
                try { JSONObject o = base("command"); o.put("action", action); o.put("status", status); o.put("detail", detail); emit(o); } catch (Throwable ignored) { }
            }
            @Override public void onVoiceWake(boolean enabled) {
                try { JSONObject o = base("voicewake"); o.put("enabled", enabled); o.put("known", true); emit(o); } catch (Throwable ignored) { }
            }
            @Override public void onHotspot(String ip) {
                try { JSONObject o = base("hotspot"); o.put("ip", ip); emit(o); } catch (Throwable ignored) { }
            }
            @Override public void onVoiceTrigger() {
                main.post(new Runnable() { @Override public void run() {
                    try { emit(base("voicetrigger")); } catch (Throwable ignored) { }
                    if (voskModel != null) beginGlassesVoiceSession();
                } });
            }
            @Override public void onVoicePacket(final byte[] packet) {
                final byte[] copy = packet == null ? null : java.util.Arrays.copyOf(packet, packet.length);
                main.post(new Runnable() { @Override public void run() { handleGlassesVoicePacket(copy); } });
            }
            @Override public void onAck(int sub, int status, String data) {
                try { JSONObject o = base("ack"); o.put("sub", sub); o.put("status", status); o.put("data", data); emit(o); } catch (Throwable ignored) { }
            }
        });

        amap = new AmapClient(main, new AmapClient.Callback() { @Override public void onResult(String id, boolean ok, int status, String body, String error) {
            try { JSONObject o = base("amap"); o.put("id", id); o.put("ok", ok); o.put("status", status); if (body != null) o.put("body", body); if (error != null) o.put("error", error); emit(o); } catch (Throwable ignored) { }
        } });
        webSearch = new WebSearchClient(main, new WebSearchClient.Callback() { @Override public void onResult(String id, boolean ok, int status, String body, String error) {
            try { JSONObject o = base("websearch"); o.put("id", id); o.put("ok", ok); o.put("status", status); if (body != null) o.put("body", body); if (error != null) o.put("error", error); emit(o); } catch (Throwable ignored) { }
        } });
        deepAsr = new DeepSeekAsrClient(main, new DeepSeekAsrClient.Callback() { @Override public void onResult(boolean ok, String text, String error) {
            if (fileTranscribeMode) {
                fileTranscribeMode = false;
                try { JSONObject o = base("filetranscribe"); o.put("ok", ok); if (text != null) o.put("text", text); if (error != null) o.put("error", error); emit(o); } catch (Throwable ignored) { }
                return;
            }
            try { JSONObject o = base("cloudasr"); o.put("ok", ok); if (text != null) o.put("text", text); if (error != null) o.put("error", error); emit(o);
                android.util.Log.i("DeepSeekAsr", "云端转写 ok=" + ok + " text=" + (text == null ? "" : text) + (error == null ? "" : " err=" + error));
            } catch (Throwable ignored) { }
            // 决定最终 final 文本：云端成功用云端，否则回退 Vosk（由 fallback 完成）
            CloudFinalState st = pendingCloudFinal; pendingCloudFinal = null;
            if (st != null) {
                if (ok && text != null && !text.trim().isEmpty()) {
                    synchronized (st.done) { if (st.done[0]) return; st.done[0] = true; }
                    emitSpeech("final", text.trim()); emitSpeech("state", "idle");
                } else {
                    st.fallback.run();
                }
            }
        } });
        geoIp = new GeoIpClient(main, new GeoIpClient.Callback() { @Override public void onResult(String id, boolean ok, int status, String body, String error) {
            try { JSONObject o = base("geoip"); o.put("id", id); o.put("ok", ok); o.put("status", status); if (body != null) o.put("body", body); if (error != null) o.put("error", error); emit(o); } catch (Throwable ignored) { }
        } });
        sportSensorManager = (SensorManager) getSystemService(SENSOR_SERVICE);
        try { sportStepSensor = sportSensorManager == null ? null : sportSensorManager.getDefaultSensor(Sensor.TYPE_STEP_COUNTER); } catch (Throwable ignored) { }
        sportStepListener = new SensorEventListener() {
            @Override public void onSensorChanged(SensorEvent e) {
                if (!sportActive) return;
                int v = Math.round(e.values[0]);
                if (sportBase < 0) sportBase = v;
                sportSteps = Math.max(0, v - sportBase);
            }
            @Override public void onAccuracyChanged(Sensor sensor, int accuracy) { }
        };

        wifi = new WifiBridge(this, new WifiBridge.Listener() {
            @Override public void onWifi(JSONObject ev) { emit(ev); }
            @Override public void onLog(String msg) { emitLog("WIFI " + msg); }
        });

        web.addJavascriptInterface(new Bridge(), "ZhijieNative");
        FrameLayout root = new FrameLayout(this);
        root.addView(web, new FrameLayout.LayoutParams(FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT));
        // Agora 视频通话覆盖层（默认不拦截触摸，仅通话时显示视频 View）
        videoOverlay = new FrameLayout(this);
        videoOverlay.setLayoutParams(new FrameLayout.LayoutParams(FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT));
        videoOverlay.setClickable(false);
        root.addView(videoOverlay);
        agoraCall = new AgoraCall(this, videoOverlay, new AgoraCall.Listener() {
            @Override public void onEvent(JSONObject ev) { emit(ev); }
            @Override public void onLog(String msg) { emitLog("AGORA " + msg); }
        });
        astClient = new DoubaoAstClient(main, new DoubaoAstClient.Callback() {
            @Override public void onEvent(String kind, String text) {
                try { JSONObject o = base("ast"); o.put("kind", kind); if (text != null) o.put("text", text); emit(o); } catch (Throwable ignored) { }
            }
        });
        setContentView(root);
        web.loadUrl("file:///android_asset/index.html");
        // 调试/深链：am start -n ai.aurora.lens/.MainActivity --es page <页面ID> 可直接打开指定功能页
        try {
            final String deepPage = getIntent() != null ? getIntent().getStringExtra("page") : null;
            if (deepPage != null && deepPage.length() > 0) {
                web.postDelayed(new Runnable() { @Override public void run() {
                    final String js = "(function(){try{var t=document.getElementById('splash');if(t)t.style.display='none';" +
                        "var c=document.getElementById('connectPage');if(c)c.style.display='none';" +
                        "var g=document.getElementById('guide');if(g)g.style.display='none';" +
                        "var p=document.getElementById('pairPage');if(p)p.style.display='none';" +
                        "var s=document.getElementById('scanPage');if(s)s.style.display='none';" +
                        "if(window.ZhijieConnect)window.ZhijieConnect.show=function(){};" +
                        "if(window.ZhijiePair)window.ZhijiePair.show=function(){};" +
                        "if(window.ZhijieScan)window.ZhijieScan.show=function(){};" +
                        "if(window.ZhijiePagesUI)window.ZhijiePagesUI.go('" + deepPage.replace("'", "") + "');" +
                        "}catch(e){}})()";
                    web.evaluateJavascript(js, null);
                } }, 1200);
            }
        } catch (Throwable ignored) { }
        audioManager = (AudioManager) getSystemService(AUDIO_SERVICE);
        initMediaSession();
        try {
            intentClassifier = new IntentClassifier(this, intentLanguage);
            // 启动自测：验证端侧意图模型确实可加载、可推理
            if (intentClassifier != null && intentClassifier.isReady()) {
                android.util.Log.i("IntentClassifier", "SELFTEST ready=true lang=" + intentLanguage
                        + " 拍照=" + intentClassifier.predict("拍照")
                        + " 拍一张照=" + intentClassifier.predict("拍一张照片")
                        + " 开始录像=" + intentClassifier.predict("开始录像")
                        + " 录音=" + intentClassifier.predict("录个音"));
            } else {
                android.util.Log.e("IntentClassifier", "SELFTEST ready=false 模型加载失败");
            }
        } catch (Throwable t) { android.util.Log.e("IntentClassifier", "SELFTEST 异常 " + t); }
        // AI 创作：全部走多米供应商（生图/生视频/音乐）
        try {
            mediaGen = new MediaGenClient(main, new MediaGenClient.Callback() {
                @Override public void onResult(String id, boolean ok, String stage, String path, String info, String error) {
                    try { JSONObject o = new JSONObject(); o.put("event", "mediagen"); o.put("id", id); o.put("ok", ok); o.put("stage", stage); if (path != null) o.put("path", path); if (info != null) o.put("info", info); if (error != null) o.put("error", error); emit(o); } catch (Throwable ignored) { }
                }
            }, new File(getFilesDir(), "album"));
        } catch (Throwable t) { android.util.Log.e("MediaGenClient", "init 异常 " + t); }
        try {
            btAdapter = BluetoothAdapter.getDefaultAdapter();
            if (btAdapter != null) {
                btReceiver = new BroadcastReceiver() { @Override public void onReceive(Context c, Intent i) {
                    try {
                        String a = i.getAction() == null ? "" : i.getAction();
                        if (BluetoothDevice.ACTION_FOUND.equals(a)) {
                            BluetoothDevice d = i.getParcelableExtra(BluetoothDevice.EXTRA_DEVICE); if (d != null) { String nm = ""; try { nm = d.getName(); } catch (Throwable ignored) { } emitLog("BT发现 " + (nm == null ? "" : nm) + " / " + d.getAddress() + " type=" + d.getType() + " bond=" + d.getBondState() + " rssi=" + i.getShortExtra(BluetoothDevice.EXTRA_RSSI, (short)0)); }
                        } else if (BluetoothDevice.ACTION_BOND_STATE_CHANGED.equals(a)) {
                            BluetoothDevice d = i.getParcelableExtra(BluetoothDevice.EXTRA_DEVICE); if (d != null) { emitLog("BT绑定事件 " + d.getAddress() + " bond=" + d.getBondState() + " prev=" + i.getIntExtra(BluetoothDevice.EXTRA_PREVIOUS_BOND_STATE, -1)); if (d.getBondState() == BluetoothDevice.BOND_BONDED) connectGlassesAudioProfiles(); }
                        } else if (BluetoothAdapter.ACTION_STATE_CHANGED.equals(a)) {
                            int bs = i.getIntExtra(BluetoothAdapter.EXTRA_STATE, -1);
                            emitLog("BT适配器状态 " + bs);
                            if (bs == BluetoothAdapter.STATE_ON && link != null) link.onBluetoothOn();
                        } else emitLog("BT事件 " + a);
                    } catch (Throwable ignored) { }
                } };
                IntentFilter bf = new IntentFilter(); bf.addAction(BluetoothDevice.ACTION_FOUND); bf.addAction(BluetoothAdapter.ACTION_DISCOVERY_STARTED); bf.addAction(BluetoothAdapter.ACTION_DISCOVERY_FINISHED); bf.addAction(BluetoothDevice.ACTION_BOND_STATE_CHANGED); bf.addAction(BluetoothAdapter.ACTION_STATE_CHANGED);
                if (Build.VERSION.SDK_INT >= 33) registerReceiver(btReceiver, bf, Context.RECEIVER_EXPORTED); else registerReceiver(btReceiver, bf);
            }
        } catch (Throwable ignored) { }
        try { if (audioManager != null) audioManager.registerAudioDeviceCallback(audioDeviceCb, main); } catch (Throwable ignored) { }
        initTts();
        prepareVosk(false);
        main.postDelayed(new Runnable() { @Override public void run() { emitAudioRoute(); } }, 1000);
        askBtPerms(false);
    }

    /**
     * 眼镜的镜腿触摸/按键通过经典蓝牙 HFP/AVRCP 以媒体键上报（Linux key 68/69/70/76
     * → Android KEYCODE_F7/F8/F9/F10 或媒体键），系统默认把它派发给语音助手而不是本 App。
     * 注册一个活跃的 MediaSession 后，媒体键会优先派发给本 App 的 Callback，从而可以映射为拍照等动作。
     */
    private void initMediaSession() {
        try {
            mediaSession = new MediaSession(this, "zhijie_glass_buttons");
            mediaSession.setCallback(new MediaSession.Callback() {
                @Override public boolean onMediaButtonEvent(Intent mediaButtonEvent) {
                    KeyEvent key = null;
                    try { key = mediaButtonEvent.getParcelableExtra(Intent.EXTRA_KEY_EVENT); } catch (Throwable ignored) { }
                    if (key == null) return false;
                    int code = key.getKeyCode();
                    int action = key.getAction();
                    try { addLog("媒体键 code=" + code + " action=" + action + " repeat=" + key.getRepeatCount()); } catch (Throwable ignored) { }
                    // 只要按下（非重复）就上报一次；松手不重复触发
                    if (action == KeyEvent.ACTION_DOWN && key.getRepeatCount() == 0) {
                        handleGlassButton(code);
                    }
                    return true; // 吞掉事件，避免触发小米语音助手
                }
            });
            mediaSession.setFlags(MediaSession.FLAG_HANDLES_MEDIA_BUTTONS | MediaSession.FLAG_HANDLES_TRANSPORT_CONTROLS);
            // 绑定一个显式的 mediaButtonReceiver，让系统有确定的按键目标（包括 last-known 路径）。
            try {
                Intent mb = new Intent(Intent.ACTION_MEDIA_BUTTON);
                mb.setClass(this, MediaButtonReceiver.class);
                int flags = android.app.PendingIntent.FLAG_UPDATE_CURRENT;
                if (Build.VERSION.SDK_INT >= 23) flags |= android.app.PendingIntent.FLAG_IMMUTABLE;
                android.app.PendingIntent pi = android.app.PendingIntent.getBroadcast(this, 1001, mb, flags);
                mediaSession.setMediaButtonReceiver(pi);
            } catch (Throwable t) { try { addLog("mediaButtonReceiver 绑定失败 " + t); } catch (Throwable ignored) { } }
            PlaybackState state = new PlaybackState.Builder()
                    .setActions(PlaybackState.ACTION_PLAY)
                    .setState(PlaybackState.STATE_PLAYING, 0, 1f, System.currentTimeMillis())
                    .build();
            mediaSession.setPlaybackState(state);
            mediaSession.setActive(true);
            claimMediaButton();
        } catch (Throwable t) {
            try { addLog("MediaSession 初始化失败 " + t); } catch (Throwable ignored) { }
        }
    }

    /** 显式把自己注册为 last-known 媒体键接收器，覆盖 MIUI 缓存的 YouTube 等应用。 */
    private void claimMediaButton() {
        try {
            if (audioManager == null) return;
            android.content.ComponentName cn = new android.content.ComponentName(this, MediaButtonReceiver.class);
            audioManager.registerMediaButtonEventReceiver(cn);
            try { addLog("已注册为媒体键接收器"); } catch (Throwable ignored) { }
        } catch (Throwable t) {
            try { addLog("registerMediaButtonEventReceiver 失败 " + t); } catch (Throwable ignored) { }
        }
    }

    /** 静态 MediaButtonReceiver 转交进来的眼镜按键。 */
    public void onGlassMediaKey(int code) {
        try { addLog("接收器收到眼镜媒体键 code=" + code); } catch (Throwable ignored) { }
        handleGlassButton(code);
    }

    /** 眼镜按键 → 快门。code 68/69/70/76 及常见媒体键都视为眼镜触发。 */
    private void handleGlassButton(int code) {
        long now = System.currentTimeMillis();
        if (now - lastGlassShutterMs < 700) return; // 去抖：单击/双击/长按都先收敛为单次快门
        lastGlassShutterMs = now;
        try {
            JSONObject o = base("glassbutton");
            o.put("keyCode", code);
            emit(o);
        } catch (Throwable ignored) { }
        try { addLog("眼镜按键 → 请求快门 code=" + code); } catch (Throwable ignored) { }
    }

    private JSONObject base(String event) throws Exception {
        JSONObject o = new JSONObject(); o.put("event", event); return o;
    }

    private void emit(JSONObject o) {
        final String js = "window.__zhijieEvent&&window.__zhijieEvent(" + o.toString() + ")";
        runOnUiThread(new Runnable() { @Override public void run() { web.evaluateJavascript(js, null); } });
    }

    private void emitLog(String msg) {
        try { JSONObject o = base("log"); o.put("msg", msg); emit(o); } catch (Throwable ignored) { }
    }

    private void applyNormalSystemBars() {
        immersiveCall = false;
        Window w = getWindow();
        if (Build.VERSION.SDK_INT >= 30) w.setDecorFitsSystemWindows(true);
        w.setStatusBarColor(Color.parseColor("#F2F4EF"));
        w.setNavigationBarColor(Color.WHITE);
        w.getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);
    }

    private void applyImmersiveSystemBars() {
        immersiveCall = true;
        Window w = getWindow();
        if (Build.VERSION.SDK_INT >= 30) w.setDecorFitsSystemWindows(false);
        w.setStatusBarColor(Color.TRANSPARENT);
        w.setNavigationBarColor(Color.TRANSPARENT);
        w.getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN
                | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE);
    }

    @Override public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus && immersiveCall) applyImmersiveSystemBars();
    }

    private void emitSpeech(String kind, String text) {
        try {
            JSONObject o = base("speech"); o.put("kind", kind); if (text != null) o.put("text", text); emit(o);
        } catch (Throwable ignored) { }
    }

    // ---------------- 蓝牙权限 ----------------
    private String[] btPerms() {
        if (Build.VERSION.SDK_INT >= 33) {
            return new String[]{Manifest.permission.BLUETOOTH_SCAN, Manifest.permission.BLUETOOTH_CONNECT, Manifest.permission.NEARBY_WIFI_DEVICES};
        }
        if (Build.VERSION.SDK_INT >= 31) {
            return new String[]{Manifest.permission.BLUETOOTH_SCAN, Manifest.permission.BLUETOOTH_CONNECT, Manifest.permission.ACCESS_FINE_LOCATION};
        }
        return new String[]{Manifest.permission.ACCESS_FINE_LOCATION};
    }

    private boolean hasBtPerms() {
        for (String p : btPerms()) {
            if (checkSelfPermission(p) != PackageManager.PERMISSION_GRANTED) return false;
        }
        return true;
    }

    private void askBtPerms(boolean force) {
        if (hasBtPerms()) return;
        if (askedBt && !force) return;
        askedBt = true;
        requestPermissions(btPerms(), RE_PERMS_BT);
    }

    @Override public void onRequestPermissionsResult(int rc, String[] p, int[] g) {
        super.onRequestPermissionsResult(rc, p, g);
        if (rc == RE_PERMS_BT) {
            final boolean ok = hasBtPerms();
            runOnUiThread(new Runnable() { @Override public void run() {
                web.evaluateJavascript("window.__zhijiePerm&&window.__zhijiePerm(" + ok + ")", null);
            } });
        } else if (rc == RE_PERMS_LOCATION) {
            if (checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED || checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED) { locateNative(); if (navTrackingWanted) startMapTracking(); }
            else { navTrackingWanted = false; emitMapLocationError("需要定位权限才能获取当前位置并实时跟随"); }
        } else if (rc == RE_PERMS_SPORT) {
            if (checkSelfPermission(Manifest.permission.ACTIVITY_RECOGNITION) == PackageManager.PERMISSION_GRANTED) startSportNative(); else emitSportState("需要“身体活动”权限才能读取手机计步传感器；不会伪造步数");
        } else if (rc == RE_PERMS_MIC) {
            boolean ok = checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED;
            if (ok && pendingVoice) { pendingVoice = false; startVoiceInternal(); }
            else if (!ok) { pendingVoice = false; emitSpeech("error", "需要麦克风权限才能语音输入"); }
        }
    }

    // ---------------- 语音识别 ----------------
    private void startVoiceInternal() {
        if (!hasMicPerm()) { pendingVoice = true; requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, RE_PERMS_MIC); return; }
        if (listening) return;
        if (voskModel == null) {
            pendingVoskStart = true;
            if (voskFailed) { emitSpeech("error", "离线语音模型不可用，请重启 App 重试"); return; }
            emitSpeech("state", "loading");
            prepareVosk(true);
            return;
        }
        startGlassesVoiceInternal();
    }

    private void emitVosk(String state, String detail) {
        try { JSONObject o = base("vosk"); o.put("state", state); if (detail != null) o.put("detail", detail); emit(o); } catch (Throwable ignored) { }
    }

    /** 离线中文语音模型：随 APK 打包 vosk-model-small-cn-0.22，首次解压到 App 私有目录。 */
    private void prepareVosk(boolean wantListen) {
        if (voskModel != null) { if (wantListen) startGlassesVoiceInternal(); return; }
        if (wantListen) pendingVoskStart = true;
        if (voskPreparing || voskFailed) return;
        voskPreparing = true;
        emitVosk("loading", "正在准备离线中文语音模型…");
        new Thread(new Runnable() { @Override public void run() {
            try {
                File root = ensureVoskModel();
                final org.vosk.Model model = new org.vosk.Model(root.getAbsolutePath());
                runOnUiThread(new Runnable() { @Override public void run() {
                    voskPreparing = false; voskModel = model; voskFailed = false;
                    emitVosk("ready", "离线中文语音已就绪");
                    if (pendingVoskStart) { pendingVoskStart = false; startGlassesVoiceInternal(); }
                } });
            } catch (final Throwable t) {
                runOnUiThread(new Runnable() { @Override public void run() {
                    voskPreparing = false; voskFailed = true; pendingVoskStart = false;
                    emitVosk("error", "离线语音模型加载失败：" + t.getMessage());
                    emitSpeech("error", "离线语音模型加载失败：" + t.getMessage()); emitSpeech("state", "idle");
                    addLog("VOSK_LOAD_ERROR " + t.toString());
                } });
            }
        } }, "zhijie-vosk-model").start();
    }

    private File ensureVoskModel() throws Exception {
        File base = new File(getFilesDir(), "vosk-cn-0.22");
        File root = new File(base, "vosk-model-small-cn-0.22");
        File marker = new File(root, "conf/model.conf");
        if (marker.isFile() && marker.length() > 0) return root;
        base.mkdirs();
        String basePath = base.getCanonicalPath() + File.separator;
        java.util.zip.ZipInputStream zis = new java.util.zip.ZipInputStream(getAssets().open("model-cn.zip"));
        byte[] buf = new byte[16384]; int n; java.util.zip.ZipEntry e;
        while ((e = zis.getNextEntry()) != null) {
            File out = new File(base, e.getName());
            String canon = out.getCanonicalPath();
            if (!canon.startsWith(basePath) && !canon.equals(base.getCanonicalPath())) throw new java.io.IOException("bad model zip entry");
            if (e.isDirectory()) out.mkdirs();
            else {
                File parent = out.getParentFile(); if (parent != null) parent.mkdirs();
                java.io.FileOutputStream fo = new java.io.FileOutputStream(out);
                while ((n = zis.read(buf)) > 0) fo.write(buf, 0, n);
                fo.close();
            }
            zis.closeEntry();
        }
        zis.close();
        if (!marker.isFile()) throw new java.io.IOException("模型解压不完整");
        return root;
    }

    private static String voskText(String raw, String prefer) {
        try {
            JSONObject o = new JSONObject(raw);
            String t = o.optString(prefer, "");
            if (t.isEmpty()) t = o.optString("partial", o.optString("text", ""));
            // Vosk 中文模型常在汉字之间输出空格；仅去掉汉字之间的空格，保留英文词间空格。
            t = t.replaceAll("(?<=\\p{IsHan})\\s+(?=\\p{IsHan})", "");
            return t.trim();
        } catch (Throwable t) { return ""; }
    }

    // ---------------- 眼镜内置麦克风：BLE Opus 包 → PCM → Vosk（对话不再打开手机麦克风） ----------------
    private final Runnable glassesVoiceIdle = new Runnable() { @Override public void run() {
        if (!glassesVoiceArmed) return;
        if (!glassesVoiceStreaming) {
            glassesVoiceArmed = false; listening = false;
            emitSpeech("error", "没有收到眼镜语音。请确认语音唤醒已开启，并在眼镜端唤醒或用语音键后说话。不会改用手机麦克风。");
            emitSpeech("state", "idle"); return;
        }
        finishGlassesVoiceSession();
    } };

    private void startGlassesVoiceInternal() {
        if (voskModel == null) return;
        if (glassesVoiceStreaming) return;
        glassesVoiceArmed = true; glassesVoiceFrames = 0; listening = true;
        try {
            if (link != null && "ready".equals(link.state) && !link.voiceWakeEnabled) link.sendAction("voice_on");
        } catch (Throwable ignored) { }
        emitSpeech("state", "waiting_glasses");
        main.removeCallbacks(glassesVoiceIdle); main.postDelayed(glassesVoiceIdle, 15000);
        addLog("等待眼镜内置语音：请唤醒眼镜并说话（不会打开手机麦克风）");
    }

    private synchronized void beginGlassesVoiceSession() {
        if (voskModel == null) return;
        closeGlassesStream();
        glassesVoiceSegments = "";
        glassesPcmBuf = new ByteArrayOutputStream();
        try {
            glassesDecoder = new io.github.jaredmdobson.concentus.OpusDecoder(16000, 1);
            glassesRecognizer = new org.vosk.Recognizer(voskModel, 16000.0f);
            glassesVoiceFrames = 0; glassesVoiceStreaming = true; glassesVoiceArmed = true; listening = true;
            emitSpeech("state", "listening");
            main.removeCallbacks(glassesVoiceIdle); main.postDelayed(glassesVoiceIdle, glassesVoiceSilenceMs);
            addLog("眼镜已唤醒：开始接收眼镜内置麦克风 Opus 语音（16 kHz）");
        } catch (Throwable t) {
            glassesVoiceStreaming = false; listening = false;
            emitSpeech("error", "无法启动眼镜语音解码：" + t.getMessage()); emitSpeech("state", "idle");
        }
    }

    private synchronized void closeGlassesStream() {
        if (glassesRecognizer != null) { try { glassesRecognizer.close(); } catch (Throwable ignored) { } }
        glassesRecognizer = null; glassesDecoder = null; glassesVoiceFrames = 0; glassesPcmSamples = 0; glassesPcmAbs = 0; glassesPcmPeak = 0; lastGlassesPartial = "";
    }

    private synchronized void finishGlassesVoiceSession() {
        if (!glassesVoiceStreaming) return;
        String tail = "";
        try { if (glassesRecognizer != null) tail = voskText(glassesRecognizer.getFinalResult(), "text"); } catch (Throwable ignored) { }
        if (tail.isEmpty() && !lastGlassesPartial.isEmpty()) tail = lastGlassesPartial;
        if (!glassesVoiceSegments.isEmpty()) tail = glassesVoiceSegments + (tail.isEmpty() ? "" : " " + tail);
        int frames = glassesVoiceFrames; long pcmSamples = glassesPcmSamples; int pcmPeak = glassesPcmPeak;
        glassesVoiceStreaming = false; glassesVoiceArmed = false; listening = false;
        main.removeCallbacks(glassesVoiceIdle);
        final String voskTail = tail;
        final byte[] pcmForCloud = (glassesPcmBuf != null && glassesPcmBuf.size() > 0) ? glassesPcmBuf.toByteArray() : null;
        closeGlassesStream();
        glassesPcmBuf = null;
        addLog("眼镜内置语音会话结束 · Opus帧=" + frames + " PCM样本=" + pcmSamples + " 峰值=" + pcmPeak + " 离线转写长度=" + voskTail.length());

        // v2.17.0：优先用 DeepSeek 云端 ASR（更准），失败/无音频则回退 Vosk 离线结果。
        // 云端结果返回后才 emit final，保证前端拿到的是最终文本；6 秒超时兜底避免卡住。
        if (deepAsr != null && pcmForCloud != null && pcmForCloud.length > 0) {
            final boolean[] done = { false };
            final Runnable fallback = new Runnable() { @Override public void run() {
                if (done[0]) return; done[0] = true;
                emitSpeech("final", voskTail); emitSpeech("state", "idle");
            } };
            main.postDelayed(fallback, 6000);
            // 先设置状态再发请求，避免云端极快回调时状态未就绪
            pendingCloudFinal = new CloudFinalState(done, fallback, voskTail);
            try {
                deepAsr.transcribe(pcmForCloud); // 回调在 deepAsr 初始化处：见 cloudasr emit
            } catch (Throwable t) { fallback.run(); }
        } else {
            emitSpeech("final", voskTail); emitSpeech("state", "idle");
        }
    }

    // v2.17.0：云端 ASR 回调状态（保证 final 只发一次）
    private static class CloudFinalState { final boolean[] done; final Runnable fallback; final String voskTail; CloudFinalState(boolean[] d, Runnable f, String v) { done = d; fallback = f; voskTail = v; } }
    private CloudFinalState pendingCloudFinal = null;

    private synchronized void handleGlassesVoicePacket(byte[] packet) {
        if (!glassesVoiceArmed || voskModel == null || packet == null || packet.length == 0) return;
        if (!glassesVoiceStreaming) beginGlassesVoiceSession();
        if (!glassesVoiceStreaming) return;
        try {
            int end = packet.length;
            while (end > 0 && packet[end - 1] == 0) end--;
            if (end == 0) return;
            byte[] frame = java.util.Arrays.copyOf(packet, end);
            short[] pcm = new short[320];
            int samples = glassesDecoder.decode(frame, 0, frame.length, pcm, 0, 320, false);
            if (samples <= 0) return;
            byte[] bytes = new byte[samples * 2];
            for (int i = 0; i < samples; i++) { bytes[i * 2] = (byte) pcm[i]; bytes[i * 2 + 1] = (byte) (pcm[i] >> 8); glassesPcmAbs += Math.abs((int)pcm[i]); if (Math.abs((int)pcm[i]) > glassesPcmPeak) glassesPcmPeak = Math.abs((int)pcm[i]); }
            glassesPcmSamples += samples;
            // v2.18.0：同传进行中时，把眼镜 PCM 实时送给豆包同传（每帧 320 samples = 20ms）
            if (astActive && astClient != null) astClient.sendAudio(bytes);
            // v2.17.0：同时累积裸 PCM 供云端 ASR 一次性上传（上限 8MB）
            if (glassesPcmBuf != null && glassesPcmBuf.size() < CLOUD_ASR_MAX_BYTES) {
                int room = CLOUD_ASR_MAX_BYTES - glassesPcmBuf.size();
                glassesPcmBuf.write(bytes, 0, Math.min(bytes.length, room));
            }
            boolean endpoint = glassesRecognizer.acceptWaveForm(bytes, bytes.length);
            glassesVoiceFrames++;
            if (glassesVoiceFrames == 1 || glassesVoiceFrames % 50 == 0) {
                try { JSONObject o = base("voicehealth"); o.put("frames", glassesVoiceFrames); emit(o); } catch (Exception ignored) { }
            }
            if (glassesVoiceFrames == 1) addLog("开始收到眼镜内置麦克风音频 · " + samples + " samples/frame");
            if (glassesVoiceFrames == 20 || glassesVoiceFrames == 80 || glassesVoiceFrames % 100 == 0) addLog("眼镜PCM帧=" + glassesVoiceFrames + " 样本=" + glassesPcmSamples + " 峰值=" + glassesPcmPeak + " 平均绝对值=" + (glassesPcmSamples > 0 ? glassesPcmAbs / glassesPcmSamples : 0));
            String partial = voskText(glassesRecognizer.getPartialResult(), "partial");
            if (!partial.isEmpty() && !partial.equals(lastGlassesPartial)) { lastGlassesPartial = partial; emitSpeech("partial", partial); }
            if (endpoint) {
                String text = voskText(glassesRecognizer.getResult(), "text");
                lastGlassesPartial = "";
                if (!text.isEmpty()) { glassesVoiceSegments += (glassesVoiceSegments.isEmpty() ? "" : " ") + text; emitSpeech("segment", text); }
            }
            main.removeCallbacks(glassesVoiceIdle); main.postDelayed(glassesVoiceIdle, glassesVoiceSilenceMs);
        } catch (Throwable t) {
            if (glassesVoiceFrames <= 3) addLog("眼镜 Opus 解码跳帧：" + t.getClass().getSimpleName());
        }
    }

    private final org.vosk.android.RecognitionListener voskListener = new org.vosk.android.RecognitionListener() {
        @Override public void onPartialResult(String hypothesis) {
            String t = voskText(hypothesis, "partial");
            if (!t.isEmpty()) emitSpeech("partial", t);
        }
        @Override public void onResult(String hypothesis) {
            String t = voskText(hypothesis, "text");
            if (!t.isEmpty()) emitSpeech("segment", t);
        }
        @Override public void onFinalResult(String hypothesis) {
            String t = voskText(hypothesis, "text");
            listening = false;
            emitSpeech("final", t);
            emitSpeech("state", "idle");
        }
        @Override public void onError(Exception e) {
            listening = false;
            emitSpeech("error", "离线语音识别失败：" + (e != null ? e.getMessage() : "未知"));
            emitSpeech("state", "idle");
        }
        @Override public void onTimeout() {
            listening = false;
            emitSpeech("error", "没有听到声音，再试一次吧");
            emitSpeech("state", "idle");
        }
    };

    private void startVoskListening() {
        if (voskModel == null) return;
        try {
            if (voskService == null) {
                voskRecognizer = new org.vosk.Recognizer(voskModel, 16000.0f);
                voskService = new org.vosk.android.SpeechService(voskRecognizer, 16000.0f);
            }
            if (voskService.startListening(voskListener)) {
                listening = true; emitSpeech("state", "listening");
            } else {
                listening = false; emitSpeech("error", "离线语音录音启动失败（麦克风可能被占用）"); emitSpeech("state", "idle");
            }
        } catch (Throwable t) {
            listening = false; emitSpeech("error", "离线语音识别启动失败：" + t.getMessage()); emitSpeech("state", "idle");
        }
    }

    /** 用刚合成的系统 TTS WAV 直接喂给离线 Vosk 识别器，验证模型真实能转写中文（不依赖网络/扬声器声学）。 */
    private void runVoskSelfTest() {
        if (voskModel == null) { emitVosk("selftest_error", "离线模型尚未准备好"); return; }
        try {
            File dir = getExternalCacheDir(); if (dir == null) dir = getCacheDir();
            File wav = new File(dir, "tts_selftest.wav");
            if (!wav.isFile() || wav.length() < 1000) { emitVosk("selftest_error", "请先运行系统朗读自检生成 WAV"); return; }
            byte[] all = java.nio.file.Files.readAllBytes(wav.toPath());
            int data = -1;
            for (int i = 12; i + 8 <= all.length; i++) {
                if (all[i] == 'd' && all[i + 1] == 'a' && all[i + 2] == 't' && all[i + 3] == 'a') { data = i + 8; break; }
            }
            if (data < 0) { emitVosk("selftest_error", "WAV 中没有 data 块"); return; }
            org.vosk.Recognizer rec = new org.vosk.Recognizer(voskModel, 16000.0f);
            int chunk = 3200;
            for (int off = data; off + 1 < all.length; off += chunk) {
                int n = Math.min(chunk, all.length - off) & ~1;
                if (n > 0) rec.acceptWaveForm(java.util.Arrays.copyOfRange(all, off, off + n), n);
            }
            String fin = rec.getFinalResult();
            String text = voskText(fin, "text");
            rec.close();
            try {
                JSONObject o = base("vosk_selftest"); o.put("ok", true); o.put("text", text); o.put("raw", fin); emit(o);
                addLog("离线 Vosk 自检转写：" + text);
            } catch (Throwable ignored) { }
        } catch (Throwable t) {
            try { JSONObject o = base("vosk_selftest"); o.put("ok", false); o.put("error", t.getMessage()); emit(o); } catch (Throwable ignored) { }
        }
    }

    private void addLog(String msg) {
        try { JSONObject o = base("log"); o.put("msg", msg); emit(o); } catch (Throwable ignored) { }
    }

    private String speechError(int code) {
        switch (code) {
            case SpeechRecognizer.ERROR_AUDIO: return "麦克风录音出错";
            case SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS: return "没有麦克风权限";
            case SpeechRecognizer.ERROR_NETWORK: return "语音识别需要网络";
            case SpeechRecognizer.ERROR_NETWORK_TIMEOUT: return "语音识别网络超时";
            case SpeechRecognizer.ERROR_NO_MATCH: return "没有听清，再说一次吧";
            case SpeechRecognizer.ERROR_RECOGNIZER_BUSY: return "语音识别正忙，请稍候";
            case SpeechRecognizer.ERROR_SERVER: return "系统语音服务暂不可用";
            case SpeechRecognizer.ERROR_SPEECH_TIMEOUT: return "没有听到声音";
            default: return "语音识别未完成（" + code + "）";
        }
    }

    private boolean hasMicPerm() {
        return checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED;
    }

    private void stopVoiceInternal() {
        pendingVoskStart = false;
        main.removeCallbacks(glassesVoiceIdle);
        if (glassesVoiceStreaming) {
            String tail = "";
            try { if (glassesRecognizer != null) tail = voskText(glassesRecognizer.getFinalResult(), "text"); } catch (Throwable ignored) { }
            if (!tail.isEmpty()) emitSpeech("final", tail);
        }
        glassesVoiceArmed = false; glassesVoiceStreaming = false; listening = false;
        closeGlassesStream();
        if (voskService != null) { try { voskService.cancel(); } catch (Throwable ignored) { } }
        emitSpeech("state", "idle");
    }

    // ---------------- TTS：仅通过眼镜内置扬声器，绝不回退手机喇叭 ----------------
    private void initTts() {
        try {
            tts = new TextToSpeech(this, new TextToSpeech.OnInitListener() {
                @Override public void onInit(int status) {
                    ttsReady = status == TextToSpeech.SUCCESS;
                    if (ttsReady) {
                        int r = tts.setLanguage(Locale.SIMPLIFIED_CHINESE);
                        if (r == TextToSpeech.LANG_MISSING_DATA || r == TextToSpeech.LANG_NOT_SUPPORTED) tts.setLanguage(Locale.CHINESE);
                    }
                    try { JSONObject o = base("tts"); o.put("ready", ttsReady); emit(o); } catch (Throwable ignored) { }
                }
            });
            tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
                @Override public void onStart(String u) { if (u != null && u.startsWith("reply_")) emitReply(u, "synthesizing", null); else emitTts(u, "start", null); }
                @Override public void onDone(String u) { if (u != null && u.startsWith("reply_")) playReplyOnMain(u); else emitTts(u, "done", null); }
                @Override public void onError(String u) { ttsFailed(u, "TTS 合成失败"); }
                @Override public void onError(String u, int code) { ttsFailed(u, "TTS 错误 code=" + code); }
            });
        } catch (Throwable ignored) { }
    }

    private void ttsFailed(String u, String err) {
        if (u != null && u.startsWith("reply_")) emitReply(u, "error", err); else emitTts(u, "error", err);
    }

    private void emitReply(String uid, String state, String error) {
        try {
            JSONObject o = base("tts"); o.put("ready", ttsReady); o.put("utteranceId", uid); o.put("state", state); o.put("speaker", "glasses");
            if (error != null) o.put("error", error);
            emit(o);
        } catch (Throwable ignored) { }
    }

    private void emitTts(String utteranceId, String state, String error) {
        try {
            JSONObject o = base("tts"); o.put("ready", ttsReady); o.put("utteranceId", utteranceId); o.put("state", state);
            if (error != null) o.put("error", error);
            if (ttsTestFile != null && ttsTestFile.exists() && "tts_selftest".equals(utteranceId)) {
                o.put("bytes", ttsTestFile.length()); o.put("file", ttsTestFile.toString());
                android.media.MediaMetadataRetriever mmr = new android.media.MediaMetadataRetriever();
                try { mmr.setDataSource(ttsTestFile.getAbsolutePath()); String dur = mmr.extractMetadata(android.media.MediaMetadataRetriever.METADATA_KEY_DURATION); if (dur != null) o.put("durationMs", Long.parseLong(dur)); } catch (Throwable ignored) { }
                try { mmr.release(); } catch (Throwable ignored) { }
            }
            emit(o);
        } catch (Throwable ignored) { }
    }

    private void emitAudioRoute() {
        try { JSONObject o = GlassesAudioRoute.snapshot(audioManager); o.put("event", "audioroute"); emit(o); } catch (Throwable ignored) { }
    }

    private void releaseReplyPlayer() {
        if (glassesReplyPlayer != null) { try { glassesReplyPlayer.stop(); } catch (Throwable ignored) { } try { glassesReplyPlayer.reset(); glassesReplyPlayer.release(); } catch (Throwable ignored) { } }
        glassesReplyPlayer = null;
    }

    private void stopGlassesPlayback() {
        replyGeneration++;
        releaseReplyPlayer();
        try { if (tts != null) tts.stop(); } catch (Throwable ignored) { }
    }

    private void speakThroughGlasses(String text) {
        if (text == null || text.trim().isEmpty()) return;
        if (!ttsReady || tts == null) { emitReply("reply", "error", "系统 TTS 引擎尚未就绪"); return; }
        if (GlassesAudioRoute.output(audioManager) == null) {
            emitReply("reply", "error", "眼镜内置扬声器未接通：请先把眼镜音频蓝牙连到系统（A2DP/LE 音频）。已拒绝改用手机扬声器。");
            return;
        }
        stopGlassesPlayback();
        final int token = replyGeneration;
        final String uid = "reply_" + token;
        File dir = getCacheDir(); replyWav = new File(dir, "reply_" + token + ".wav");
        if (replyWav.exists()) replyWav.delete();
        int r = tts.synthesizeToFile(text, null, replyWav, uid);
        if (r != TextToSpeech.SUCCESS) { emitReply(uid, "error", "系统 TTS 合成请求失败 code=" + r); return; }
        emitReply(uid, "synthesizing", null);
    }

    private void playReplyOnMain(String uid) {
        final int token = replyGeneration;
        if (!("reply_" + token).equals(uid)) return;
        File f = replyWav;
        if (f == null || !f.isFile() || f.length() < 500) { emitReply(uid, "error", "TTS 合成音频为空"); return; }
        final AudioDeviceInfo wanted = GlassesAudioRoute.output(audioManager);
        if (wanted == null) { emitReply(uid, "error", "眼镜内置扬声器未接通，音频未播放（不回退手机扬声器）"); return; }
        try {
            releaseReplyPlayer();
            final MediaPlayer player = new MediaPlayer();
            player.setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA).setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build());
            player.setDataSource(f.getAbsolutePath());
            if (!player.setPreferredDevice(wanted)) throw new IllegalStateException("系统拒绝指定眼镜输出设备");
            player.setOnCompletionListener(new MediaPlayer.OnCompletionListener() { @Override public void onCompletion(MediaPlayer mp) {
                if (glassesReplyPlayer == mp) { releaseReplyPlayer(); emitReply(uid, "spoken", null); }
            } });
            player.setOnErrorListener(new MediaPlayer.OnErrorListener() { @Override public boolean onError(MediaPlayer mp, int what, int extra) {
                releaseReplyPlayer(); emitReply(uid, "error", "眼镜播放器错误 " + what + "/" + extra); return true;
            } });
            glassesReplyPlayer = player;
            player.prepare();
            player.start();
            verifyReplyRoute(player, uid, 0);
        } catch (Throwable t) {
            releaseReplyPlayer(); emitReply(uid, "error", "眼镜音频播放失败：" + t.getMessage());
        }
    }

    private void verifyReplyRoute(final MediaPlayer player, final String uid, final int attempt) {
        if (glassesReplyPlayer != player || !("reply_" + replyGeneration).equals(uid)) return;
        AudioDeviceInfo routed = null;
        try { routed = player.getRoutedDevice(); } catch (Throwable ignored) { }
        if (GlassesAudioRoute.looksLikeGlasses(routed)) {
            emitReply(uid, "playing", null);
            try { JSONObject o = base("audioroute"); o.put("state", "speaking"); o.put("output", routed.getProductName().toString()); o.put("message", "TTS 正在走眼镜内置扬声器 · " + routed.getProductName()); emit(o); } catch (Throwable ignored) { }
            return;
        }
        if (attempt < 6) { main.postDelayed(new Runnable() { @Override public void run() { verifyReplyRoute(player, uid, attempt + 1); } }, 120); return; }
        String actual = routed == null ? "未知（路由尚未建立）" : routed.getProductName().toString();
        releaseReplyPlayer();
        emitReply(uid, "error", "实际音频没有路由到眼镜（" + actual + "），已停止，未改用手机扬声器");
    }

    // ---------------- 高德导航 / 计步运动 ----------------
    private void emitMapLocation(Location l) {
        try {
            JSONObject o = base("maplocation"); o.put("ok", true); o.put("lng", l.getLongitude()); o.put("lat", l.getLatitude());
            o.put("accuracy", l.getAccuracy()); o.put("provider", l.getProvider()); o.put("time", l.getTime());
            try { if (l.hasBearing()) o.put("bearing", l.getBearing()); if (l.hasSpeed()) o.put("speed", l.getSpeed()); } catch (Throwable ignored) { }
            emit(o);
        } catch (Throwable ignored) { }
    }
    private void emitMapLocationError(String msg) {
        try { JSONObject o = base("maplocation"); o.put("ok", false); o.put("error", msg); emit(o); } catch (Throwable ignored) { }
    }
    private void locateNative() {
        if (checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) != PackageManager.PERMISSION_GRANTED && checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION) != PackageManager.PERMISSION_GRANTED) {
            pendingLocate = true; requestPermissions(new String[]{Manifest.permission.ACCESS_FINE_LOCATION, Manifest.permission.ACCESS_COARSE_LOCATION}, RE_PERMS_LOCATION); return;
        }
        try {
            LocationManager lm = (LocationManager) getSystemService(LOCATION_SERVICE);
            Location best = null;
            for (String provider : new String[]{LocationManager.NETWORK_PROVIDER, LocationManager.GPS_PROVIDER, LocationManager.PASSIVE_PROVIDER}) {
                try { Location l = lm.getLastKnownLocation(provider); if (l != null && (best == null || l.getTime() > best.getTime())) best = l; } catch (Throwable ignored) { }
            }
            if (best != null) { emitMapLocation(best); return; }
            emitMapLocationError("没有系统缓存位置：请开启系统定位/GPS 后到室外再试");
        } catch (Throwable t) { emitMapLocationError("定位失败：" + t.getMessage()); }
    }
    /** 导航开始后持续用手机 GPS/网络定位更新位置；离开导航/到达/结束就注销，避免后台耗电。 */
    private void startMapTracking() {
        navTrackingWanted = true;
        if (checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) != PackageManager.PERMISSION_GRANTED && checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION) != PackageManager.PERMISSION_GRANTED) {
            pendingLocate = true; requestPermissions(new String[]{Manifest.permission.ACCESS_FINE_LOCATION, Manifest.permission.ACCESS_COARSE_LOCATION}, RE_PERMS_LOCATION); return;
        }
        try {
            if (navLocationManager == null) navLocationManager = (LocationManager) getSystemService(LOCATION_SERVICE);
            if (navLocationListener == null) {
                navLocationListener = new LocationListener() {
                    @Override public void onLocationChanged(Location l) {
                        if (l == null) return;
                        long now = android.os.SystemClock.elapsedRealtime();
                        if (now - navLastLocationEmit < 180) return;
                        navLastLocationEmit = now;
                        emitMapLocation(l);
                    }
                    @Override public void onStatusChanged(String provider, int status, Bundle extras) { }
                    @Override public void onProviderEnabled(String provider) { }
                    @Override public void onProviderDisabled(String provider) { }
                };
            }
            int n = 0; StringBuilder providers = new StringBuilder();
            for (String provider : new String[]{LocationManager.GPS_PROVIDER, LocationManager.NETWORK_PROVIDER}) {
                try {
                    if (!navLocationManager.isProviderEnabled(provider)) continue;
                    navLocationManager.requestLocationUpdates(provider, 1000L, 0f, navLocationListener, Looper.getMainLooper());
                    if (providers.length() > 0) providers.append("+");
                    providers.append(provider); n++;
                } catch (Throwable ignored) { }
            }
            addLog("实时定位跟踪已启动 · " + (n > 0 ? providers.toString() : "没有可用 provider"));
            if (n == 0) emitMapLocationError("手机系统定位未开启，请在系统设置中打开 GPS 后重试");
            else locateNative();
        } catch (Throwable t) { emitMapLocationError("实时定位启动失败：" + t.getMessage()); }
    }
    private void stopMapTracking() {
        navTrackingWanted = false;
        try { if (navLocationManager != null && navLocationListener != null) navLocationManager.removeUpdates(navLocationListener); } catch (Throwable ignored) { }
        navLocationListener = null;
        try { addLog("实时定位跟踪已停止"); } catch (Throwable ignored) { }
    }
    private void emitSportState(String msg) {
        try { JSONObject o = base("sport"); o.put("state", "error"); o.put("error", msg); emit(o); } catch (Throwable ignored) { }
    }
    private JSONObject sportSnapshot() {
        JSONObject o = new JSONObject();
        try { o.put("available", sportStepSensor != null); o.put("active", sportActive); o.put("steps", sportSteps); o.put("elapsedMs", sportActive ? Math.max(0, android.os.SystemClock.elapsedRealtime() - sportStartedAt) : sportFinalElapsed); o.put("sensor", sportStepSensor == null ? "" : String.valueOf(sportStepSensor.getName())); o.put("source", "phone-step-counter"); } catch (Throwable ignored) { }
        return o;
    }
    private void startSportNative() {
        if (sportActive) return;
        if (checkSelfPermission(Manifest.permission.ACTIVITY_RECOGNITION) != PackageManager.PERMISSION_GRANTED) { pendingVoice = false; if (!askedSportPerm) { askedSportPerm = true; requestPermissions(new String[]{Manifest.permission.ACTIVITY_RECOGNITION}, RE_PERMS_SPORT); } else emitSportState("需要“身体活动”权限才能读取手机计步传感器"); return; }
        if (sportSensorManager == null || sportStepSensor == null) { emitSportState("此手机没有计步传感器，无法记录步数"); return; }
        try {
            sportSteps = 0; sportBase = -1; sportFinalElapsed = 0; sportStartedAt = android.os.SystemClock.elapsedRealtime(); sportActive = true;
            boolean ok = sportSensorManager.registerListener(sportStepListener, sportStepSensor, SensorManager.SENSOR_DELAY_NORMAL);
            if (!ok) { sportActive = false; emitSportState("计步传感器注册失败"); return; }
            try { JSONObject o = base("sport"); o.put("state", "started"); o.put("snapshot", sportSnapshot()); emit(o); } catch (Throwable ignored) { }
        } catch (Throwable t) { sportActive = false; emitSportState("运动记录启动失败：" + t.getMessage()); }
    }
    private JSONObject stopSportNative() {
        if (sportActive) { sportFinalElapsed = Math.max(0, android.os.SystemClock.elapsedRealtime() - sportStartedAt); try { sportSensorManager.unregisterListener(sportStepListener); } catch (Throwable ignored) { } }
        sportActive = false;
        return sportSnapshot();
    }

    // ---------------- 相册 App 内能力：照片旋转/翻转、录音/录像剪辑、时长 ----------------
    /** 只新建编辑副本，绝不覆盖相册原文件。 */
    private String editImageFile(String name, String action) {
        File src = MediaContentProvider.safeAlbumFile(this, name);
        if (src == null || !src.isFile()) return "ERR:照片不存在";
        Bitmap decoded = null, changed = null;
        try {
            BitmapFactory.Options opt = new BitmapFactory.Options();
            opt.inPreferredConfig = Bitmap.Config.ARGB_8888;
            decoded = BitmapFactory.decodeFile(src.getAbsolutePath(), opt);
            if (decoded == null) return "ERR:图片无法解码";
            Matrix m = new Matrix();
            try {
                ExifInterface exif = new ExifInterface(src.getAbsolutePath());
                int o = exif.getAttributeInt(ExifInterface.TAG_ORIENTATION, ExifInterface.ORIENTATION_NORMAL);
                if (o == ExifInterface.ORIENTATION_ROTATE_90) m.postRotate(90);
                else if (o == ExifInterface.ORIENTATION_ROTATE_180) m.postRotate(180);
                else if (o == ExifInterface.ORIENTATION_ROTATE_270) m.postRotate(-90);
                else if (o == ExifInterface.ORIENTATION_FLIP_HORIZONTAL) m.postScale(-1, 1);
                else if (o == ExifInterface.ORIENTATION_FLIP_VERTICAL) m.postScale(1, -1);
            } catch (Throwable ignored) { }
            if ("rotate_left".equals(action)) m.postRotate(-90);
            else if ("rotate_right".equals(action)) m.postRotate(90);
            else if ("flip_h".equals(action)) m.postScale(-1, 1);
            else return "ERR:不支持的编辑操作";
            changed = Bitmap.createBitmap(decoded, 0, 0, decoded.getWidth(), decoded.getHeight(), m, true);
            int dot = name.lastIndexOf('.');
            String base = dot > 0 ? name.substring(0, dot) : name;
            String outName = base + "_edit_" + System.currentTimeMillis() + ".JPG";
            File dst = MediaContentProvider.safeAlbumFile(this, outName);
            if (dst == null) return "ERR:无法创建编辑文件";
            FileOutputStream fos = null;
            try {
                fos = new FileOutputStream(dst);
                if (!changed.compress(Bitmap.CompressFormat.JPEG, 92, fos)) { dst.delete(); return "ERR:保存图片失败"; }
                fos.flush();
            } finally { if (fos != null) try { fos.close(); } catch (Throwable ignored) { } }
            if (!dst.isFile() || dst.length() <= 0) { dst.delete(); return "ERR:编辑文件为空"; }
            emitLog("已保存编辑副本 · " + outName + "（原照片保留）");
            return "OK:" + outName;
        } catch (Throwable t) {
            return "ERR:" + (t.getMessage() == null ? t.getClass().getSimpleName() : t.getMessage());
        } finally {
            try { if (decoded != null && !decoded.isRecycled()) decoded.recycle(); } catch (Throwable ignored) { }
            try { if (changed != null && changed != decoded && !changed.isRecycled()) changed.recycle(); } catch (Throwable ignored) { }
        }
    }

    private long mediaDurationMsFile(String name) {
        File f = MediaContentProvider.safeAlbumFile(this, name);
        if (f == null || !f.isFile()) return 0;
        long ms = 0;
        MediaMetadataRetriever r = new MediaMetadataRetriever();
        try {
            r.setDataSource(f.getAbsolutePath());
            String d = r.extractMetadata(MediaMetadataRetriever.METADATA_KEY_DURATION);
            if (d != null) ms = Long.parseLong(d);
        } catch (Throwable t) { ms = 0; }
        finally { try { r.release(); } catch (Throwable ignored) { } }
        if (ms <= 0) {
            String upper = name.toUpperCase(Locale.ROOT);
            if (upper.endsWith(".OGG") || (upper.endsWith(".OPUS") && isOggFile(f))) ms = oggOpusDurationMs(f);
            if (ms <= 0 && upper.endsWith(".OPUS")) ms = (f.length() / 40L) * 20L;
        }
        return ms;
    }

    private static boolean isOggFile(File f) {
        java.io.FileInputStream in = null;
        try {
            in = new java.io.FileInputStream(f); byte[] h = new byte[4];
            return in.read(h) == 4 && h[0] == 'O' && h[1] == 'g' && h[2] == 'g' && h[3] == 'S';
        } catch (Throwable t) { return false; }
        finally { if (in != null) try { in.close(); } catch (Throwable ignored) { } }
    }

    /** MediaMetadataRetriever 对眼镜的 Ogg/Opus 常返回空；用 Ogg 末页 granule position 与 OpusHead pre-skip 计算。 */
    private long oggOpusDurationMs(File f) {
        java.io.RandomAccessFile raf = null;
        try {
            raf = new java.io.RandomAccessFile(f, "r");
            long len = raf.length();
            if (len <= 0 || len > 80 * 1024 * 1024) return 0;
            byte[] data = new byte[(int) len];
            raf.readFully(data);
            int off = 0; long lastGranule = -1; int preSkip = 0; boolean sawHead = false;
            while (off + 27 <= data.length) {
                if (!(data[off] == 'O' && data[off + 1] == 'g' && data[off + 2] == 'g' && data[off + 3] == 'S')) break;
                int segments = data[off + 26] & 0xff;
                if (off + 27 + segments > data.length) break;
                int body = 0;
                for (int i = 0; i < segments; i++) body += data[off + 27 + i] & 0xff;
                int payload = off + 27 + segments;
                if (payload + body > data.length) break;
                long g = 0;
                for (int i = 0; i < 8; i++) g |= ((long) (data[off + 6 + i] & 0xff)) << (8 * i);
                if (g > 0) lastGranule = g;
                if (!sawHead && body >= 19 && data[payload] == 'O' && data[payload + 1] == 'p' && data[payload + 2] == 'u' && data[payload + 3] == 's'
                        && data[payload + 4] == 'H' && data[payload + 5] == 'e' && data[payload + 6] == 'a' && data[payload + 7] == 'd') {
                    preSkip = (data[payload + 10] & 0xff) | ((data[payload + 11] & 0xff) << 8);
                    sawHead = true;
                }
                off = payload + body;
            }
            if (lastGranule > 0) return (long) Math.max(0, (lastGranule - preSkip) * 1000L / 48000L);
        } catch (Throwable ignored) { }
        finally { if (raf != null) try { raf.close(); } catch (Throwable ignored) { } }
        return 0;
    }

    /** 无损 remux 剪辑副本：MP4(H.264/AAC) → MP4；OGG/OPUS → OGG。只新建副本，原文件保留。 */
    private String trimMediaFile(String name, long startMs, long endMs) {
        File src = MediaContentProvider.safeAlbumFile(this, name);
        if (src == null || !src.isFile()) return "ERR:媒体文件不存在";
        String upper = name == null ? "" : name.toUpperCase(Locale.ROOT);
        boolean audio = upper.endsWith(".OPUS") || upper.endsWith(".OGG");
        boolean video = upper.endsWith(".MP4") || upper.endsWith(".MOV");
        if (!audio && !video) return "ERR:当前 App 内剪辑支持 MP4 视频与 OGG/OPUS 录音";
        long duration = mediaDurationMsFile(name);
        if (duration <= 0) return "ERR:无法读取媒体时长";
        startMs = Math.max(0, Math.min(startMs, Math.max(0, duration - 500)));
        endMs = Math.min(duration, Math.max(endMs, startMs + 500));
        if (endMs - startMs < 500) return "ERR:剪辑片段太短（至少保留0.5秒）";
        if (upper.endsWith(".OPUS") && !isOggFile(src)) return trimRawOpusFile(src, name, startMs, endMs, duration);
        int dot = name.lastIndexOf('.');
        String base = dot > 0 ? name.substring(0, dot) : name;
        String outName = base + "_trim_" + System.currentTimeMillis() + (audio ? ".ogg" : ".mp4");
        File album = new File(getFilesDir(), "album");
        File temp = new File(album, ".trim-" + System.currentTimeMillis() + ".part");
        File dest = new File(album, outName);
        MediaExtractor ex = new MediaExtractor();
        MediaMuxer muxer = null;
        boolean started = false;
        try {
            ex.setDataSource(src.getAbsolutePath());
            int trackCount = ex.getTrackCount();
            int[] map = new int[trackCount];
            for (int i = 0; i < trackCount; i++) map[i] = -1;
            int format = audio ? MediaMuxer.OutputFormat.MUXER_OUTPUT_OGG : MediaMuxer.OutputFormat.MUXER_OUTPUT_MPEG_4;
            muxer = new MediaMuxer(temp.getAbsolutePath(), format);
            int used = 0;
            for (int i = 0; i < trackCount; i++) {
                MediaFormat f = ex.getTrackFormat(i);
                String mime = f.getString(MediaFormat.KEY_MIME);
                if (mime == null) continue;
                if (!(mime.startsWith("video/") || mime.startsWith("audio/"))) continue;
                map[i] = muxer.addTrack(f);
                ex.selectTrack(i);
                used++;
            }
            if (used == 0) return "ERR:文件里没有可剪辑的音视频轨道";
            if (video) {
                try {
                    MediaMetadataRetriever r = new MediaMetadataRetriever(); r.setDataSource(src.getAbsolutePath());
                    String rot = r.extractMetadata(MediaMetadataRetriever.METADATA_KEY_VIDEO_ROTATION); r.release();
                    if (rot != null) muxer.setOrientationHint(Integer.parseInt(rot));
                } catch (Throwable ignored) { }
            }
            muxer.start(); started = true;
            ex.seekTo(startMs * 1000L, MediaExtractor.SEEK_TO_CLOSEST_SYNC);
            long actualStartUs = -1;
            long endUs = endMs * 1000L;
            ByteBuffer buf = ByteBuffer.allocate(4 * 1024 * 1024);
            MediaCodec.BufferInfo info = new MediaCodec.BufferInfo();
            int written = 0;
            while (true) {
                int si = ex.getSampleTrackIndex();
                if (si < 0) break;
                int oi = (si >= 0 && si < map.length) ? map[si] : -1;
                if (oi < 0) { if (!ex.advance()) break; continue; }
                long ptsUs = ex.getSampleTime();
                if (ptsUs < 0) break;
                if (ptsUs >= endUs) break;
                if (actualStartUs < 0) actualStartUs = ptsUs;
                buf.clear();
                int size = ex.readSampleData(buf, 0);
                if (size < 0) break;
                info.offset = 0; info.size = size; info.flags = ex.getSampleFlags();
                info.presentationTimeUs = Math.max(0, ptsUs - actualStartUs);
                muxer.writeSampleData(oi, buf, info);
                written++;
                if (!ex.advance()) break;
            }
            if (written == 0) return "ERR:所选范围内没有可保存的帧";
            muxer.stop(); started = false;
            if (!temp.renameTo(dest)) return "ERR:无法保存剪辑副本";
            emitLog("已保存剪辑副本 · " + outName + " · " + ((endMs - startMs) / 1000.0) + " 秒（原文件保留）");
            return "OK:" + outName;
        } catch (Throwable t) {
            if (started) try { muxer.stop(); } catch (Throwable ignored) { }
            try { if (temp.exists()) temp.delete(); } catch (Throwable ignored) { }
            String msg = t.getMessage() == null ? t.getClass().getSimpleName() : t.getMessage();
            return "ERR:" + msg;
        } finally {
            try { ex.release(); } catch (Throwable ignored) { }
            try { if (muxer != null) muxer.release(); } catch (Throwable ignored) { }
        }
    }

    /** 眼镜 .OPUS 是 40 字节/包的裸 Opus 流（每包 20 ms，16 kHz）。按包边界切片保存新副本，不重编码。 */
    private String trimRawOpusFile(File src, String name, long startMs, long endMs, long duration) {
        java.io.RandomAccessFile in = null, out = null;
        try {
            long total = src.length() / 40L;
            long startPkt = Math.max(0, Math.min(total - 1, Math.round(startMs / 20.0)));
            long endPkt = Math.max(startPkt + 1, Math.min(total, Math.round(endMs / 20.0)));
            if (endPkt <= startPkt) return "ERR:所选片段太短";
            int dot = name.lastIndexOf('.');
            String base = dot > 0 ? name.substring(0, dot) : name;
            String outName = base + "_trim_" + System.currentTimeMillis() + ".OPUS";
            File dest = new File(new File(getFilesDir(), "album"), outName);
            in = new java.io.RandomAccessFile(src, "r");
            out = new java.io.RandomAccessFile(dest, "rw");
            out.setLength(0);
            in.seek(startPkt * 40L);
            byte[] packet = new byte[40];
            for (long p = startPkt; p < endPkt; p++) { in.readFully(packet); out.write(packet); }
            out.close(); out = null; in.close(); in = null;
            emitLog("已保存录音剪辑副本 · " + outName + " · " + ((endPkt - startPkt) * 20) + " ms（原文件保留）");
            return "OK:" + outName;
        } catch (Throwable t) {
            String msg = t.getMessage() == null ? t.getClass().getSimpleName() : t.getMessage();
            return "ERR:" + msg;
        } finally {
            if (in != null) try { in.close(); } catch (Throwable ignored) { }
            if (out != null) try { out.close(); } catch (Throwable ignored) { }
        }
    }

    // ---------------- JS 桥 ----------------
    private class Bridge {
        @JavascriptInterface public String status() { return link.snapshot(); }
        @JavascriptInterface public boolean perms() { return hasBtPerms(); }
        @JavascriptInterface public void requestPerms() { runOnUiThread(new Runnable() { @Override public void run() { askBtPerms(true); } }); }
        @JavascriptInterface public void scan() { runOnUiThread(new Runnable() { @Override public void run() {
            if (!hasBtPerms()) { askBtPerms(true); return; }
            link.startScan();
        } }); }
        @JavascriptInterface public void disconnect() { runOnUiThread(new Runnable() { @Override public void run() { link.disconnect(); } }); }
        @JavascriptInterface public void battery() { runOnUiThread(new Runnable() { @Override public void run() { link.queryBattery(); } }); }
        @JavascriptInterface public void cmd(String name) { runOnUiThread(new Runnable() { @Override public void run() { link.sendAction(name); } }); }
        @JavascriptInterface public String version() { return "1.8.0"; }
        @JavascriptInterface public void pickAudio() { runOnUiThread(new Runnable() { @Override public void run() {
            try {
                Intent i = new Intent(Intent.ACTION_GET_CONTENT);
                i.addCategory(Intent.CATEGORY_OPENABLE);
                i.setType("audio/*");
                startActivityForResult(Intent.createChooser(i, "选择要转写的音频文件"), RE_AUDIO);
            } catch (Throwable t) {
                try { JSONObject o = base("filetranscribe"); o.put("ok", false); o.put("error", "无法打开音频选择器"); emit(o); } catch (Throwable ignored) { }
            }
        } }); }

        @JavascriptInterface public void wifiPreview() { runOnUiThread(new Runnable() { @Override public void run() { wifi.openPreview(link.mac); } }); }
        @JavascriptInterface public void wifiAlbum() { runOnUiThread(new Runnable() { @Override public void run() { wifi.openAlbum(link.mac); } }); }
        @JavascriptInterface public void wifiClose() { runOnUiThread(new Runnable() { @Override public void run() { wifi.close(); } }); }
        @JavascriptInterface public String wifiSsid() { return WifiBridge.hotspotSsidFor(link.mac); }
        @JavascriptInterface public String mediaList() { return wifi.listMedia(); }
        @JavascriptInterface public int mediaCount() { return wifi.mediaCount(); }
        @JavascriptInterface public boolean openPlayer(final String url) {
            if (url == null || !url.startsWith("rtsp://192.168.31.1:8554/")) { emitLog("拒绝非眼镜 RTSP 地址"); return false; }
            runOnUiThread(new Runnable() { @Override public void run() {
                try {
                    Intent i = new Intent(MainActivity.this, PreviewPlayerActivity.class);
                    i.putExtra(PreviewPlayerActivity.EXTRA_URL, url);
                    i.addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP);
                    startActivity(i);
                } catch (Throwable t) { emitLog("打开播放器失败：" + t.getMessage()); }
            } });
            return true;
        }
        /** 点击实景预览立即打开全屏加载页；连接由 JS 同刻发起，不再弹出半屏控制台抽屉。 */
        @JavascriptInterface public boolean openPreviewWaiting() {
            runOnUiThread(new Runnable() { @Override public void run() {
                try {
                    Intent i = new Intent(MainActivity.this, PreviewPlayerActivity.class);
                    i.addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP);
                    startActivity(i);
                } catch (Throwable t) { emitLog("打开全屏预览失败：" + t.getMessage()); }
            } });
            return true;
        }
        @JavascriptInterface public void previewWaitingStatus(final String msg) {
            runOnUiThread(new Runnable() { @Override public void run() {
                PreviewPlayerActivity a = PreviewPlayerActivity.active;
                if (a != null) a.setWaitingStatus(msg);
            } });
        }
        @JavascriptInterface public void previewWaitingError(final String msg) {
            runOnUiThread(new Runnable() { @Override public void run() {
                PreviewPlayerActivity a = PreviewPlayerActivity.active;
                if (a != null) a.showWaitingError(msg);
            } });
        }
        @JavascriptInterface public void aiChat(final String id, final String cfgJson, final String messagesJson) {
            try {
                JSONObject cfg = new JSONObject(cfgJson);
                JSONArray msgs = new JSONArray(messagesJson);
                ai.chat(id, cfg, msgs);
            } catch (Throwable t) {
                try {
                    JSONObject o = base("ai"); o.put("id", id); o.put("ok", false); o.put("status", 0);
                    o.put("error", "请求格式错误：" + t.getMessage()); emit(o);
                } catch (Throwable ignored) { }
            }
        }
        @JavascriptInterface public boolean micPerm() { return hasMicPerm(); }
        @JavascriptInterface public void startVoice() { runOnUiThread(new Runnable() { @Override public void run() { startVoiceInternal(); } }); }
        @JavascriptInterface public void stopVoice() { runOnUiThread(new Runnable() { @Override public void run() { stopVoiceInternal(); } }); }
        @JavascriptInterface public boolean voiceAvailable() { return true; }
        @JavascriptInterface public void voskSelfTest() { runOnUiThread(new Runnable() { @Override public void run() { runVoskSelfTest(); } }); }
        @JavascriptInterface public void speak(final String text) { runOnUiThread(new Runnable() { @Override public void run() { speakThroughGlasses(text); } }); }
        @JavascriptInterface public void stopSpeak() { runOnUiThread(new Runnable() { @Override public void run() { stopGlassesPlayback(); } }); }
        @JavascriptInterface public String audioRoute() { return GlassesAudioRoute.snapshot(audioManager).toString(); }
        @JavascriptInterface public void setCaptureKeys(final boolean enabled) {
            main.post(new Runnable() { @Override public void run() { captureKeysEnabled = enabled && captureForeground; } });
        }
        @JavascriptInterface public boolean intentReady() {
            return intentClassifier != null && intentClassifier.isReady();
        }
        @JavascriptInterface public String classifyIntent(String text) {
            if (intentClassifier == null || !intentClassifier.isReady()) return "unknown";
            return intentClassifier.predict(text);
        }
        @JavascriptInterface public void setIntentLanguage(String lang) {
            if (lang == null || lang.isEmpty()) return;
            final String l = lang.toLowerCase(java.util.Locale.ROOT);
            main.post(new Runnable() { @Override public void run() {
                if (l.equals(intentLanguage) && intentClassifier != null && intentClassifier.isReady()) return;
                try { if (intentClassifier != null) intentClassifier.close(); } catch (Throwable ignored) { }
                intentLanguage = l;
                intentClassifier = new IntentClassifier(MainActivity.this, l);
                addLog("意图分类器语言=" + l + " ready=" + (intentClassifier != null && intentClassifier.isReady()));
            } });
        }
        @JavascriptInterface public String intentLanguage() { return intentLanguage; }
        @JavascriptInterface public void webSearch(String id, String query) { try { if (query == null || query.length() > 200) throw new IllegalArgumentException("查询词过长"); webSearch.search(id, query); } catch (Throwable t) { try { JSONObject o = base("websearch"); o.put("id", id); o.put("ok", false); o.put("error", t.getMessage()); emit(o); } catch (Throwable ignored) { } } }
        @JavascriptInterface public String amapWebConfig() { try { JSONObject o = new JSONObject(); o.put("key", AmapConfig.WEB_KEY); o.put("securityJsCode", AmapConfig.SECURITY_CODE); return o.toString(); } catch (Throwable t) { return "{}"; } }
        @JavascriptInterface public void amapGet(String id, String path) { try { if (path == null || !path.startsWith("/v3/") || path.contains("://")) { throw new IllegalArgumentException("仅允许高德 v3 接口"); } String sep = path.contains("?") ? "&" : "?"; String u = "https://restapi.amap.com" + path + sep + "key=" + AmapConfig.SERVICE_KEY; amap.get(id, new java.net.URL(u)); } catch (Throwable t) { try { JSONObject o = base("amap"); o.put("id", id); o.put("ok", false); o.put("error", t.getMessage()); emit(o); } catch (Throwable ignored) { } } }
        @JavascriptInterface public void detectCountry() { try { geoIp.get("geo", new java.net.URL("https://ipwho.is/?fields=success,country,country_code,region,city,latitude,longitude")); } catch (Throwable t) { try { JSONObject o = base("geoip"); o.put("id", "geo"); o.put("ok", false); o.put("error", t.getMessage()); emit(o); } catch (Throwable ignored) { } } }
        @JavascriptInterface public void setCallMode(final boolean on) { glassesVoiceSilenceMs = on ? 650 : 1800; }
        @JavascriptInterface public String mediaDataUrl(String name) { try { String safe = new File(name == null ? "" : name).getName(); File f = new File(new File(getFilesDir(), "album"), safe); String mime = WifiBridge.mimeOf(safe); if (!f.isFile() || f.length() <= 0 || f.length() > 12000000 || !(mime.startsWith("image/"))) return ""; java.io.FileInputStream in = new java.io.FileInputStream(f); byte[] data = new byte[(int) f.length()]; int off = 0, n; while (off < data.length && (n = in.read(data, off, data.length - off)) > 0) off += n; in.close(); if (off != data.length) return ""; return "data:" + mime + ";base64," + android.util.Base64.encodeToString(data, android.util.Base64.NO_WRAP); } catch (Throwable t) { return ""; } }
        @JavascriptInterface public void amapLocate() { runOnUiThread(new Runnable() { @Override public void run() { locateNative(); } }); }
        @JavascriptInterface public void amapStartTracking() { runOnUiThread(new Runnable() { @Override public void run() { startMapTracking(); } }); }
        @JavascriptInterface public void amapStopTracking() { runOnUiThread(new Runnable() { @Override public void run() { stopMapTracking(); } }); }
        @JavascriptInterface public String sportStatus() { return sportSnapshot().toString(); }
        @JavascriptInterface public void startSport() { runOnUiThread(new Runnable() { @Override public void run() { startSportNative(); } }); }
        @JavascriptInterface public void stopSport() { runOnUiThread(new Runnable() { @Override public void run() { JSONObject o = stopSportNative(); try { o.put("event", "sport"); o.put("state", "stopped"); emit(o); } catch (Throwable ignored) { } } }); }
        @JavascriptInterface public void btDiscover() { runOnUiThread(new Runnable() { @Override public void run() { try { if (btAdapter == null) { emitLog("BT adapter null"); return; } boolean ok = btAdapter.startDiscovery(); emitLog("BT discovery start=" + ok); } catch (Throwable t) { emitLog("BT discovery err " + t); } } }); }
        @JavascriptInterface public void btBond() { runOnUiThread(new Runnable() { @Override public void run() { try { if (btAdapter == null) return; BluetoothDevice d = btAdapter.getRemoteDevice(link.mac); if (d.getBondState() == BluetoothDevice.BOND_BONDED) { emitLog("眼镜音频蓝牙已配对，重连 A2DP/HEADSET"); connectGlassesAudioProfiles(); } else { boolean ok = d.createBond(); emitLog("BT createBond=" + ok + " " + d.getAddress() + " bond=" + d.getBondState()); } } catch (Throwable t) { emitLog("BT bond err " + t); } } }); }
        @JavascriptInterface public void btAudioConnect() { runOnUiThread(new Runnable() { @Override public void run() { connectGlassesAudioProfiles(); } }); }
        /** 整个 App 只允许竖屏；即使旧调用/页面请求横屏也强制保持竖屏。 */
        @JavascriptInterface public void setOrientation(final String mode) { runOnUiThread(new Runnable() { @Override public void run() {
            try { setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_PORTRAIT); }
            catch (Throwable t) { emitLog("切换屏幕方向失败: " + t.getMessage()); }
        } }); }
        /** 视频通话时隐藏系统状态栏/导航栏，让画面占满整块屏幕；挂断恢复。 */
        @JavascriptInterface public void setImmersive(final boolean on) { runOnUiThread(new Runnable() { @Override public void run() {
            try { if (on) applyImmersiveSystemBars(); else applyNormalSystemBars(); }
            catch (Throwable t) { emitLog("切换全屏失败: " + t.getMessage()); }
        } }); }

        // ===== Agora RTC 视频通话 =====
        @JavascriptInterface public boolean agoraReady() { return agoraCall != null && agoraCall.isReady(); }
        // ---------------- v2.18.0 豆包同传 2.0 ----------------
        @JavascriptInterface public void astStart(final String mode, final String source, final String target) {
            runOnUiThread(new Runnable() { @Override public void run() {
                try {
                    if (astClient == null) return;
                    astClient.start(mode, source, target);
                    astActive = true;
                    // 同传需要眼镜麦克风持续音频：触发语音唤醒链路（不打开手机麦克风）
                    if (link != null && "ready".equals(link.state) && !link.voiceWakeEnabled) link.sendAction("voice_on");
                    if (voskModel != null) beginGlassesVoiceSession();
                    emitLog("豆包同传已启动 mode=" + mode + " " + source + "→" + target);
                } catch (Throwable t) { emitLog("豆包同传启动失败 " + t); }
            } });
        }
        @JavascriptInterface public void astStop() {
            runOnUiThread(new Runnable() { @Override public void run() {
                astActive = false;
                try { if (astClient != null) astClient.stop(); } catch (Throwable ignored) { }
                finishGlassesVoiceSession();
                emitLog("豆包同传已停止");
            } });
        }
        @JavascriptInterface public boolean astRunning() { return astActive && astClient != null && astClient.isRunning(); }

        @JavascriptInterface public void agoraInit(final String appId) {
            runOnUiThread(new Runnable() { @Override public void run() {
                if (agoraCall != null) agoraCall.init(appId);
            } });
        }
        @JavascriptInterface public void agoraJoin(final String token, final String channel, final int uid) {
            runOnUiThread(new Runnable() { @Override public void run() {
                if (agoraCall != null) agoraCall.join(token, channel, uid);
            } });
        }
        @JavascriptInterface public void agoraLeave() {
            runOnUiThread(new Runnable() { @Override public void run() { if (agoraCall != null) agoraCall.leave(); } });
        }
        @JavascriptInterface public void agoraMute(final boolean mute) {
            runOnUiThread(new Runnable() { @Override public void run() { if (agoraCall != null) agoraCall.muteLocal(mute); } });
        }
        @JavascriptInterface public void agoraSwitchCamera() {
            runOnUiThread(new Runnable() { @Override public void run() { if (agoraCall != null) agoraCall.switchCamera(); } });
        }
        @JavascriptInterface public boolean agoraJoined() { return agoraCall != null && agoraCall.isJoined(); }

        // ===== AI 创作（全部走多米供应商）=====
        @JavascriptInterface public void mediaGenImage(final String id, final String prompt) {
            try { if (mediaGen != null) mediaGen.generateImage(id, prompt); } catch (Throwable t) { emitLog("生图失败 " + t); }
        }
        @JavascriptInterface public void mediaGenVideo(final String id, final String prompt, final String aspect, final int duration) {
            try { if (mediaGen != null) mediaGen.generateVideo(id, prompt, aspect, duration); } catch (Throwable t) { emitLog("生视频失败 " + t); }
        }
        @JavascriptInterface public void mediaGenMusic(final String id, final String prompt, final boolean instrumental) {
            try { if (mediaGen != null) mediaGen.generateMusic(id, prompt, instrumental); } catch (Throwable t) { emitLog("音乐生成失败 " + t); }
        }
        /** 视频拍照同步热点后，确认手机已回到可上网、已验证的网络，避免立刻请求模型时 DNS 仍走眼镜热点。 */
        @JavascriptInterface public boolean networkReady() {
            try {
                ConnectivityManager cm = (ConnectivityManager) getSystemService(CONNECTIVITY_SERVICE);
                if (cm == null) return false;
                Network n = cm.getActiveNetwork(); if (n == null) return false;
                NetworkCapabilities c = cm.getNetworkCapabilities(n);
                return c != null && c.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET) && c.hasCapability(NetworkCapabilities.NET_CAPABILITY_VALIDATED);
            } catch (Throwable t) { return false; }
        }
        /** 用系统播放器打开 App 私有相册里的真实文件（WebView 无法解码的 OPUS 等在这里有出口）。 */
        @JavascriptInterface public boolean openMedia(final String name) {
            try {
                final File f = MediaContentProvider.safeAlbumFile(MainActivity.this, name);
                if (f == null) return false;
                if (!f.isFile()) return false;
                final Uri uri = MediaContentProvider.uriFor(f);
                final String mime = WifiBridge.mimeOf(name);
                runOnUiThread(new Runnable() { @Override public void run() {
                    try {
                        Intent i = new Intent(Intent.ACTION_VIEW);
                        i.setDataAndType(uri, mime);
                        i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
                        i.setClipData(ClipData.newRawUri(name, uri));
                        startActivity(i);
                    } catch (Throwable t) { emitLog("无法用系统播放器打开媒体: " + t.getMessage()); }
                } });
                return true;
            } catch (Throwable t) { return false; }
        }
        /** 仅删除 App 私有相册中的本地副本；不会触碰眼镜里的原件，也不会越过 album 目录。 */
        @JavascriptInterface public boolean deleteMedia(final String name) {
            try {
                File f = MediaContentProvider.safeAlbumFile(MainActivity.this, name);
                if (f == null || !f.isFile()) return false;
                boolean ok = f.delete();
                if (ok) emitLog("已删除本机相册副本 · " + name + "（眼镜端原件未改动）");
                return ok;
            } catch (Throwable t) { return false; }
        }
        /** 在 App 自己的竖屏播放器里打开录音/视频，不跳系统播放器、不旋转屏幕。 */
        @JavascriptInterface public boolean playMediaInApp(final String name) {
            try {
                final File f = MediaContentProvider.safeAlbumFile(MainActivity.this, name);
                if (f == null || !f.isFile()) return false;
                runOnUiThread(new Runnable() { @Override public void run() {
                    try {
                        Intent i = new Intent(MainActivity.this, MediaPlayerActivity.class);
                        i.putExtra(MediaPlayerActivity.EXTRA_NAME, name);
                        startActivity(i);
                    } catch (Throwable t) { emitLog("无法打开 App 内播放器: " + t.getMessage()); }
                } });
                return true;
            } catch (Throwable t) { return false; }
        }
        @JavascriptInterface public String editImage(final String name, final String action) { return editImageFile(name, action); }
        @JavascriptInterface public long mediaDurationMs(final String name) { return mediaDurationMsFile(name); }
        @JavascriptInterface public String trimMedia(final String name, final long startMs, final long endMs) { return trimMediaFile(name, startMs, endMs); }
        @JavascriptInterface public void retryAudioBluetooth() { runOnUiThread(new Runnable() { @Override public void run() {
            try { link.reopenAudioBluetooth(); } catch (Throwable ignored) { }
            emitAudioRoute(); main.postDelayed(new Runnable() { @Override public void run() { emitAudioRoute(); } }, 1800);
        } }); }
        @JavascriptInterface public void ttsSelfTest() { runOnUiThread(new Runnable() { @Override public void run() {
            try {
                if (!ttsReady || tts == null) { emitTts("tts_selftest", "error", "TTS 引擎尚未就绪"); return; }
                File dir = getExternalCacheDir();
                if (dir == null) dir = getCacheDir();
                ttsTestFile = new File(dir, "tts_selftest.wav");
                if (ttsTestFile.exists()) ttsTestFile.delete();
                int r = tts.synthesizeToFile("JERSIX AI，语音播报测试成功。", null, ttsTestFile, "tts_selftest");
                JSONObject o = base("tts"); o.put("utteranceId", "tts_selftest"); o.put("state", r == TextToSpeech.SUCCESS ? "synthesizing" : "error");
                o.put("code", r); if (r != TextToSpeech.SUCCESS) o.put("error", "synthesizeToFile 返回 " + r); emit(o);
            } catch (Throwable t) { emitTts("tts_selftest", "error", t.getMessage()); }
        } }); }
        @JavascriptInterface public void vibrate(int ms) {
            try {
                Vibrator v = (Vibrator) getSystemService(VIBRATOR_SERVICE);
                if (v != null && v.hasVibrator()) {
                    if (Build.VERSION.SDK_INT >= 26) v.vibrate(VibrationEffect.createOneShot(Math.max(10, Math.min(ms, 200)), VibrationEffect.DEFAULT_AMPLITUDE));
                    else v.vibrate(Math.max(10, Math.min(ms, 200)));
                }
            } catch (Throwable ignored) { }
        }
    }

    @Override protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == RE_FILE) {
            if (fileCallback != null) {
                Uri[] result = null;
                if (resultCode == RESULT_OK && data != null && data.getData() != null) result = new Uri[]{data.getData()};
                fileCallback.onReceiveValue(result);
                fileCallback = null;
            }
        } else if (requestCode == RE_AUDIO) {
            if (resultCode == RESULT_OK && data != null && data.getData() != null) {
                fileTranscribeMode = true;
                try { JSONObject o = base("filetranscribe"); o.put("ok", true); o.put("state", "processing"); emit(o); } catch (Throwable ignored) { }
                if (deepAsr != null) deepAsr.transcribeFile(getApplicationContext(), data.getData());
            } else {
                try { JSONObject o = base("filetranscribe"); o.put("ok", false); o.put("error", "已取消选择"); emit(o); } catch (Throwable ignored) { }
            }
        }
    }

    /** PreviewPlayerActivity 关闭时调用：停止预览并释放眼镜热点，避免后台继续耗电。 */
    public void onPreviewPlayerClosed() {
        runOnUiThread(new Runnable() { @Override public void run() {
            try { if (link != null && "ready".equals(link.state)) link.sendAction("preview_stop"); } catch (Throwable ignored) { }
            try { if (wifi != null) wifi.close(); } catch (Throwable ignored) { }
            try { JSONObject o = base("player"); o.put("state", "closed"); emit(o); } catch (Throwable ignored) { }
        } });
    }

    private void systemBack() { super.onBackPressed(); }
    /** 系统返回键优先关闭查看器/弹层/当前页面或挂断通话，只有 JS 没有消费时才退出 App。 */
    @Override public void onBackPressed() {
        if (backPending) return;
        if (web == null) { systemBack(); return; }
        backPending = true;
        try {
            web.evaluateJavascript("(function(){try{return !!(window.__zhijieBack&&window.__zhijieBack());}catch(e){return false;}})()", new ValueCallback<String>() {
                @Override public void onReceiveValue(String value) {
                    backPending = false;
                    if (!"true".equals(value)) systemBack();
                }
            });
        } catch (Throwable t) { backPending = false; systemBack(); }
    }

    @Override protected void onResume() {
        super.onResume(); captureForeground = true;
        try { if (mediaSession != null) mediaSession.setActive(true); claimMediaButton(); } catch (Throwable ignored) { }
        try { JSONObject o = base("capturelifecycle"); o.put("foreground", true); emit(o); } catch (Exception ignored) { }
    }
    @Override protected void onPause() {
        captureForeground = false; captureKeysEnabled = false;
        try { JSONObject o = base("capturelifecycle"); o.put("foreground", false); emit(o); } catch (Exception ignored) { }
        super.onPause();
    }
    @Override public boolean dispatchKeyEvent(KeyEvent event) {
        int code = event.getKeyCode();
        boolean shutter = code == KeyEvent.KEYCODE_VOLUME_UP || code == KeyEvent.KEYCODE_VOLUME_DOWN || code == KeyEvent.KEYCODE_CAMERA;
        if (captureKeysEnabled && captureForeground && shutter) {
            if (event.getAction() == KeyEvent.ACTION_DOWN && event.getRepeatCount() == 0) {
                try { JSONObject o = base("capturekey"); o.put("keyCode", code); emit(o); } catch (Exception ignored) { }
            }
            return true; // consume repeats and key-up, never adjust volume while opted in
        }
        return super.dispatchKeyEvent(event);
    }

    @Override protected void onDestroy() {
        if (INSTANCE == this) INSTANCE = null;
        try { if (mediaSession != null) { mediaSession.setActive(false); mediaSession.release(); mediaSession = null; } } catch (Throwable ignored) { }
        try { if (intentClassifier != null) { intentClassifier.close(); intentClassifier = null; } } catch (Throwable ignored) { }
        try { if (agoraCall != null) { agoraCall.release(); agoraCall = null; } } catch (Throwable ignored) { }
        try { if (mediaGen != null) { mediaGen.shutdown(); mediaGen = null; } } catch (Throwable ignored) { }
        try { stopMapTracking(); } catch (Throwable ignored) { }
        try { if (wifi != null) wifi.close(); } catch (Throwable ignored) { }
        try { if (voskService != null) { voskService.shutdown(); voskService = null; } } catch (Throwable ignored) { }
        try { if (voskModel != null) { voskModel.close(); voskModel = null; } } catch (Throwable ignored) { }
        try { if (speech != null) { speech.destroy(); speech = null; } } catch (Throwable ignored) { }
        try { if (audioManager != null) audioManager.unregisterAudioDeviceCallback(audioDeviceCb); } catch (Throwable ignored) { }
        try { if (btReceiver != null) unregisterReceiver(btReceiver); } catch (Throwable ignored) { }
        try { if (btAdapter != null && btAdapter.isDiscovering()) btAdapter.cancelDiscovery(); } catch (Throwable ignored) { }
        try { stopGlassesPlayback(); if (tts != null) { tts.stop(); tts.shutdown(); } } catch (Throwable ignored) { }
        try { closeGlassesStream(); } catch (Throwable ignored) { }
        try { if (webSearch != null) webSearch.shutdown(); } catch (Throwable ignored) { }
        try { if (deepAsr != null) deepAsr.shutdown(); } catch (Throwable ignored) { }
        try { astActive = false; if (astClient != null) astClient.shutdown(); } catch (Throwable ignored) { }
        try { if (geoIp != null) geoIp.shutdown(); } catch (Throwable ignored) { }
        try { if (amap != null) amap.shutdown(); } catch (Throwable ignored) { }
        try { if (sportActive && sportSensorManager != null) sportSensorManager.unregisterListener(sportStepListener); } catch (Throwable ignored) { }
        try { if (ai != null) ai.shutdown(); } catch (Throwable ignored) { }
        try { if (link != null) link.disconnect(); } catch (Throwable ignored) { }
        try { if (web != null) { web.removeJavascriptInterface("ZhijieNative"); web.destroy(); } } catch (Throwable ignored) { }
        super.onDestroy();
    }
}
