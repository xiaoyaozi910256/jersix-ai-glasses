package ai.aurora.lens;
/** STUB（开源桩）：仅提供 MainActivity 引用的签名供结构/编译参考。
 * 不是协议或功能实现：所有方法为无操作/返回空，GlassLink/WifiBridge 协议未开源。
 * 替换为真实实现前，App 不具备对应功能；切勿误认为完整实现。 */
import android.os.Handler; import org.json.JSONArray; import org.json.JSONObject;
public class AiClient { public interface Callback{ void onResult(String id,boolean ok,int status,String content,String error); }
  private final Handler h; private final Callback cb;
  public AiClient(Handler h,Callback cb){this.h=h;this.cb=cb;}
  public void chat(String id,JSONObject cfg,JSONArray msgs){ if(h!=null&&cb!=null)h.post(()->cb.onResult(id,false,0,null,"stub_not_implemented")); }
  public void shutdown(){} }
