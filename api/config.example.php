<?php
// JERSIX Glasses API 配置模板
// 用法：复制为服务器上的 ../server/api-config.php（Web 根目录之外），填入自己的值。
// 切勿把填好的真实配置提交到仓库。
return [
    'db_host' => '127.0.0.1',
    'db_name' => 'your_database',
    'db_user' => 'your_db_user',
    'db_pass' => 'your_db_password',
    // 管理员密码哈希（推荐 password_hash）：php -r "echo password_hash('你的密码',PASSWORD_DEFAULT);" 旧 sha256 仍兼容
    'admin_password_hash' => 'replace_with_password_hash_of_admin_password',
    // App 访问密钥哈希（password_hash 推荐，旧 sha256 兼容）。
    // 共享静态 Key 风险：任一 App 提取到即可伪造上报，必须配合下方 HMAC 并定期轮换：
    // 轮换=生成新 Key/Secret→更新本配置与新版 App→旧版停用后删除旧值；泄漏立即轮换。
    'app_key_hash' => 'replace_with_password_hash_of_app_key',
    // HMAC 默认强制：secret 必须填随机长串（与 App 的 JERSIX_HMAC_SECRET 一致），未填 API 返回 503。
    // 签名规范与测试向量见 docs/hmac-signing.md（X-Timestamp + '.' + 原始请求体）。
    // 仅迁移期可把 app_require_hmac 设 false，迁移完成务必改回 true。
    'app_require_hmac' => true,
    'app_hmac_secret' => 'replace_with_random_hmac_secret',
];
