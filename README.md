# JERSIX AI 智能眼镜

开源 AI 智能眼镜配套项目：Android App 前端源码（原生层为 MainActivity 桥接壳 + 17 个同包类脱敏桩（stub，非协议/功能实现），见 app/android/DEPENDENCIES.md）+ 设备管理后台 + PHP/MySQL 后端 API + 数据库设计 + 产品文档。

![JERSIX AI 智能眼镜产品图](screenshots/product.png)

> 本仓库以展开的目录形式提供源码（非压缩包），可直接在 GitHub 上逐文件浏览。所有密钥、密码与个人标识已脱敏；APK 安装包、固件、第三方反编译源码与个人/隐私截图不纳入仓库。

## 功能

- **眼镜连接**：BLE 连接眼镜、电量显示、拍照 / 录像 / 录音、Wi-Fi 同步相册到 App 私有相册
- **AI 视觉**：拍照自动进入 AI 对话识别、AI 视觉识物 / OCR、媒体中心（打开、播放、编辑、选择、删除）
- **AI 对话**：语音唤醒、AI 对话、眼镜扬声器 TTS、实时语音 / 实时视频
- **同传与导航**：豆包同传、28 国家/地区 · 27 语言包翻译、高德全屏地图导航（路线绘制、转向 HUD、眼镜播报）
- **视频通话**：Agora 视频通话、全屏实景预览（RTSP）
- **设备管理后台**：总览/用户/设备接真实 API；固件/App/AI/消息/商城/商品/订单/分析/设置为演示数据并明确标注，未接 API
- **数据同步**：App 数据实时同步后台，一人一镜绑定

## 仓库结构

```
.
├── app/assets/        # Android 配套 App 前端源码（WebView 前端）
│   ├── index.html / app.js / pages.js / style.css
│   ├── task-machine.js / i18n.js / capture-controls.js / pages-data.js
│   ├── splash.js / connect.js / pair.js / scan.js / logo-icon.svg / logo-mark.svg / favicon.ico
├── app/android/       # MainActivity 桥接壳 + 17 个同包类桩（*.java，无操作/空返回）+ Manifest/build.gradle/settings.gradle/DEPENDENCIES.md/res/xml 网络配置（第三方 libs/jniLibs/完整 res/keystore 不含，桩非协议实现，仍不能构建发布 APK）
├── admin/
│   └── index.html     # 设备管理后台（单页）
├── api/
│   ├── index.php          # 后端 API（PHP + MySQL）
│   └── config.example.php # 配置模板（复制后填自己的值，切勿提交真实密钥）
├── docs/
│   ├── app-readme.md  # App 完整功能与版本文档
│   ├── database.md    # 数据库设计说明
│   └── schema.sql     # 数据库建表脚本（导入即可建库）
├── screenshots/
│   ├── product.png    # 产品图
│   └── README.md      # 截图说明
├── LICENSE            # MIT
└── README.md
```

## 快速开始

### 1. 数据库

创建 MySQL 数据库（utf8mb4），导入建表脚本：

```bash
mysql -u <user> -p <database> < docs/schema.sql
```

表结构与域划分见 [`docs/database.md`](docs/database.md)。

### 2. 后端 API

将 `api/` 部署到任意 PHP + MySQL 主机。复制配置模板并填入自己的数据库与密钥：

```bash
cp api/config.example.php server/api-config.php   # 放到 Web 根目录之外
```

`api/index.php` 默认从 `../server/api-config.php` 读取配置。健康检查：

```
GET /api/index.php?action=health
```

### 3. 管理后台

将 `admin/index.html` 部署到与 API 同域的静态目录，浏览器打开后用配置中设置的管理员密码登录。

### 4. App 前端

`app/assets/` 为 App 的 WebView 前端源码；`app/android/` 为桥接壳 + 17 个同包类脱敏桩：桩仅提供签名供结构/编译参考，方法无操作或返回空，蓝牙/热点协议未开源；加之第三方 libs/jniLibs/完整 res/keystore 不含，仍不能构建发布 APK。模型 API Key 由使用者在 App 内「我的 → AI 模型」自行填入，源码与安装包均不内置任何密钥。说明见 [`docs/app-readme.md`](docs/app-readme.md)。

## 截图

产品图见上方；截图目录说明见 [`screenshots/README.md`](screenshots/README.md)。为保护隐私，本仓库不包含真机个人截图、相册内容或账号界面截图。

## 安全与脱敏说明

- 仓库内不含任何真实 API Key、数据库密码、管理员密码、令牌或个人设备标识；配置一律通过 `api/config.example.php` 模板由部署者自填。
- 管理员密码/App Key 配置推荐 `password_hash()`（旧 SHA-256 兼容迁移）；登录失败限流为服务端文件计数（按 IP+账号，清 cookie 不能绕过）；App 上报 HMAC 默认强制（未配 secret 返回 503，迁移期才可显式关闭）。共享静态 App Key 泄漏即可伪造上报，必须配合 HMAC 并定期轮换：生成新 Key/Secret→更新服务器配置与新版 App→旧版停用后删除旧值，泄漏立即轮换（见 `api/config.example.php`）。
- `.gitignore` 已排除 `*.apk`、`*.aab`、签名文件、`.env` 与密钥类文件，请勿强制提交。
- APK 安装包、固件与第三方反编译源码因体积、版权与隐私原因不纳入仓库。

## License

[MIT](LICENSE)
