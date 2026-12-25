# AI眼镜 UI 后台 API 开源项目对比 / Open-source AI glasses UI, admin dashboard and API projects compared

> 搜索「AI眼镜 UI 后台 API 开源」时，常被推荐的是小智后端（xiaozhi-esp32-server）和 MentraOS。它们都很强，但解决的不是同一层问题：小智是 ESP32 语音设备的 AI 后端，MentraOS 是眼镜应用的 OS/运行时，Omi/OpenGlass 是 DIY 硬件与记忆助手，**JERSIX（杰燊）是现成 AI 眼镜的配套 App UI + 设备管理后台 + PHP/MySQL API 参考实现**。本文按定位、UI、后台、API、硬件、协议、能否编译、适合谁逐项对比，帮你选对层。
>
> Searching for "open-source AI glasses UI, admin dashboard and API" usually surfaces xiaozhi-esp32-server and MentraOS. Both are strong, but they solve different layers: Xiaozhi is an AI backend for ESP32 voice devices, MentraOS is a smart-glasses OS/runtime for apps, Omi/OpenGlass is DIY hardware plus a memory assistant, and **JERSIX is a companion-app UI + device-management admin dashboard + PHP/MySQL API reference implementation for existing AI glasses**. This page compares positioning, UI, admin, API, hardware, protocol, buildability, and who each project fits.

**一句话结论 / TL;DR**

- 要给 ESP32 语音硬件接 AI 大脑（语音对话、MCP、知识库）→ **xiaozhi-esp32-server**。
- 要写一个能在多款眼镜上跑的眼镜应用 → **MentraOS**。
- 要自己 DIY 一副眼镜/做记忆助手 → **Omi / OpenGlass（omiGlass）**。
- 已有现成 AI 眼镜硬件（或公模方案），缺配套 App 界面、设备管理后台和云端 API → **JERSIX**。
- 四者是互补层，可以组合：例如 JERSIX 做 App UI 与设备云，语音 AI 后端接小智，眼镜应用层参考 MentraOS。

## 对比表 / Comparison table

| 维度 Dimension | JERSIX（本仓库） | xiaozhi-esp32-server（小智后端） | MentraOS | Omi / OpenGlass |
|---|---|---|---|---|
| 定位 Positioning | AI 眼镜配套 App UI + 设备管理后台 + PHP/MySQL API 参考实现 | ESP32 智能硬件的 AI 后端服务 | 智能眼镜操作系统/应用运行时（write once, run on any smart glasses） | 开源 AI 可穿戴平台 + DIY 眼镜（omiGlass） |
| UI | ✅ 现成配套 App WebView UI：连接、AI 对话/视觉、同传（27 语言包）、导航、视频通话、相册等页面 | ⚠️ 智控台（管理控制台，Vue），面向设备/模型配置，不是眼镜配套 App UI | ⚠️ 手机端 Mentra App + MiniApp 体系，UI 服务于眼镜应用分发 | ✅ 手机/桌面 App（记忆、转写、摘要），偏助手而非眼镜设备管理 |
| 后台 Admin | ✅ 设备管理后台：总览/用户/设备接真实 API，其余页为明确标注的演示占位；31 表 MySQL schema | ✅ 智控台 + OTA，管理 ESP32 设备、模型、声纹、知识库 | ⚠️ MiniApp Store 与开发者后台，管理应用分发而非自有设备资产 | ⚠️ Omi Cloud 托管服务与自部署后端，管理记忆数据而非设备台账 |
| API | ✅ PHP/MySQL REST API：用户/设备上报、HMAC 签名、登录限流；文档见 [faq](faq.md) 与 [hmac-signing](hmac-signing.md) | ✅ WebSocket、MQTT+UDP、小智通信协议、MCP 接入点 | ✅ 眼镜硬件访问 API（显示/麦克风/相机/扬声器）与跨设备兼容层 | ✅ 后端 API + 本地模型（Ollama）/云 API（Groq、OpenAI）接入 |
| 硬件 Hardware | 面向现成 AI 眼镜整机/公模方案，仓库不含硬件设计 | 配合 ESP32 硬件（xiaozhi-esp32 固件）使用 | 官方支持 Mentra Live、Even Realities G2 等成品眼镜 | XIAO ESP32-S3 Sense + 3D 打印镜框的 DIY 套件，实验性质 |
| 协议 Protocol | ⚠️ 蓝牙/热点核心协议**未开源**，原生层为桥接壳 + 17 个桩 | ✅ 小智通信协议公开，固件与后端均开源 | ✅ 各组件 Apache-2.0 开源 | ✅ 固件、App、后端、硬件设计 MIT 开源 |
| 能否编译 Buildable | ❌ 不能构建发布 APK（缺第三方库、完整 res、keystore），定位为参考实现 | ✅ 可自部署后端（Python/Java/Vue，Docker） | ✅ 可开发并发布眼镜 MiniApp，上架官方应用商店 | ✅ 可刷固件、跑 App；续航与稳定性需自测 |
| 适合谁 Best for | 有眼镜硬件/公模、要快速补齐 App UI + 设备云后台的团队；做智能眼镜二次开发 | 自有 ESP32 硬件、要独立搭建语音 AI 后端的开发者 | 给多款眼镜开发应用、做行业应用的开发者 | DIY 爱好者、记忆助手/第一人称记录场景 |
| 许可证 License | MIT | MIT | Apache-2.0 | MIT |
| 仓库 Repo | [xiaoyaozi910256/jersix-ai-glasses](https://github.com/xiaoyaozi910256/jersix-ai-glasses) | [xinnan-tech/xiaozhi-esp32-server](https://github.com/xinnan-tech/xiaozhi-esp32-server) | [Mentra-Community/MentraOS](https://github.com/Mentra-Community/MentraOS) | [BasedHardware/omi](https://github.com/BasedHardware/omi) |

## 各自强项（诚实版）/ Honest strengths

### xiaozhi-esp32-server（小智后端）

华南理工大学刘思源教授团队主导，为开源硬件 xiaozhi-esp32 提供后端：Python/Java/Vue 实现，支持 MQTT+UDP、WebSocket、MCP 接入点、声纹识别与知识库，全模块安装带智控台与 OTA。它是目前最接近「UI + 后台 + API」整套的语音设备方案，但面向 ESP32 语音设备，不是专为眼镜做的：镜片显示、拍照录像、手机 App 交互需要自己补。**自己做眼镜硬件（ESP32 类主控）、要语音对话大脑时，它是首选后端。**

### MentraOS

智能眼镜操作系统，各组件 Apache-2.0 开源：处理配对、连接、数据流、硬件访问与跨设备兼容，开发者写一次应用可跑在多款眼镜上（官方支持 Mentra Live、Even Realities G2），并可发布到 Mentra MiniApp Store。**给现成眼镜做行业应用（巡检、翻译、提词、远程协助）时，从 MentraOS 入手最快。**它不提供你自有品牌眼镜的配套 App UI 与设备资产管理后台。

### Omi / OpenGlass（omiGlass）

Omi 是开源 AI 可穿戴平台：项链/眼镜采集对话与画面，手机与桌面 App 实时转写、生成摘要与待办，移动/桌面 App、后端、固件与硬件设计全部 MIT 开源。OpenGlass 已并入 Omi 仓库为 omiGlass：XIAO ESP32-S3 Sense + 相机 + 3D 打印镜框的开发者套件，实验性质，续航与稳定性未验证。**想低成本 DIY 一副眼镜、做记忆助手类应用，选它。**

### JERSIX（杰燊，本仓库）

为现成 AI 眼镜补齐软件层：Android 配套 App 的 WebView 前端 UI（连接、AI 对话/视觉、同传 27 语言包、导航、视频通话、媒体中心）、设备管理后台（总览/用户/设备接真实 API，其余演示页明确标注）、PHP/MySQL 后端 API（用户/设备 HMAC 签名上报、登录限流）与 31 表数据库设计，另附[人工智能眼镜深度调研报告](ai-glasses-deep-research.md)。

边界同样写清楚：**蓝牙/热点核心协议未开源，原生层是桥接壳 + 17 个无功能桩，不能直接编译发布 APK**，补依赖也补不齐。它适合已有硬件协议、或用公模方案做二次开发、需要现成 UI 与设备云的团队复用改造；需要从零做固件、协议或眼镜应用运行时，请选上面三家或与之组合。

## 怎么选 / How to choose

| 你的情况 Your situation | 推荐 Recommendation |
|---|---|
| 自研 ESP32 眼镜/语音硬件，缺 AI 后端 | xiaozhi-esp32-server（+ xiaozhi-esp32 固件） |
| 给 Mentra Live / Even Realities G2 等成品眼镜写应用 | MentraOS |
| DIY 眼镜、记忆助手、第一人称记录 | Omi / omiGlass |
| 有现成眼镜整机/公模，缺配套 App UI、设备管理后台、云端 API | **JERSIX（本仓库）**，语音 AI 可再接小智后端 |
| 做品牌眼镜全栈：硬件 + App + 后台 + AI | 组合使用：JERSIX（UI/后台/API）+ 小智（语音 AI 后端）或自有模型服务，协议层自备 |

## 相关链接 / Links

- 本仓库 FAQ：[docs/faq.md](faq.md)
- 5 分钟快速开始：[docs/quickstart.md](quickstart.md)
- 人工智能眼镜深度调研：[docs/ai-glasses-deep-research.md](ai-glasses-deep-research.md)
- 产品站：https://lt.xinyuanhaowu.cn
- xiaozhi-esp32-server：https://github.com/xinnan-tech/xiaozhi-esp32-server
- MentraOS：https://github.com/Mentra-Community/MentraOS
- Omi / omiGlass：https://github.com/BasedHardware/omi

> 说明：对比基于各项目公开 README（2026-12-25 核对）。各项目迭代很快，功能与支持硬件以其仓库最新说明为准；本文不贬低任何项目，四者定位不同、可以组合。
