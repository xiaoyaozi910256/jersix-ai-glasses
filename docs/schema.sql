-- JERSIX AI Glasses Platform Database
-- Site: lt.xinyuanhaowu.cn | MySQL 5.7+/8.0 utf8mb4
-- Domains: mobile users, AI models/agents, glasses devices, media/vision, commerce, ops
SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS=0;

CREATE TABLE IF NOT EXISTS users (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 uuid CHAR(36) NOT NULL UNIQUE,
 phone VARCHAR(32) NULL UNIQUE, email VARCHAR(190) NULL UNIQUE,
 username VARCHAR(64) NULL UNIQUE, password_hash VARCHAR(255) NULL,
 nickname VARCHAR(64) NULL, avatar_url VARCHAR(512) NULL,
 locale VARCHAR(16) NOT NULL DEFAULT 'zh-CN', country_code CHAR(2) NULL,
 status ENUM('active','disabled','deleted') NOT NULL DEFAULT 'active',
 phone_verified_at DATETIME NULL, email_verified_at DATETIME NULL,
 last_login_at DATETIME NULL, last_login_ip VARCHAR(45) NULL,
 created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
 updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
 INDEX idx_users_status_created(status,created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='手机端用户';

CREATE TABLE IF NOT EXISTS user_profiles (
 user_id BIGINT UNSIGNED PRIMARY KEY,
 gender ENUM('unknown','male','female','other') NOT NULL DEFAULT 'unknown',
 birth_date DATE NULL, timezone VARCHAR(64) NOT NULL DEFAULT 'Asia/Shanghai',
 preferred_voice VARCHAR(64) NULL, preferred_ai_model_id BIGINT UNSIGNED NULL,
 emergency_contact VARCHAR(128) NULL, health_notes TEXT NULL,
 marketing_opt_in TINYINT(1) NOT NULL DEFAULT 0,
 created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
 updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
 CONSTRAINT fk_profile_user FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户扩展资料';

CREATE TABLE IF NOT EXISTS user_sessions (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 user_id BIGINT UNSIGNED NOT NULL, token_hash CHAR(64) NOT NULL UNIQUE,
 platform ENUM('android','ios','harmony','web','glasses') NOT NULL,
 device_name VARCHAR(128) NULL, ip VARCHAR(45) NULL, user_agent VARCHAR(512) NULL,
 expires_at DATETIME NOT NULL, revoked_at DATETIME NULL,
 created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
 INDEX idx_sessions_user(user_id,expires_at),
 CONSTRAINT fk_session_user FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='登录会话';

CREATE TABLE IF NOT EXISTS verification_codes (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 target VARCHAR(190) NOT NULL, channel ENUM('sms','email') NOT NULL,
 purpose VARCHAR(32) NOT NULL, code_hash CHAR(64) NOT NULL,
 attempts INT NOT NULL DEFAULT 0, expires_at DATETIME NOT NULL, used_at DATETIME NULL,
 created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
 INDEX idx_vcode_target(target,purpose,expires_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='验证码';

CREATE TABLE IF NOT EXISTS phone_devices (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 user_id BIGINT UNSIGNED NOT NULL,
 platform ENUM('android','ios','harmony') NOT NULL,
 brand VARCHAR(64) NULL, model VARCHAR(128) NULL, os_version VARCHAR(64) NULL,
 app_version VARCHAR(32) NULL, device_uuid VARCHAR(128) NOT NULL,
 push_token VARCHAR(512) NULL, screen_width INT NULL, screen_height INT NULL,
 last_seen_at DATETIME NULL,
 created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
 updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
 UNIQUE KEY uk_phone_device(user_id,device_uuid), INDEX idx_phone_platform(platform,app_version),
 CONSTRAINT fk_phone_user FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='手机设备 华为小米OPPO苹果鸿蒙';

CREATE TABLE IF NOT EXISTS glasses_devices (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 serial_number VARCHAR(64) NOT NULL UNIQUE, mac_address VARCHAR(32) NULL UNIQUE,
 ble_name VARCHAR(64) NULL, model VARCHAR(64) NOT NULL DEFAULT 'AIMB-G2pro',
 hardware_version VARCHAR(64) NULL, firmware_version VARCHAR(64) NULL,
 color VARCHAR(32) NULL, battery_percent TINYINT UNSIGNED NULL,
 storage_total_mb INT NULL, storage_used_mb INT NULL,
 status ENUM('unbound','bound','offline','maintenance','lost') NOT NULL DEFAULT 'unbound',
 last_seen_at DATETIME NULL, manufactured_at DATE NULL,
 created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
 updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
 INDEX idx_glasses_status(status,last_seen_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='智能眼镜设备';

CREATE TABLE IF NOT EXISTS device_bindings (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 user_id BIGINT UNSIGNED NOT NULL, glasses_id BIGINT UNSIGNED NOT NULL,
 phone_device_id BIGINT UNSIGNED NULL, is_primary TINYINT(1) NOT NULL DEFAULT 1,
 bound_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, unbound_at DATETIME NULL,
 active_glasses_id BIGINT UNSIGNED GENERATED ALWAYS AS (IF(unbound_at IS NULL,glasses_id,NULL)) STORED,
 UNIQUE KEY uk_binding_active(active_glasses_id), INDEX idx_binding_user(user_id,bound_at),
 CONSTRAINT fk_bind_user FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
 CONSTRAINT fk_bind_glasses FOREIGN KEY(glasses_id) REFERENCES glasses_devices(id) ON DELETE CASCADE,
 CONSTRAINT fk_bind_phone FOREIGN KEY(phone_device_id) REFERENCES phone_devices(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户-眼镜绑定';

CREATE TABLE IF NOT EXISTS firmware_versions (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 model VARCHAR(64) NOT NULL, version VARCHAR(64) NOT NULL,
 file_url VARCHAR(512) NOT NULL, file_size BIGINT NULL, sha256 CHAR(64) NULL,
 changelog TEXT NULL, is_mandatory TINYINT(1) NOT NULL DEFAULT 0,
 status ENUM('draft','published','deprecated') NOT NULL DEFAULT 'draft',
 published_at DATETIME NULL, created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
 UNIQUE KEY uk_firmware(model,version)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='眼镜固件OTA';

CREATE TABLE IF NOT EXISTS app_versions (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 platform ENUM('android','ios','harmony','web') NOT NULL,
 version VARCHAR(32) NOT NULL, build_number INT NOT NULL DEFAULT 1,
 download_url VARCHAR(512) NOT NULL, file_size BIGINT NULL, sha256 CHAR(64) NULL,
 min_os_version VARCHAR(32) NULL, changelog TEXT NULL,
 force_update TINYINT(1) NOT NULL DEFAULT 0,
 status ENUM('draft','published','deprecated') NOT NULL DEFAULT 'published',
 published_at DATETIME NULL, created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
 UNIQUE KEY uk_app_version(platform,version,build_number),
 INDEX idx_app_latest(platform,status,published_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='App版本下载 安卓苹果鸿蒙';

CREATE TABLE IF NOT EXISTS ai_providers (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 code VARCHAR(64) NOT NULL UNIQUE, name VARCHAR(128) NOT NULL,
 base_url VARCHAR(512) NULL, status ENUM('active','disabled') NOT NULL DEFAULT 'active',
 priority INT NOT NULL DEFAULT 100, created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='AI服务商';

CREATE TABLE IF NOT EXISTS ai_models (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 provider_id BIGINT UNSIGNED NOT NULL, code VARCHAR(128) NOT NULL,
 name VARCHAR(128) NOT NULL,
 capability ENUM('chat','vision','asr','tts','translation','image','embedding','agent') NOT NULL,
 context_tokens INT NULL, input_price_per_1k DECIMAL(12,6) NULL, output_price_per_1k DECIMAL(12,6) NULL,
 is_default TINYINT(1) NOT NULL DEFAULT 0,
 status ENUM('active','disabled','deprecated') NOT NULL DEFAULT 'active',
 config_json JSON NULL, created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
 updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
 UNIQUE KEY uk_model(provider_id,code), INDEX idx_model_cap(capability,status,is_default),
 CONSTRAINT fk_model_provider FOREIGN KEY(provider_id) REFERENCES ai_providers(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='AI大模型目录';

CREATE TABLE IF NOT EXISTS ai_agents (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 code VARCHAR(64) NOT NULL UNIQUE, name VARCHAR(128) NOT NULL, description TEXT NULL,
 model_id BIGINT UNSIGNED NULL, system_prompt TEXT NULL, tools_json JSON NULL,
 status ENUM('active','disabled') NOT NULL DEFAULT 'active',
 created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
 CONSTRAINT fk_agent_model FOREIGN KEY(model_id) REFERENCES ai_models(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='AI Agent';

CREATE TABLE IF NOT EXISTS conversations (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 uuid CHAR(36) NOT NULL UNIQUE, user_id BIGINT UNSIGNED NOT NULL,
 glasses_id BIGINT UNSIGNED NULL, agent_id BIGINT UNSIGNED NULL, model_id BIGINT UNSIGNED NULL,
 title VARCHAR(255) NULL, source ENUM('glasses','phone','web') NOT NULL DEFAULT 'phone',
 status ENUM('active','archived','deleted') NOT NULL DEFAULT 'active',
 last_message_at DATETIME NULL, created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
 INDEX idx_conv_user(user_id,last_message_at),
 CONSTRAINT fk_conv_user FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
 CONSTRAINT fk_conv_glasses FOREIGN KEY(glasses_id) REFERENCES glasses_devices(id) ON DELETE SET NULL,
 CONSTRAINT fk_conv_agent FOREIGN KEY(agent_id) REFERENCES ai_agents(id) ON DELETE SET NULL,
 CONSTRAINT fk_conv_model FOREIGN KEY(model_id) REFERENCES ai_models(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='AI对话';

CREATE TABLE IF NOT EXISTS messages (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 conversation_id BIGINT UNSIGNED NOT NULL,
 role ENUM('system','user','assistant','tool') NOT NULL,
 content_type ENUM('text','image','audio','video','mixed') NOT NULL DEFAULT 'text',
 content TEXT NULL, media_asset_id BIGINT UNSIGNED NULL,
 input_tokens INT NULL, output_tokens INT NULL, latency_ms INT NULL,
 created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
 INDEX idx_msg_conv(conversation_id,created_at),
 CONSTRAINT fk_msg_conv FOREIGN KEY(conversation_id) REFERENCES conversations(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='对话消息';

CREATE TABLE IF NOT EXISTS media_assets (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 user_id BIGINT UNSIGNED NOT NULL, glasses_id BIGINT UNSIGNED NULL,
 media_type ENUM('photo','video','audio') NOT NULL,
 source ENUM('glasses','phone','web','ai') NOT NULL DEFAULT 'glasses',
 file_url VARCHAR(512) NOT NULL, thumbnail_url VARCHAR(512) NULL,
 file_size BIGINT NULL, width INT NULL, height INT NULL, duration_sec DECIMAL(10,2) NULL,
 sha256 CHAR(64) NULL, captured_at DATETIME NULL,
 sync_status ENUM('pending','synced','failed') NOT NULL DEFAULT 'synced',
 created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
 INDEX idx_media_user(user_id,media_type,created_at),
 CONSTRAINT fk_media_user FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
 CONSTRAINT fk_media_glasses FOREIGN KEY(glasses_id) REFERENCES glasses_devices(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='眼镜照片视频录音';

CREATE TABLE IF NOT EXISTS vision_results (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 media_asset_id BIGINT UNSIGNED NOT NULL, user_id BIGINT UNSIGNED NOT NULL,
 model_id BIGINT UNSIGNED NULL, prompt TEXT NULL, result_text TEXT NULL,
 labels_json JSON NULL, ocr_text TEXT NULL, confidence DECIMAL(5,4) NULL,
 latency_ms INT NULL, created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
 INDEX idx_vision_user(user_id,created_at),
 CONSTRAINT fk_vision_media FOREIGN KEY(media_asset_id) REFERENCES media_assets(id) ON DELETE CASCADE,
 CONSTRAINT fk_vision_user FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
 CONSTRAINT fk_vision_model FOREIGN KEY(model_id) REFERENCES ai_models(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='AI视觉识别 拍照自动识别';

CREATE TABLE IF NOT EXISTS translations (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 user_id BIGINT UNSIGNED NOT NULL, source_lang VARCHAR(16) NOT NULL, target_lang VARCHAR(16) NOT NULL,
 source_text TEXT NOT NULL, translated_text TEXT NULL,
 mode ENUM('text','image','voice','simultaneous') NOT NULL DEFAULT 'text',
 model_id BIGINT UNSIGNED NULL, created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
 INDEX idx_trans_user(user_id,created_at),
 CONSTRAINT fk_trans_user FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
 CONSTRAINT fk_trans_model FOREIGN KEY(model_id) REFERENCES ai_models(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='翻译同传 27语言';

CREATE TABLE IF NOT EXISTS ai_usage_logs (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 user_id BIGINT UNSIGNED NULL, model_id BIGINT UNSIGNED NULL,
 capability VARCHAR(32) NOT NULL, request_id VARCHAR(128) NULL,
 input_tokens INT NOT NULL DEFAULT 0, output_tokens INT NOT NULL DEFAULT 0,
 cost_amount DECIMAL(12,6) NOT NULL DEFAULT 0, currency CHAR(3) NOT NULL DEFAULT 'USD',
 latency_ms INT NULL, status ENUM('success','failed','timeout') NOT NULL DEFAULT 'success',
 error_message VARCHAR(512) NULL, created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
 INDEX idx_usage_user_time(user_id,created_at), INDEX idx_usage_model(model_id,created_at),
 CONSTRAINT fk_usage_user FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE SET NULL,
 CONSTRAINT fk_usage_model FOREIGN KEY(model_id) REFERENCES ai_models(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='AI用量计费';

CREATE TABLE IF NOT EXISTS products (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 sku VARCHAR(64) NOT NULL UNIQUE, name VARCHAR(255) NOT NULL, description TEXT NULL,
 image_url VARCHAR(512) NULL, price_amount DECIMAL(12,2) NOT NULL, currency CHAR(3) NOT NULL DEFAULT 'USD',
 stock INT NOT NULL DEFAULT 0, status ENUM('draft','active','sold_out','archived') NOT NULL DEFAULT 'draft',
 specs_json JSON NULL, created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
 updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='电商产品';

CREATE TABLE IF NOT EXISTS plans (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 code VARCHAR(64) NOT NULL UNIQUE, name VARCHAR(128) NOT NULL,
 price_amount DECIMAL(12,2) NOT NULL DEFAULT 0, currency CHAR(3) NOT NULL DEFAULT 'USD',
 billing_cycle ENUM('free','monthly','yearly','once') NOT NULL DEFAULT 'monthly',
 ai_quota_tokens BIGINT NOT NULL DEFAULT 0, features_json JSON NULL,
 status ENUM('active','disabled') NOT NULL DEFAULT 'active',
 created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='会员套餐';

CREATE TABLE IF NOT EXISTS subscriptions (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 user_id BIGINT UNSIGNED NOT NULL, plan_id BIGINT UNSIGNED NOT NULL,
 status ENUM('active','expired','cancelled','trial') NOT NULL DEFAULT 'trial',
 starts_at DATETIME NOT NULL, ends_at DATETIME NULL, auto_renew TINYINT(1) NOT NULL DEFAULT 0,
 created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
 INDEX idx_sub_user(user_id,status,ends_at),
 CONSTRAINT fk_sub_user FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
 CONSTRAINT fk_sub_plan FOREIGN KEY(plan_id) REFERENCES plans(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户订阅';

CREATE TABLE IF NOT EXISTS orders (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 order_no VARCHAR(64) NOT NULL UNIQUE, user_id BIGINT UNSIGNED NULL,
 total_amount DECIMAL(12,2) NOT NULL, currency CHAR(3) NOT NULL DEFAULT 'USD',
 status ENUM('pending','paid','shipped','completed','cancelled','refunded') NOT NULL DEFAULT 'pending',
 shipping_name VARCHAR(128) NULL, shipping_phone VARCHAR(32) NULL, shipping_address TEXT NULL,
 created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
 updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
 INDEX idx_order_user(user_id,created_at), INDEX idx_order_status(status,created_at),
 CONSTRAINT fk_order_user FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='订单';

CREATE TABLE IF NOT EXISTS order_items (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 order_id BIGINT UNSIGNED NOT NULL, product_id BIGINT UNSIGNED NULL,
 product_name VARCHAR(255) NOT NULL, quantity INT NOT NULL DEFAULT 1,
 unit_price DECIMAL(12,2) NOT NULL,
 CONSTRAINT fk_item_order FOREIGN KEY(order_id) REFERENCES orders(id) ON DELETE CASCADE,
 CONSTRAINT fk_item_product FOREIGN KEY(product_id) REFERENCES products(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='订单明细';

CREATE TABLE IF NOT EXISTS payments (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 order_id BIGINT UNSIGNED NULL, user_id BIGINT UNSIGNED NULL,
 provider ENUM('airwallex','stripe','wechat','alipay','apple_pay','google_pay','unionpay') NOT NULL,
 provider_txn_id VARCHAR(190) NULL, payment_link_url VARCHAR(512) NULL, qr_code_url VARCHAR(512) NULL,
 amount DECIMAL(12,2) NOT NULL, currency CHAR(3) NOT NULL DEFAULT 'USD',
 status ENUM('pending','succeeded','failed','refunded') NOT NULL DEFAULT 'pending',
 paid_at DATETIME NULL, created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
 INDEX idx_pay_status(provider,status,created_at),
 CONSTRAINT fk_pay_order FOREIGN KEY(order_id) REFERENCES orders(id) ON DELETE SET NULL,
 CONSTRAINT fk_pay_user FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='支付 扫码收款链接';

CREATE TABLE IF NOT EXISTS website_leads (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 email VARCHAR(190) NULL, phone VARCHAR(32) NULL, name VARCHAR(128) NULL,
 source VARCHAR(64) NOT NULL DEFAULT 'website', locale VARCHAR(16) NULL,
 interest VARCHAR(255) NULL, ip VARCHAR(45) NULL,
 status ENUM('new','contacted','converted','invalid') NOT NULL DEFAULT 'new',
 created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
 INDEX idx_lead_status(status,created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='官网预订线索';

CREATE TABLE IF NOT EXISTS download_logs (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 app_version_id BIGINT UNSIGNED NULL, platform VARCHAR(32) NOT NULL,
 ip VARCHAR(45) NULL, user_agent VARCHAR(512) NULL, country_code CHAR(2) NULL,
 created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
 INDEX idx_dl_platform(platform,created_at),
 CONSTRAINT fk_dl_version FOREIGN KEY(app_version_id) REFERENCES app_versions(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='下载统计';

CREATE TABLE IF NOT EXISTS notifications (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 user_id BIGINT UNSIGNED NOT NULL, title VARCHAR(255) NOT NULL, body TEXT NULL,
 channel ENUM('push','sms','email','in_app') NOT NULL DEFAULT 'in_app',
 is_read TINYINT(1) NOT NULL DEFAULT 0, sent_at DATETIME NULL,
 created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
 INDEX idx_noti_user(user_id,is_read,created_at),
 CONSTRAINT fk_noti_user FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='通知';

CREATE TABLE IF NOT EXISTS support_tickets (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 user_id BIGINT UNSIGNED NULL, subject VARCHAR(255) NOT NULL, content TEXT NOT NULL,
 status ENUM('open','pending','resolved','closed') NOT NULL DEFAULT 'open',
 priority ENUM('low','normal','high','urgent') NOT NULL DEFAULT 'normal',
 created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
 updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
 CONSTRAINT fk_ticket_user FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='客服工单';

CREATE TABLE IF NOT EXISTS api_keys (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 name VARCHAR(128) NOT NULL, key_hash CHAR(64) NOT NULL UNIQUE, key_prefix VARCHAR(16) NOT NULL,
 scopes_json JSON NULL, ip_whitelist TEXT NULL,
 status ENUM('active','revoked') NOT NULL DEFAULT 'active',
 last_used_at DATETIME NULL, expires_at DATETIME NULL,
 created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='API密钥哈希存储';

CREATE TABLE IF NOT EXISTS audit_logs (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 actor_type ENUM('user','admin','system','api') NOT NULL DEFAULT 'system',
 actor_id BIGINT UNSIGNED NULL, action VARCHAR(128) NOT NULL,
 target_type VARCHAR(64) NULL, target_id VARCHAR(64) NULL,
 detail_json JSON NULL, ip VARCHAR(45) NULL,
 created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
 INDEX idx_audit_action(action,created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='审计日志';

CREATE TABLE IF NOT EXISTS system_settings (
 setting_key VARCHAR(128) PRIMARY KEY, setting_value TEXT NULL,
 description VARCHAR(255) NULL,
 updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='系统设置';

-- Seed data (no secrets)
INSERT IGNORE INTO ai_providers(code,name,priority) VALUES
('deepseek','DeepSeek',10),('doubao','豆包',20),('agora','Agora',30),('amap','高德地图',40);
INSERT IGNORE INTO plans(code,name,price_amount,billing_cycle,ai_quota_tokens) VALUES
('free','Free',0,'free',100000),('pro_monthly','Pro Monthly',9.99,'monthly',5000000),('pro_yearly','Pro Yearly',99,'yearly',60000000);
INSERT IGNORE INTO products(sku,name,description,price_amount,currency,stock,status) VALUES
('AIMB-G2PRO','JERSIX AI Glasses AIMB-G2 Pro','AI智能眼镜：拍照识别、语音对话、翻译、通话、导航',199.00,'USD',0,'draft');
INSERT IGNORE INTO system_settings(setting_key,setting_value,description) VALUES
('site_name','JERSIX AI','官网名称'),('default_locale','zh-CN','默认语言'),('supported_locales','27','支持语言数');

SET FOREIGN_KEY_CHECKS=1;
