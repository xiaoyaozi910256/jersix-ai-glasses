package ai.aurora.lens;
/** STUB（开源桩）：仅提供 MainActivity 引用的签名供结构/编译参考。
 * 不是协议或功能实现：所有方法为无操作/返回空，GlassLink/WifiBridge 协议未开源。
 * 替换为真实实现前，App 不具备对应功能；切勿误认为完整实现。 */
import android.app.Activity; import android.os.Bundle; import android.widget.TextView;
public class MediaPlayerActivity extends Activity { public static final String EXTRA_NAME="name";
  @Override protected void onCreate(Bundle b){ super.onCreate(b); TextView t=new TextView(this); t.setText("Media player stub"); setContentView(t); } }
