package ai.aurora.lens;
/** STUB（开源桩）：仅提供 MainActivity 引用的签名供结构/编译参考。
 * 不是协议或功能实现：所有方法为无操作/返回空，GlassLink/WifiBridge 协议未开源。
 * 替换为真实实现前，App 不具备对应功能；切勿误认为完整实现。 */
import android.content.Context; import android.widget.FrameLayout; import org.json.JSONObject;
public class AgoraCall { public interface Listener{ void onEvent(JSONObject ev); void onLog(String m); }
  public AgoraCall(Context c,FrameLayout overlay,Listener l){}
  public void init(String appId){} public void join(String token,String channel,int uid){}
  public void leave(){} public void muteLocal(boolean m){} public void switchCamera(){}
  public boolean isReady(){return false;} public boolean isJoined(){return false;} public void release(){} }
