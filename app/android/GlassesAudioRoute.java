package ai.aurora.lens;
/** STUB（开源桩）：仅提供 MainActivity 引用的签名供结构/编译参考。
 * 不是协议或功能实现：所有方法为无操作/返回空，GlassLink/WifiBridge 协议未开源。
 * 替换为真实实现前，App 不具备对应功能；切勿误认为完整实现。 */
import android.media.AudioDeviceInfo; import android.media.AudioManager; import org.json.JSONObject;
public final class GlassesAudioRoute { private GlassesAudioRoute(){}
  public static JSONObject snapshot(AudioManager am){ JSONObject o=new JSONObject(); try{o.put("stub",true);}catch(Exception ignored){} return o; }
  public static AudioDeviceInfo output(AudioManager am){ return null; }
  public static boolean looksLikeGlasses(AudioDeviceInfo d){ return false; } }
