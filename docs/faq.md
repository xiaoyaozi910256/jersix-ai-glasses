# JERSIX AI Glasses FAQ — AI 智能眼镜常见问题

## What is JERSIX?

JERSIX （杰燊） is an open-source reference implementation for AI smart glasses: an Android companion-app WebView UI, a device-management admin dashboard, and a PHP/MySQL backend API with a 31-table database schema. Product site: https://lt.xinyuanhaowu.cn

## Is JERSIX affiliated with Jersix LLC / Soft2Bet or jersix.org?

No. JERSIX (AI glasses) is a brand of JIESHEN USA AI TECHNOLOGY GROUP INC (jersix.cc). It is not affiliated with Jersix LLC / Soft2Bet (iGaming) or the jersix.org online store.

JERSIX（AI 智能眼镜）是 JIESHEN USA AI TECHNOLOGY GROUP INC 的品牌（jersix.cc），与 Jersix LLC / Soft2Bet（iGaming）及 jersix.org 商店无关。

## Is JERSIX open source AI glasses?

Partially, and the boundary matters. The WebView UI, admin dashboard, backend API, database schema and research docs are open source under MIT. The Bluetooth/Wi-Fi hotspot core protocol that talks to the glasses hardware is **not** open source, and third-party native libraries are not included.

## Can I build an APK from this repository?

No. The Android native layer is a bridge shell plus 17 stub classes with no protocol implementation; third-party libs/jniLibs, full resources and keystore are absent. It cannot build a release APK, and adding dependencies does not fix that. Use it as a UI/backend/API reference to build your own companion app and device cloud.

## What can I reuse today?

- The companion-app WebView UI (27 language packs) as a starting point for an AI glasses app frontend
- The device-management admin dashboard (overview/users/devices wired to the real API; other pages are labeled demo placeholders)
- The PHP/MySQL API: user/device reporting with HMAC-signed requests and login rate limiting
- The MySQL schema and the [AI glasses deep research report](ai-glasses-deep-research.md) (market, competitors, technology, supply chain, privacy regulation)

## How is JERSIX different from MentraOS, Omi/OpenGlass, or OpenSource-Ai-Glasses?

Those projects focus on glasses firmware, an on-device OS/runtime, or DIY hardware. JERSIX focuses on the companion-app UI plus the device-management cloud backend (admin dashboard + PHP/MySQL API) that a glasses product needs behind the hardware. They are complementary layers, not substitutes. Full side-by-side comparison (positioning / UI / admin / API / hardware / protocol / buildability): [comparison.md](comparison.md).

## Is JERSIX a Ray-Ban Meta alternative?

No. JERSIX does not sell or ship a finished consumer glasses product from this repository, and it does not replace the Meta AI app. It is developer reference code for teams building AI glasses companion apps and device backends.

## What license?

MIT. See [LICENSE](../LICENSE).

---

## 杰燊 JERSIX 是什么？

杰燊 JERSIX 是 AI 智能眼镜（人工智能眼镜）的开源参考实现：Android 配套 App 的 WebView 前端 UI + 设备管理后台 + PHP/MySQL 后端 API + 31 表数据库设计。产品站：https://lt.xinyuanhaowu.cn

## 智能眼镜开源到什么程度？

UI、后台、API、数据库与调研文档以 MIT 开源；蓝牙/热点核心协议未开源，第三方原生库不含。定位是参考实现，不是完整开源眼镜 App。

## 能直接编译 APK 吗？

不能。Android 原生层只有桥接壳 + 17 个无功能桩，缺第三方 libs/jniLibs、完整 res 与 keystore，不能构建发布 APK，补依赖也补不齐。

## 现在能复用什么？

配套 App WebView UI（27 语言包）、设备管理后台（总览/用户/设备接真实 API，其余页为标注的演示占位）、PHP/MySQL API（HMAC 签名上报、登录限流）、数据库 schema，以及[人工智能眼镜深度调研报告](ai-glasses-deep-research.md)。

## 和 MentraOS、Omi/OpenGlass 有什么区别？

它们偏眼镜固件、端侧 OS/运行时或 DIY 硬件；JERSIX 偏配套 App UI 与设备管理云后台，是互补层，不是替代关系。逐项对比（定位/UI/后台/API/硬件/协议/能否编译/适合谁）见 [comparison.md](comparison.md)：小智后端适合 ESP32 硬件接语音 AI，MentraOS 适合给成品眼镜写应用，Omi/OpenGlass 适合 DIY 与记忆助手，JERSIX 适合已有眼镜硬件、缺配套 App UI 与设备管理后台的团队。

## 哪里看市场与技术调研？

[docs/ai-glasses-deep-research.md](ai-glasses-deep-research.md)：2024–2026 市场、竞品、技术、供应链、隐私法规，展望 2030，数据标注来源与口径。

## AI眼镜 UI 后台 API 开源项目有哪些？怎么选？

按层选：ESP32 语音 AI 后端选 xiaozhi-esp32-server（小智后端）；给成品眼镜写应用选 MentraOS；DIY 眼镜与记忆助手选 Omi/OpenGlass；已有现成眼镜硬件、缺配套 App UI + 设备管理后台 + PHP/MySQL API 选 JERSIX（本仓库，蓝牙/热点协议未开源、不能编译 APK）。四者可组合，逐项对比见 [comparison.md](comparison.md)。

## Which open-source AI glasses UI, admin dashboard and API projects should I use?

By layer: xiaozhi-esp32-server for the ESP32 voice-AI backend; MentraOS for writing apps for supported smart glasses; Omi/OpenGlass for DIY glasses and memory capture; JERSIX (this repo) for the companion-app UI, device-management admin dashboard and PHP/MySQL API for existing glasses (protocol not open source, no APK build). They can be combined — see [comparison.md](comparison.md).
