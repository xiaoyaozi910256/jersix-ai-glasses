package ai.aurora.lens;
/** STUB（开源桩）：仅提供 MainActivity 引用的签名供结构/编译参考。
 * 不是协议或功能实现：所有方法为无操作/返回空，GlassLink/WifiBridge 协议未开源。
 * 替换为真实实现前，App 不具备对应功能；切勿误认为完整实现。 */
import android.content.ContentProvider; import android.content.ContentValues; import android.content.Context;
import android.database.Cursor; import android.net.Uri; import java.io.File;
public class MediaContentProvider extends ContentProvider {
  public static File safeAlbumFile(Context c,String name){ String safe=new File(name==null?"":name).getName();
    return new File(new File(c.getFilesDir(),"album"),safe); }
  public static Uri uriFor(File f){ return Uri.fromFile(f); }
  @Override public boolean onCreate(){return true;}
  @Override public Cursor query(Uri u,String[] p,String s,String[] a,String o){return null;}
  @Override public String getType(Uri u){return null;}
  @Override public Uri insert(Uri u,ContentValues v){return null;}
  @Override public int delete(Uri u,String s,String[] a){return 0;}
  @Override public int update(Uri u,ContentValues v,String s,String[] a){return 0;} }
