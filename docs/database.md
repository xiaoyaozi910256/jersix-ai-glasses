# JERSIX AI 智能眼镜数据库设计
站点 lt.xinyuanhaowu.cn，MySQL utf8mb4，共30表。

## 域划分
- 用户：users/user_profiles/user_sessions/verification_codes
- 手机：phone_devices（android/ios/harmony，华为小米OPPO苹果）
- 眼镜：glasses_devices/device_bindings/firmware_versions
- App下载：app_versions/download_logs
- AI：ai_providers/ai_models/ai_agents/conversations/messages/ai_usage_logs
- 媒体视觉：media_assets/vision_results（拍照自动识别）/translations
- 商业：products/plans/subscriptions/orders/order_items/payments（Airwallex扫码链接）
- 运营：website_leads/notifications/support_tickets/api_keys/audit_logs/system_settings

## 原则
密码/API key只存哈希；外键级联；金额DECIMAL；时间DATETIME；JSON扩展字段；索引覆盖用户时间线、状态、平台版本。
连接配置放服务器 .env（600 www），不进代码仓库，公网不可访问。
