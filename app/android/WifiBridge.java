package ai.aurora.lens;
/** STUB（开源桩）：仅提供 MainActivity 引用的签名供结构/编译参考。
 * 不是协议或功能实现：所有方法为无操作/返回空，GlassLink/WifiBridge 协议未开源。
 * 替换为真实实现前，App 不具备对应功能；切勿误认为完整实现。 */
import android.content.Context; import org.json.JSONObject;
public class WifiBridge {
  public interface Listener { void onWifi(JSONObject ev); void onLog(String m); }
  public WifiBridge(Context c, Listener l) {}
  public void openPreview(String mac){} public void openAlbum(String mac){} public void close(){}
  public String listMedia(){ return "[]"; } public int mediaCount(){ return 0; }
  public static String hotspotSsidFor(String mac){ return ""; }
  public static String mimeOf(String name){ String n=name==null?"":name.toLowerCase(java.util.Locale.ROOT);
    if(n.endsWith(".jpg")||n.endsWith(".jpeg"))return "image/jpeg"; if(n.endsWith(".png"))return "image/png";
    if(n.endsWith(".mp4"))return "video/mp4"; if(n.endsWith(".mp3"))return "audio/mpeg"; return "application/octet-stream"; }
}
