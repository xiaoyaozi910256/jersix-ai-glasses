# JERSIX AI 眼镜 App 说明（开源版）

- 包名：`ai.aurora.lens`；前端版本：`2.27.1`（见 `app/assets/app.js` 的 `JERSIX_APP_VERSION`）。
- 形态：Android 原生壳（`app/android/MainActivity.java` + `AndroidManifest.xml`）+ WebView 前端（`app/assets/`，含全部脚本与 logo）。
- 注意：原生壳依赖的第三方 `libs/*.jar`、`jniLibs/*.so`、`res/` 资源与签名 keystore 因版权/体积/安全不纳入仓库；仅凭本仓库不能直接构建可发布 APK，需自行补齐依赖与资源。桥接方法清单见 `docs/native-bridge.md`。
- 语言：28 个国家/地区选项，27 种语言包（`i18n.js`）。
- 密钥：源码不内置模型/API 密钥；`JERSIX_APP_KEY='YOUR_KEY_HERE'` 为占位，未替换时不上报。使用者在 App 内自填模型 Key。
- 本文档为开源脱敏版，不含真机标识、内部验收记录与安装包路径。
