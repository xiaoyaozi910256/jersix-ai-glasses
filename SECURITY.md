# Security Policy / 安全政策

## Reporting a vulnerability / 报告漏洞

Please **do not** open a public issue with exploit details, real keys, tokens, passwords, or personal data.
请**不要**在公开 Issue 里贴漏洞利用细节、真实密钥/令牌/密码或个人数据。

Use GitHub's private vulnerability reporting if available on this repo (Security tab → Report a vulnerability), or open a minimal issue saying "security report, please contact me" without details.
优先用仓库 Security 页的私密报告；或只开一个不含细节的 Issue 说明有安全报告。

## Scope notes / 范围说明

- This is a reference implementation: Bluetooth/hotspot protocol code is not included, Android classes are stubs, and demo admin pages use placeholder data.
- All credentials in this repo are placeholders. Deployers must generate their own keys/secrets, keep `api-config.php` outside the web root, enable HMAC (default), and rotate any leaked App Key/HMAC secret immediately.
- 本仓库凭据均为占位符；部署者须自生成密钥、配置放 Web 根目录外、保持 HMAC 开启，泄漏立即轮换。
