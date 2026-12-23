# Android 原生壳依赖清单（模板）

> 本仓库的 `app/android/` 只有 `MainActivity.java` 与 `AndroidManifest.xml`
> 两个原生壳文件，**不是完整可构建工程**：第三方 `libs/`、`jniLibs/`、`res/`、
> assets 语音模型、签名 `keystore` 均不含，`MainActivity.java` 引用的同包类
> （如 `AmapClient`、`AgoraCall`、`AmapConfig`、`PreviewPlayerActivity`、
> `MediaPlayerActivity`、`MediaButtonReceiver`、`MediaContentProvider`）也未随库提供。
> 下表是补依赖的线索，坐标/版本为示例，**必须与自备 libs 的实际版本核对**
> 后再构建；所有 Key、Token、keystore 由部署者自备，禁止提交到仓库。

| 依赖 | 用途（源码线索） | 示例坐标 | 版本线索 / 备注 |
|---|---|---|---|
| VLC / LibVLC | RTSP 实景预览、媒体播放（预览播放器类未随库） | `org.videolan.android:libvlc-all` | 示例 3.6.4；需自备并核对 `jniLibs` ABI |
| Concentus | 眼镜 BLE Opus 包解码（`io.github.jaredmdobson.concentus.OpusDecoder`，16 kHz 单声道） | `io.github.jaredmdobson:concentus` | 示例 1.0.1 |
| Agora RTC | 视频通话（`AgoraCall` 类未随库；前端 `agoraInit/agoraJoin` 传 App ID/Token） | `io.agora.rtc:full-sdk` | 示例 4.2.0；App ID/Token 自备 |
| 高德地图 | 地图/搜索/定位（`AmapClient`、`AmapConfig.WEB_KEY/SECURITY_CODE` 未随库） | `com.amap.api:3dmap`、`com.amap.api:search`、`com.amap.api:location` | 示例 10.0.600 / 9.7.4 / 6.4.5；Web Key 与安全密钥自备 |
| OkHttp | 网络请求（高德 v3 接口等） | `com.squareup.okhttp3:okhttp` | 示例 4.12.0 |
| Vosk | 离线中文语音（`org.vosk.*`） | `com.alphacephei:vosk-android` | 示例 0.3.47；模型 `vosk-model-small-cn-0.22` 需自备放入 assets |
| AndroidX / 系统库 | WebView、蓝牙、媒体、传感器等 | Android SDK 34 | `compileSdk 34 / minSdk 26 / targetSdk 34` 为模板值，按实际工程调整 |

## 自备清单（构建前）

- [ ] `libs/`（本地 jar/aar）与 `jniLibs/`（各 ABI .so），核对版本与版权
- [ ] `res/`（`@string/app_name`、`@mipmap/ic_launcher*`、`@style/AppTheme`、`@style/PlayerTheme` 等）
- [ ] assets：Vosk 中文模型、WebView 前端（`app/assets/` 需按工程结构放入）
- [ ] 缺失同包 Java 类（见上）
- [ ] 签名 keystore（放仓库外，环境变量引用）
- [ ] 高德 Key/安全密钥、Agora App ID/Token（本地配置注入，不进仓库）

构建模板见同目录 [`build.gradle`](build.gradle)。
