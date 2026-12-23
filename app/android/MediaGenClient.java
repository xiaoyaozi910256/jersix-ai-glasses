package ai.aurora.lens;
/** STUB（开源桩）：仅提供 MainActivity 引用的签名供结构/编译参考。
 * 不是协议或功能实现：所有方法为无操作/返回空，GlassLink/WifiBridge 协议未开源。
 * 替换为真实实现前，App 不具备对应功能；切勿误认为完整实现。 */
import android.os.Handler; import java.io.File;
public class MediaGenClient { public interface Callback{ void onResult(String id,boolean ok,String stage,String path,String info,String error); }
  private final Handler h; private final Callback cb;
  public MediaGenClient(Handler h,Callback cb,File outDir){this.h=h;this.cb=cb;}
  private void fail(String id){ if(h!=null&&cb!=null)h.post(()->cb.onResult(id,false,"stub",null,null,"stub_not_implemented")); }
  public void generateImage(String id,String prompt){fail(id);}
  public void generateVideo(String id,String prompt,String aspect,int duration){fail(id);}
  public void generateMusic(String id,String prompt,boolean instrumental){fail(id);}
  public void shutdown(){} }
