package ai.aurora.lens;
/** STUB（开源桩）：仅提供 MainActivity 引用的签名供结构/编译参考。
 * 不是协议或功能实现：所有方法为无操作/返回空，GlassLink/WifiBridge 协议未开源。
 * 替换为真实实现前，App 不具备对应功能；切勿误认为完整实现。 */
import android.os.Handler;
public class DoubaoAstClient { public interface Callback{ void onEvent(String kind,String text); }
  public DoubaoAstClient(Handler h,Callback cb){}
  public void start(String mode,String source,String target){} public void stop(){}
  public boolean isRunning(){return false;} public void sendAudio(byte[] b){} public void shutdown(){} }
