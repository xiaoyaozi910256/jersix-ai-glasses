<?php
// JERSIX Glasses API 配置模板
// 用法：复制为服务器上的 ../server/api-config.php（Web 根目录之外），填入自己的值。
// 切勿把填好的真实配置提交到仓库。
return [
    'db_host' => '127.0.0.1',
    'db_name' => 'your_database',
    'db_user' => 'your_db_user',
    'db_pass' => 'your_db_password',
    // 管理员密码的 SHA-256 哈希：php -r "echo hash('sha256','你的密码');"
    'admin_password_hash' => 'replace_with_sha256_of_admin_password',
    // App 访问密钥的 SHA-256 哈希（App 请求头 X-App-Key 与之比对）
    'app_key_hash' => 'replace_with_sha256_of_app_key',
];
