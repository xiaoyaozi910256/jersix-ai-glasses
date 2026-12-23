package ai.aurora.lens;
/** STUB（开源桩）：仅提供 MainActivity 引用的签名供结构/编译参考。
 * 不是协议或功能实现：所有方法为无操作/返回空，GlassLink/WifiBridge 协议未开源。
 * 替换为真实实现前，App 不具备对应功能；切勿误认为完整实现。 */
import android.content.Context;
public class GlassLink {
  public interface Listener { void onState(String s,String d); void onBattery(int l,int f); void onDeviceInfo(String hw,String fw,String sys); void onPeerInfo(String n,String f); void onFrame(String d,String h); void onLog(String m); void onCommand(String a,String s,String d); void onVoiceWake(boolean e); void onHotspot(String ip); void onVoiceTrigger(); void onVoicePacket(byte[] p); void onAck(int sub,int s,String d); }
  public String mac=""; public String serial=""; public String state="stub"; public boolean voiceWakeEnabled=false;
  public GlassLink(Context c, Listener l) {}
  public void startScan(){} public void disconnect(){} public void queryBattery(){}
  public void sendAction(String name){} public void onBluetoothOn(){} public void reopenAudioBluetooth(){}
  public String snapshot(){ return "{\"state\":\"stub\",\"stub\":true}"; }
}
