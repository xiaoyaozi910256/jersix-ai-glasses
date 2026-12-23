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
    // App 访问密钥哈希（password_hash 推荐，旧 sha256 兼容）；可选 app_hmac_secret 启用 HMAC 签名
    'app_key_hash' => 'replace_with_password_hash_of_app_key',
    // 'app_hmac_secret' => 'optional_hmac_secret_for_signed_app_reports',
];
