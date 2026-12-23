# App 上报 HMAC 签名规范

`app_report` / `app_heartbeat` 的客户端与服务端契约。服务端默认强制
（`app_require_hmac` 缺省 `true`），客户端 `app/assets/app.js` 已按本规范签名；
任一端不按此实现都会得到 `503 hmac_not_configured` 或 `401 bad_signature`。

## 请求头

| 头 | 值 |
|---|---|
| `Content-Type` | `application/json` |
| `X-App-Key` | 部署时注入的 App Key（服务端配置存其 `password_hash`） |
| `X-Timestamp` | Unix 秒级时间戳（十进制字符串），与服务器时间差须 ≤ 300 秒 |
| `X-Signature` | 见下，小写 hex，共 64 字符 |

## 签名字符串与算法

```
signed   = X-Timestamp + "." + rawBody
X-Signature = hex_lower( HMAC-SHA256( app_hmac_secret, signed ) )
```

- `rawBody` 是实际发出的请求体**原始字节**（UTF-8 JSON），不是重新序列化后的对象；
  客户端先 `JSON.stringify(payload)` 得到 `body`，对 `ts + '.' + body` 签名，
  再把同一 `body` 作为请求体发出。服务端对 `php://input` 原文验签
  （`hash_hmac('sha256', $ts.'.'.$raw, $secret)`，`hash_equals` 比较）。
- 客户端实现为纯 JS SHA-256/HMAC（`app.js` 中 `jersixHmacSha256Hex`），
  不依赖 WebCrypto（WebView `file://` 下 `crypto.subtle` 常不可用）。
- `npm test` 的契约检查会抽取该实现与 Node `crypto.createHmac` 对照多组向量
  （含中文请求体、超长密钥），并核对两端签名头/验签代码存在。

## 测试向量（演示值，非真实密钥）

```
secret    = test-secret
timestamp = 1700000000
rawBody   = {"device_uuid":"demo","nickname":"眼镜"}
signed    = 1700000000.{"device_uuid":"demo","nickname":"眼镜"}
signature = 7293209511e483ff30e9d9ecca3e495598ed48085ea76d0538326531ac7dee67
```

## 部署配置（两端必须一致）

1. 生成随机长串 secret 与 App Key（例如 `openssl rand -hex 32` 各一份）。
2. 服务端 `server/api-config.php`（Web 根外）：`app_hmac_secret` 填 secret 原文，
   `app_key_hash` 填 App Key 的 `password_hash()`，`app_require_hmac => true`。
   secret 仍为 `replace_…` 占位时 API 返回 `503 hmac_not_configured`。
3. 客户端部署/打包时把 `app.js` 的 `JERSIX_APP_KEY`、`JERSIX_HMAC_SECRET`
   占位（`YOUR_KEY_HERE` / `YOUR_HMAC_SECRET_HERE`）替换为同一对值；
   任一占位未替换，客户端直接跳过上报并在控制台/诊断日志提示配置，
   不会发出注定失败的请求。真实值切勿提交回仓库。
4. 迁移期临时关闭：服务端显式 `'app_require_hmac' => false` 即跳过验签
   （即使已填 secret）；迁移完成务必改回 `true`。

## 安全边界（勿夸大）

secret 内置于 App 即可被提取，HMAC 只能抬高伪造门槛（攻击者需同时拿到
App Key 与 secret 并构造新鲜时间戳），不是用户身份认证。泄漏时立即轮换：
生成新 Key/Secret → 更新服务器配置与新版 App → 旧版停用后删除旧值。
