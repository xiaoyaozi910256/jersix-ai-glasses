# Android 原生壳依赖清单（模板）

> 本仓库的 `app/android/` 含 `MainActivity.java`、17 个同包类**脱敏桩**（与 MainActivity 同目录，
> 方法无操作/返回空，仅供结构与编译参考，**不是协议或功能实现**）与 `AndroidManifest.xml`，
> **仍不是完整可构建工程**：第三方 `libs/`、`jniLibs/`、完整 `res/`（仅含网络安全配置）、
> assets 语音模型、签名 `keystore` 均不含，17 个同包类的真实实现未随库提供（逐条见下表）；另有 4 个前端 JS 全局（`ZhijieConnect`/`ZhijiePair`/`ZhijieScan`/`ZhijiePagesUI`）库内已有定义，见表后说明，不计入缺失。
> 下表是补依赖的线索，坐标/版本为示例，**必须与自备 libs 的实际版本核对**
> 后再构建；所有 Key、Token、keystore 由部署者自备，禁止提交到仓库。

| 依赖 | 用途（源码线索） | 示例坐标 | 版本线索 / 备注 |
|---|---|---|---|
| VLC / LibVLC | RTSP 实景预览、媒体播放（预览播放器类未随库） | `org.videolan.android:libvlc-all` | 示例 3.6.4；需自备并核对 `jniLibs` ABI |
| Concentus | 眼镜 BLE Opus 包解码（`io.github.jaredmdobson.concentus.OpusDecoder`，16 kHz 单声道） | `io.github.jaredmdobson:concentus` | 示例 1.0.1 |
| Agora RTC | 视频通话（`AgoraCall` 类未随库；前端 `agoraInit/agoraJoin` 传 App ID/Token） | `io.agora.rtc:full-sdk` | 示例 4.2.0；App ID/Token 自备 |
| 高德地图 | 地图/搜索/定位（`AmapClient`、`AmapConfig.WEB_KEY/SECURITY_CODE` 未随库） | `com.amap.api:3dmap`、`com.amap.api:search`、`com.amap.api:location` | 示例 10.0.600 / 9.7.4 / 6.4.5；Web Key 与安全密钥自备 |
| OkHttp | 网络请求（高德 v3 接口等） | `com.squareup.okhttp3:okhttp` | 示例 4.12.0 |
| Vosk | 离线中文语音（`org.vosk.*`） | `com.alphacephei:vosk-android` | 示例 0.3.47；模型 `vosk-model-small-cn-0.22` 需自备放入 assets |
| AndroidX / 系统库 | WebView、蓝牙、媒体、传感器等 | Android SDK 34 | `compileSdk 34 / minSdk 26 / targetSdk 34` 为模板值，按实际工程调整 |

## 同包 Java 类清单（17 个：真实实现未开源，库内为脱敏桩）

> 这 17 个类库内只有桩文件（文件头标注 STUB），真实实现未开源，不以桩冒充实现。
> 补齐第三方依赖（VLC/Agora/高德等）**仍不能构建发布 APK**：必须自备下表真实实现（或自行重写等价类）、完整 res/libs/jniLibs/keystore，
> 其中 `GlassLink` 与 `WifiBridge` 含眼镜 BLE/热点协议部分，**协议部分未开源**。

| # | 类 / 全局 | 用途（MainActivity 引用线索） | 状态 |
|---|---|---|---|
| 1 | `GlassLink` | BLE 眼镜通道：连接、指令、拍照/录像/录音触发、电量/状态回调 | 桩在库，真实实现/协议桩在库，真实实现未开源，需自备 |
| 2 | `WifiBridge` | 眼镜热点连接、相册 Wi-Fi 同步、热点 SSID 推导、媒体 MIME 判断 | 桩在库，真实实现/协议桩在库，真实实现未开源，需自备 |
| 3 | `GlassesAudioRoute` | 眼镜音频路由快照/输出设备识别与切换 | 桩在库，真实实现未开源，需自备 |
| 4 | `AiClient` | 云端大模型对话客户端（回调式） | 桩在库，真实实现未开源，需自备；模型 Key 用户自填 |
| 5 | `DeepSeekAsrClient` | 云端语音识别 ASR 客户端 | 桩在库，真实实现未开源，需自备 |
| 6 | `DoubaoAstClient` | 豆包同传/语音翻译客户端 | 桩在库，真实实现未开源，需自备 |
| 7 | `GeoIpClient` | IP 地理位置查询客户端 | 桩在库，真实实现未开源，需自备 |
| 8 | `WebSearchClient` | 联网搜索客户端 | 桩在库，真实实现未开源，需自备 |
| 9 | `IntentClassifier` | 端侧语音意图分类（模型加载/自检） | 桩在库，真实实现未开源，需自备模型与实现 |
| 10 | `AmapClient` | 高德地图 Web 服务请求客户端 | 桩在库，真实实现未开源，需自备 |
| 11 | `AmapConfig` | 高德 Web Key / 安全密钥 / 服务 Key 配置 | 桩在库，真实实现未开源，需自备，禁止提交真实 Key |
| 12 | `AgoraCall` | Agora RTC 视频通话封装 | 桩在库，真实实现未开源，需自备；App ID/Token 自备 |
| 13 | `MediaGenClient` | AI 创作（生图/生视频/音乐）客户端 | 桩在库，真实实现未开源，需自备 |
| 14 | `MediaPlayerActivity` | 相册媒体播放页 | 桩在库，真实实现未开源，需自备 |
| 15 | `PreviewPlayerActivity` | RTSP 实景预览播放页（含活动实例控制） | 桩在库，真实实现未开源，需自备 |
| 16 | `MediaButtonReceiver` | 眼镜/媒体按键广播接收 | 桩在库，真实实现未开源，需自备 |
| 17 | `MediaContentProvider` | 相册文件安全路径与 content URI 提供 | 桩在库，真实实现未开源，需自备 |

> 以下 4 个**不是缺失类**，是前端 JS 全局，库内已有定义：`ZhijieConnect`（`app/assets/connect.js`）、`ZhijiePair`（`app/assets/pair.js`）、`ZhijieScan`（`app/assets/scan.js`）、`ZhijiePagesUI`（`app/assets/pages.js`）。此前误列为缺失，现已更正；实际缺失为上表 17 个 Java 类。


## 自备清单（构建前）

- [ ] `libs/`（本地 jar/aar）与 `jniLibs/`（各 ABI .so），核对版本与版权
- [ ] `res/`（`@string/app_name`、`@mipmap/ic_launcher*`、`@style/AppTheme`、`@style/PlayerTheme` 等）
- [ ] assets：Vosk 中文模型、WebView 前端（`app/assets/` 需按工程结构放入）
- [ ] 缺失同包 Java 类（见上）
- [ ] 签名 keystore（放仓库外，环境变量引用）
- [ ] 高德 Key/安全密钥、Agora App ID/Token（本地配置注入，不进仓库）

构建模板见同目录 [`build.gradle`](build.gradle)。
