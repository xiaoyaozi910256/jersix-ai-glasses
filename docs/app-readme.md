# JERSIX AI 眼镜 App 脱敏说明与版本历史

> 本文档为开源脱敏版：不含真机标识、MAC、账号、内部验收记录与安装包路径。

- 包名：`ai.aurora.lens`；前端版本：`2.27.1`（见 `app/assets/app.js` 的 `JERSIX_APP_VERSION`）。
- 形态：WebView 前端（`app/assets/`）+ 原生桥接壳（`app/android/MainActivity.java` + `AndroidManifest.xml`）。
- **不能直接编译**：`MainActivity.java` 引用的 17 个同包 Java 类库内只有脱敏桩（无操作/空返回，非协议实现，逐条见 `app/android/DEPENDENCIES.md`），其中 `GlassLink`（BLE）与 `WifiBridge`（热点/相册同步）协议未开源；第三方 `libs/`、`jniLibs/`、完整 `res/`、语音模型与签名 keystore 亦不含。仍不能构建发布 APK，需自备真实实现。
- 语言：28 个国家/地区选项，27 种语言包（`i18n.js`）。
- 密钥：源码不内置模型/API 密钥；`JERSIX_APP_KEY='YOUR_KEY_HERE'` 为占位，未替换时不上报。使用者在 App 内自填模型 Key。

## 版本历史（脱敏摘要）

| 版本 | 摘要 |
|---|---|
| v1.2 | 早期 App：眼镜连接、拍照/录像、相册同步基础链路 |
| v1.6–v1.8 | AI 视觉识物、媒体中心、语音对话迭代 |
| v2.17 | 云端 ASR 接入 |
| v2.18 | 豆包同传、拍照自动 AI 识别 |
| v2.25–v2.26 | 设备数据上报后台、一人一镜绑定、心跳同步 |
| v2.27.1 | 当前开源版：前端脚本补齐、后台演示数据诚实标注、API 安全加固（password_hash/限流/可选 HMAC）、依赖与缺失类清单公开 |

桥接方法清单见 `docs/native-bridge.md`；缺失类与依赖见 `app/android/DEPENDENCIES.md`。
