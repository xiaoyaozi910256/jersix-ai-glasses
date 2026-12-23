package ai.aurora.lens;
/** STUB（开源桩）：仅提供 MainActivity 引用的签名供结构/编译参考。
 * 不是协议或功能实现：所有方法为无操作/返回空，GlassLink/WifiBridge 协议未开源。
 * 替换为真实实现前，App 不具备对应功能；切勿误认为完整实现。 */
import android.content.Context; import android.net.Uri; import android.os.Handler;
public class DeepSeekAsrClient { public interface Callback{ void onResult(boolean ok,String text,String error); }
  private final Handler h; private final Callback cb;
  public DeepSeekAsrClient(Handler h,Callback cb){this.h=h;this.cb=cb;}
  private void fail(){ if(h!=null&&cb!=null)h.post(()->cb.onResult(false,null,"stub_not_implemented")); }
  public void transcribe(byte[] pcm){ fail(); } public void transcribeFile(Context c,Uri u){ fail(); } public void shutdown(){} }
