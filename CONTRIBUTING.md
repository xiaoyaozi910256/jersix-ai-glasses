# Contributing / 参与贡献

Thanks for your interest in JERSIX AI Glasses! / 感谢你关注 JERSIX AI 智能眼镜！

> **Scope, honestly / 先说清范围**：This repo is a UI + admin dashboard + PHP/MySQL API **reference implementation**. The Bluetooth/hotspot core protocol is **not open source** (`app/android/` contains a bridge shell + 17 no-op stubs), and it **cannot build a release APK**. Contributions are welcome in the areas below — please don't open PRs claiming device functionality that the stubs can't deliver.
>
> 本仓库是 UI + 后台 + PHP/MySQL API **参考实现**，蓝牙/热点核心协议**未开源**，**不能构建发布 APK**。欢迎在下列方向贡献；请不要提交声称已实现设备功能的 PR。

## Good areas to contribute / 可贡献方向

- 🎨 **UI/UX**：`app/assets/` WebView 前端页面、样式、交互、无障碍
- 🛠 **Admin dashboard / 管理后台**：`admin/index.html` 把演示页逐步接真实 API
- 🔌 **API**：`api/index.php` 接口、安全、校验、文档
- 🌍 **i18n / 翻译**：27 语言包校对与补全（`app/assets/i18n.js`）
- 📚 **Docs / 文档**：README、部署指南、截图、示例
- 🧪 **Tests / 测试**：`scripts/check.js`、`scripts/smoke.js` 覆盖与 CI
- ♿ **Accessibility & performance / 无障碍与性能**

Start with issues labeled [`good first issue`](https://github.com/xiaoyaozi910256/jersix-ai-glasses/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22) or [`help wanted`](https://github.com/xiaoyaozi910256/jersix-ai-glasses/issues?q=is%3Aissue+is%3Aopen+label%3A%22help+wanted%22).
从带 `good first issue` / `help wanted` 标签的 issue 开始。

## Workflow / 流程

1. Fork, create a branch: `git checkout -b feat/your-change`
2. Make a focused change. **Never commit real keys, tokens, passwords, MACs or personal data** — use placeholders (`YOUR_...`). `scripts/check.js` scans for these in CI.
   只做聚焦改动；**切勿提交真实密钥/令牌/密码/MAC/个人数据**，一律用占位符，CI 会扫描拦截。
3. Run checks: `npm test` (JS syntax + resource/bridge/security checks + smoke test)
4. Open a PR describing what/why, screenshots for UI changes, and how you tested.
   提交 PR：说明改了什么/为什么，UI 改动附截图，并写测试方式。

## Questions & ideas / 提问与想法

Use [Discussions](https://github.com/xiaoyaozi910256/jersix-ai-glasses/discussions) for questions and ideas, [Issues](https://github.com/xiaoyaozi910256/jersix-ai-glasses/issues) for bugs and concrete tasks.
提问和想法去 Discussions，Bug 与具体任务开 Issue。

## Code of conduct / 行为准则

Be respectful — see [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md). 请友善尊重，见行为准则。
