/* JERSIX AI v2.0 · 131 页数据驱动页面定义
 * 对齐 HeyCyan 信息架构，UI/UX 沿用 Obsidian + Aurora 设计系统。
 * 每个页面: {id, group, title, kicker, icon, kind, desc, action}
 *   kind: gallery | list | form | chat | player | status | settings | teleprompter | control | placeholder
 *   action: 可选，核心页绑定的真实能力标识
 */
(function (root) {
  'use strict';
  var G = {
    ai:        { name: 'AI 创作',   icon: 'sparkles', tone: 'violet' },
    meeting:   { name: '会议办公',  icon: 'users',    tone: 'sky' },
    translate: { name: '翻译同传',  icon: 'languages',tone: 'teal' },
    media:     { name: '影音娱乐',  icon: 'music',    tone: 'rose' },
    info:      { name: '资讯生活',  icon: 'newspaper',tone: 'sand' },
    capture:   { name: '拍摄影像',  icon: 'camera',   tone: 'lime' },
    device:    { name: '设备管理',  icon: 'settings', tone: 'dark' },
    tools:     { name: '效率工具',  icon: 'zap',      tone: 'sky' },
    account:   { name: '账户设置',  icon: 'user',     tone: 'muted' }
  };

  // 页面定义 —— 共 131 页
  var P = [
    // ===== AI 创作 (18) =====
    { id:'ai-home', group:'ai', title:'AI 创作中心', kicker:'AI STUDIO', icon:'sparkles', kind:'list', desc:'选择一种创作方式，让灵感立刻成形。', action:'ai-home' },
    { id:'ai-image', group:'ai', title:'AI 生图', kicker:'TEXT TO IMAGE', icon:'image', kind:'form', desc:'输入描述，生成第一视角创意图片。', action:'ai-image-gen' },
    { id:'ai-image-gallery', group:'ai', title:'作品画廊', kicker:'MY CREATIONS', icon:'grid', kind:'gallery', desc:'浏览你生成过的所有图片。', action:'ai-image-gallery' },
    { id:'ai-image-edit', group:'ai', title:'图片编辑', kicker:'AI ENHANCE', icon:'wand', kind:'form', desc:'超分、去模糊、风格迁移。', action:'ai-image-edit' },
    { id:'ai-image-detail', group:'ai', title:'作品详情', kicker:'DETAIL', icon:'eye', kind:'status', desc:'查看单张作品的生成参数与历史。' },
    { id:'ai-video', group:'ai', title:'AI 生视频', kicker:'TEXT TO VIDEO', icon:'video', kind:'form', desc:'把一段描述变成短视频。', action:'ai-video-gen' },
    { id:'ai-video-select', group:'ai', title:'视频模板', kicker:'TEMPLATES', icon:'film', kind:'gallery', desc:'挑选风格模板快速生成。', action:'ai-video-select' },
    { id:'ai-video-length', group:'ai', title:'视频时长', kicker:'DURATION', icon:'clock', kind:'form', desc:'设置生成视频的时长与比例。', action:'ai-video-length' },
    { id:'ai-collage', group:'ai', title:'智能拼图', kicker:'COLLAGE', icon:'layout', kind:'gallery', desc:'多图自动排版成一张海报。', action:'ai-collage' },
    { id:'ai-style-anime', group:'ai', title:'动漫风格', kicker:'STYLE · ANIME', icon:'palette', kind:'gallery', desc:'把照片转换为动漫画风。', action:'ai-style' },
    { id:'ai-style-disney', group:'ai', title:'童话风格', kicker:'STYLE · FAIRY', icon:'palette', kind:'gallery', desc:'童话与插画风格一键转换。', action:'ai-style' },
    { id:'ai-style-illustration', group:'ai', title:'插画风格', kicker:'STYLE · ILLUSTRATION', icon:'palette', kind:'gallery', desc:'线稿与手绘插画风格。', action:'ai-style' },
    { id:'ai-helper', group:'ai', title:'AI 助手', kicker:'COPILOT', icon:'bot', kind:'chat', desc:'随身 AI，回答你的任何问题。', action:'ai-chat' },
    { id:'ai-chat-history', group:'ai', title:'对话历史', kicker:'HISTORY', icon:'history', kind:'list', desc:'回看与 AI 的全部对话。', action:'ai-chat-history' },
    { id:'ai-model', group:'ai', title:'AI 模型', kicker:'MODEL', icon:'cpu', kind:'settings', desc:'切换与管理 AI 模型。', action:'ai-model' },
    { id:'ai-language', group:'ai', title:'AI 语言', kicker:'LANGUAGE', icon:'globe', kind:'settings', desc:'设置 AI 回复语言与口吻。', action:'ai-language' },
    { id:'ai-ability', group:'ai', title:'AI 能力', kicker:'CAPABILITIES', icon:'zap', kind:'list', desc:'查看当前可用的 AI 技能。', action:'ai-ability' },
    { id:'ai-guide', group:'ai', title:'AI 使用指南', kicker:'GUIDE', icon:'book', kind:'list', desc:'快速上手 AI 功能。' },

    // ===== 会议办公 (14) =====
    { id:'meeting-home', group:'meeting', title:'会议中心', kicker:'MEETING HUB', icon:'users', kind:'list', desc:'录音、转写、纪要一步到位。', action:'meeting-home' },
    { id:'meeting-record', group:'meeting', title:'会议录音', kicker:'RECORDING', icon:'mic', kind:'control', desc:'用眼镜内置麦克风开始录音。', action:'meeting-record' },
    { id:'meeting-live', group:'meeting', title:'实时转写', kicker:'LIVE TRANSCRIPT', icon:'waveform', kind:'status', desc:'边说边转成文字。', action:'meeting-live' },
    { id:'meeting-minute', group:'meeting', title:'智能纪要', kicker:'SMART MINUTES', icon:'file', kind:'form', desc:'自动生成摘要、决定与待办。', action:'meeting-minute' },
    { id:'meeting-detail', group:'meeting', title:'会议详情', kicker:'DETAIL', icon:'file', kind:'status', desc:'查看单次会议的完整记录。', action:'meeting-detail' },
    { id:'meeting-edit', group:'meeting', title:'编辑纪要', kicker:'EDIT', icon:'edit', kind:'form', desc:'手动修正纪要内容。', action:'meeting-edit' },
    { id:'meeting-mindmap', group:'meeting', title:'思维导图', kicker:'MIND MAP', icon:'network', kind:'status', desc:'把会议内容整理成思维导图。', action:'meeting-mindmap' },
    { id:'meeting-transcribe', group:'meeting', title:'文件转写', kicker:'TRANSCRIBE', icon:'file-audio', kind:'form', desc:'上传音频文件转成文字。', action:'meeting-transcribe' },
    { id:'meeting-translate', group:'meeting', title:'会议翻译', kicker:'MEETING TRANSLATE', icon:'languages', kind:'list', desc:'多语言会议内容互译。', action:'meeting-translate' },
    { id:'meeting-history', group:'meeting', title:'会议记录', kicker:'RECORDS', icon:'history', kind:'list', desc:'所有会议与纪要归档。', action:'meeting-history' },
    { id:'meeting-minutes-list', group:'meeting', title:'纪要列表', kicker:'MINUTES', icon:'list', kind:'list', desc:'按时间浏览全部纪要。', action:'meeting-minutes-list' },
    { id:'meeting-share', group:'meeting', title:'分享纪要', kicker:'SHARE', icon:'share', kind:'form', desc:'导出或分享会议纪要。', action:'meeting-share' },
    { id:'meeting-settings', group:'meeting', title:'会议设置', kicker:'SETTINGS', icon:'settings', kind:'settings', desc:'转写语言、拾音源等设置。', action:'meeting-settings' },
    { id:'meeting-help', group:'meeting', title:'会议帮助', kicker:'HELP', icon:'book', kind:'list', desc:'会议功能使用说明。' },

    // ===== 翻译同传 (14) =====
    { id:'trans-home', group:'translate', title:'翻译中心', kicker:'TRANSLATE HUB', icon:'languages', kind:'list', desc:'文字、语音、面对面、同传全覆盖。', action:'trans-home' },
    { id:'trans-text', group:'translate', title:'文字翻译', kicker:'TEXT', icon:'type', kind:'form', desc:'输入文字即时翻译。', action:'trans-text' },
    { id:'trans-voice', group:'translate', title:'语音翻译', kicker:'VOICE', icon:'mic', kind:'control', desc:'说出内容，实时翻译。', action:'trans-voice' },
    { id:'trans-face', group:'translate', title:'面对面翻译', kicker:'FACE TO FACE', icon:'users', kind:'chat', desc:'双人对话实时互译。', action:'trans-face' },
    { id:'trans-simul', group:'translate', title:'同声传译', kicker:'SIMULTANEOUS', icon:'radio', kind:'status', desc:'边听边译，字幕实时呈现。', action:'trans-simul' },
    { id:'trans-subtitle', group:'translate', title:'字幕翻译', kicker:'SUBTITLES', icon:'captions', kind:'status', desc:'为视频/语音生成双语字幕。', action:'trans-subtitle' },
    { id:'trans-camera', group:'translate', title:'拍照翻译', kicker:'CAMERA TRANSLATE', icon:'scan', kind:'control', desc:'拍下文字立即翻译。', action:'trans-camera' },
    { id:'trans-conversation', group:'translate', title:'对话翻译', kicker:'CONVERSATION', icon:'messages', kind:'chat', desc:'多轮对话翻译记录。', action:'trans-conversation' },
    { id:'trans-history', group:'translate', title:'翻译历史', kicker:'HISTORY', icon:'history', kind:'list', desc:'回看全部翻译记录。', action:'trans-history' },
    { id:'trans-history-detail', group:'translate', title:'翻译详情', kicker:'DETAIL', icon:'eye', kind:'status', desc:'查看单条翻译详情。' },
    { id:'trans-langs', group:'translate', title:'语言对', kicker:'LANGUAGES', icon:'globe', kind:'settings', desc:'设置源语言与目标语言。', action:'trans-langs' },
    { id:'trans-offline', group:'translate', title:'离线翻译包', kicker:'OFFLINE', icon:'download', kind:'list', desc:'下载离线语言包。', action:'trans-offline' },
    { id:'trans-mode', group:'translate', title:'翻译模式', kicker:'MODE', icon:'sliders', kind:'settings', desc:'选择翻译场景与模式。', action:'trans-mode' },
    { id:'trans-settings', group:'translate', title:'翻译设置', kicker:'SETTINGS', icon:'settings', kind:'settings', desc:'翻译相关偏好设置。' },

    // ===== 影音娱乐 (14) =====
    { id:'media-home', group:'media', title:'影音中心', kicker:'MEDIA HUB', icon:'music', kind:'list', desc:'音乐、播客、视频通话一站式。', action:'media-home' },
    { id:'media-music', group:'media', title:'音乐', kicker:'MUSIC', icon:'music', kind:'player', desc:'用眼镜播放你的音乐。', action:'media-music' },
    { id:'media-music-gen', group:'media', title:'音乐创作', kicker:'MUSIC CREATION', icon:'music', kind:'form', desc:'用多米 Suno 创作带人声或纯音乐的歌曲。', action:'music-gen' },
    { id:'media-add-music', group:'media', title:'添加音乐', kicker:'ADD MUSIC', icon:'plus', kind:'form', desc:'导入本地或在线音乐。', action:'media-add-music' },
    { id:'media-playlist', group:'media', title:'播放列表', kicker:'PLAYLIST', icon:'list', kind:'list', desc:'管理你的播放列表。', action:'media-playlist' },
    { id:'media-podcast', group:'media', title:'播客', kicker:'PODCAST', icon:'mic', kind:'list', desc:'订阅与收听播客。', action:'media-podcast' },
    { id:'media-video-call', group:'media', title:'实时视频通话', kicker:'VIDEO CALL', icon:'video', kind:'control', desc:'第一视角实时视频通话。', action:'video-call' },
    { id:'media-voice-call', group:'media', title:'实时语音通话', kicker:'VOICE CALL', icon:'phone', kind:'control', desc:'低延迟语音通话。', action:'voice-call' },
    { id:'media-call-setting', group:'media', title:'通话设置', kicker:'CALL SETTINGS', icon:'settings', kind:'settings', desc:'通话画质、麦克风等设置。', action:'call-settings' },
    { id:'media-call-history', group:'media', title:'通话记录', kicker:'CALL HISTORY', icon:'history', kind:'list', desc:'查看历史通话。', action:'call-history' },
    { id:'media-live', group:'media', title:'直播观看', kicker:'LIVE', icon:'radio', kind:'player', desc:'用眼镜观看直播。', action:'media-live' },
    { id:'media-radio', group:'media', title:'电台', kicker:'RADIO', icon:'broadcast', kind:'list', desc:'收听网络电台。', action:'media-radio' },
    { id:'media-equalizer', group:'media', title:'音效均衡', kicker:'EQUALIZER', icon:'sliders', kind:'settings', desc:'调节眼镜音频音效。', action:'media-eq' },
    { id:'media-lyrics', group:'media', title:'歌词显示', kicker:'LYRICS', icon:'type', kind:'status', desc:'在眼镜上显示同步歌词。', action:'media-lyrics' },
    { id:'media-share', group:'media', title:'音乐分享', kicker:'SHARE MUSIC', icon:'share', kind:'form', desc:'分享正在听的音乐。' },

    // ===== 资讯生活 (14) =====
    { id:'info-home', group:'info', title:'资讯中心', kicker:'INFO HUB', icon:'newspaper', kind:'list', desc:'新闻、股票、天气、提醒。', action:'info-home' },
    { id:'info-news', group:'info', title:'新闻', kicker:'NEWS', icon:'newspaper', kind:'list', desc:'今日要闻速览。', action:'info-news' },
    { id:'info-news-detail', group:'info', title:'新闻详情', kicker:'ARTICLE', icon:'file', kind:'status', desc:'阅读单篇新闻。', action:'info-news-detail' },
    { id:'info-news-setting', group:'info', title:'新闻设置', kicker:'NEWS SETTINGS', icon:'settings', kind:'settings', desc:'订阅感兴趣的频道。', action:'info-news-setting' },
    { id:'info-news-delete', group:'info', title:'新闻清理', kicker:'CLEAN', icon:'trash', kind:'list', desc:'清理已读新闻缓存。', action:'info-news-delete' },
    { id:'info-stock', group:'info', title:'股票行情', kicker:'STOCKS', icon:'trending-up', kind:'list', desc:'自选股实时行情。', action:'info-stock' },
    { id:'info-stock-detail', group:'info', title:'股票详情', kicker:'STOCK DETAIL', icon:'bar-chart', kind:'status', desc:'查看个股分时与K线。', action:'info-stock-detail' },
    { id:'info-weather', group:'info', title:'天气', kicker:'WEATHER', icon:'cloud', kind:'status', desc:'实时天气与预报播报。', action:'info-weather' },
    { id:'info-reminder', group:'info', title:'提醒事项', kicker:'REMINDERS', icon:'bell', kind:'list', desc:'用语音设置提醒。', action:'info-reminder' },
    { id:'info-alarm', group:'info', title:'闹钟', kicker:'ALARM', icon:'clock', kind:'form', desc:'眼镜震动闹钟。', action:'info-alarm' },
    { id:'info-calendar', group:'info', title:'日程', kicker:'CALENDAR', icon:'calendar', kind:'list', desc:'查看今日日程安排。', action:'info-calendar' },
    { id:'info-message', group:'info', title:'消息通知', kicker:'NOTIFICATIONS', icon:'bell', kind:'list', desc:'短信与来电提醒转播到眼镜。', action:'info-message' },
    { id:'info-search', group:'info', title:'联网搜索', kicker:'WEB SEARCH', icon:'search', kind:'form', desc:'搜索实时网页信息。', action:'info-search' },
    { id:'info-translate-news', group:'info', title:'双语资讯', kicker:'BILINGUAL', icon:'globe', kind:'list', desc:'阅读双语新闻资讯。', action:'info-translate-news' },

    // ===== 拍摄影像 (14) =====
    { id:'cap-home', group:'capture', title:'拍摄中心', kicker:'CAPTURE HUB', icon:'camera', kind:'list', desc:'拍照、录像、预览、相册。', action:'cap-home' },
    { id:'cap-photo', group:'capture', title:'拍照', kicker:'PHOTO', icon:'camera', kind:'control', desc:'第一视角拍照。', action:'photo' },
    { id:'cap-video', group:'capture', title:'录像', kicker:'VIDEO', icon:'video', kind:'control', desc:'第一视角录像。', action:'video' },
    { id:'cap-record', group:'capture', title:'录音', kicker:'RECORD', icon:'mic', kind:'control', desc:'眼镜内置麦克风录音。', action:'record' },
    { id:'cap-delay', group:'capture', title:'延迟录像', kicker:'DELAY RECORD', icon:'timer', kind:'form', desc:'设置延迟后自动开始录像。', action:'cap-delay' },
    { id:'cap-burst', group:'capture', title:'连拍', kicker:'BURST', icon:'layers', kind:'form', desc:'间隔连拍多张照片。', action:'cap-burst' },
    { id:'cap-countdown', group:'capture', title:'倒计时拍照', kicker:'COUNTDOWN', icon:'clock', kind:'form', desc:'倒计时后自动拍照。', action:'cap-countdown' },
    { id:'cap-preview', group:'capture', title:'实景预览', kicker:'LIVE PREVIEW', icon:'play', kind:'control', desc:'连接眼镜热点实时预览。', action:'preview' },
    { id:'cap-album', group:'capture', title:'相册', kicker:'ALBUM', icon:'grid', kind:'gallery', desc:'眼镜拍摄的全部照片与视频。', action:'album' },
    { id:'cap-album-detail', group:'capture', title:'媒体详情', kicker:'DETAIL', icon:'eye', kind:'status', desc:'查看与编辑单个媒体文件。', action:'album-detail' },
    { id:'cap-album-edit', group:'capture', title:'图片编辑', kicker:'EDIT', icon:'edit', kind:'form', desc:'旋转、裁剪、滤镜。', action:'album-edit' },
    { id:'cap-album-setting', group:'capture', title:'相册设置', kicker:'ALBUM SETTINGS', icon:'settings', kind:'settings', desc:'同步与存储设置。', action:'album-setting' },
    { id:'cap-eis', group:'capture', title:'防抖设置', kicker:'EIS', icon:'activity', kind:'settings', desc:'电子防抖强度调节。', action:'cap-eis' },
    { id:'cap-image-setting', group:'capture', title:'画质设置', kicker:'IMAGE', icon:'sliders', kind:'settings', desc:'分辨率、HDR、图像增强。', action:'cap-image-setting' },

    // ===== 设备管理 (14) =====
    { id:'dev-home', group:'device', title:'设备中心', kicker:'DEVICE HUB', icon:'settings', kind:'list', desc:'连接、设置、升级你的眼镜。', action:'dev-home' },
    { id:'dev-bind', group:'device', title:'设备绑定', kicker:'BIND', icon:'link', kind:'control', desc:'绑定新的眼镜设备。', action:'dev-bind' },
    { id:'dev-about', group:'device', title:'设备信息', kicker:'ABOUT', icon:'info', kind:'status', desc:'查看固件版本、电量、型号。', action:'dev-about' },
    { id:'dev-setting', group:'device', title:'眼镜设置', kicker:'GLASS SETTINGS', icon:'settings', kind:'settings', desc:'眼镜本体设置。', action:'dev-setting' },
    { id:'dev-gesture', group:'device', title:'手势设置', kicker:'GESTURE', icon:'hand', kind:'settings', desc:'配置触摸与手势动作。', action:'dev-gesture' },
    { id:'dev-screen', group:'device', title:'显示设置', kicker:'DISPLAY', icon:'monitor', kind:'settings', desc:'屏幕亮度、字体、菜单样式。', action:'dev-screen' },
    { id:'dev-screen-font', group:'device', title:'字体设置', kicker:'FONT', icon:'type', kind:'settings', desc:'眼镜显示字体大小。', action:'dev-screen-font' },
    { id:'dev-screen-menu', group:'device', title:'菜单样式', kicker:'MENU STYLE', icon:'grid', kind:'settings', desc:'自定义眼镜菜单样式。', action:'dev-screen-menu' },
    { id:'dev-volume', group:'device', title:'音量设置', kicker:'VOLUME', icon:'volume', kind:'settings', desc:'调节眼镜扬声器音量。', action:'dev-volume' },
    { id:'dev-ota', group:'device', title:'固件升级', kicker:'FIRMWARE OTA', icon:'download', kind:'control', desc:'检查并安装眼镜固件更新。', action:'dev-ota' },
    { id:'dev-waveguide', group:'device', title:'光波导升级', kicker:'WAVEGUIDE OTA', icon:'layers', kind:'control', desc:'升级光波导显示模块固件。', action:'dev-waveguide' },
    { id:'dev-network-test', group:'device', title:'网络测试', kicker:'NETWORK TEST', icon:'wifi', kind:'status', desc:'测试眼镜网络连接质量。', action:'dev-network-test' },
    { id:'dev-wifi', group:'device', title:'Wi-Fi 连接', kicker:'WIFI', icon:'wifi', kind:'form', desc:'配置眼镜 Wi-Fi。', action:'dev-wifi' },
    { id:'dev-restart', group:'device', title:'重启眼镜', kicker:'RESTART', icon:'refresh', kind:'control', desc:'远程重启眼镜设备。', action:'dev-restart' },

    // ===== 效率工具 (14) =====
    { id:'tool-home', group:'tools', title:'效率工具', kicker:'TOOLS HUB', icon:'zap', kind:'list', desc:'提词器、速记、导航、运动。', action:'tool-home' },
    { id:'tool-teleprompter', group:'tools', title:'提词器', kicker:'TELEPROMPTER', icon:'scroll', kind:'teleprompter', desc:'滚动提词，眼镜上阅读。', action:'teleprompter' },
    { id:'tool-teleEditor', group:'tools', title:'提词编辑', kicker:'SCRIPT EDITOR', icon:'edit', kind:'form', desc:'编辑提词稿件。', action:'teleprompter' },
    { id:'tool-shorthand', group:'tools', title:'速记', kicker:'SHORTHAND', icon:'pen', kind:'form', desc:'快速记录灵感。', action:'tool-shorthand' },
    { id:'tool-shorthand-list', group:'tools', title:'速记列表', kicker:'NOTES', icon:'list', kind:'list', desc:'全部速记条目。', action:'tool-shorthand-list' },
    { id:'tool-navigation', group:'tools', title:'导航', kicker:'NAVIGATION', icon:'compass', kind:'control', desc:'高德地图实时导航。', action:'navigation' },
    { id:'tool-sport', group:'tools', title:'运动记录', kicker:'SPORT', icon:'activity', kind:'status', desc:'计步与运动统计。', action:'sport' },
    { id:'tool-translate', group:'tools', title:'快捷翻译', kicker:'QUICK TRANSLATE', icon:'languages', kind:'form', desc:'快速翻译一句话。', action:'trans-text' },
    { id:'tool-calculator', group:'tools', title:'计算器', kicker:'CALCULATOR', icon:'hash', kind:'form', desc:'语音计算器。', action:'tool-calculator' },
    { id:'tool-timer', group:'tools', title:'计时器', kicker:'TIMER', icon:'timer', kind:'control', desc:'倒计时与秒表。', action:'tool-timer' },
    { id:'tool-flashlight', group:'tools', title:'屏幕手电', kicker:'FLASHLIGHT', icon:'sun', kind:'control', desc:'眼镜屏幕补光。', action:'tool-flashlight' },
    { id:'tool-qr', group:'tools', title:'扫码', kicker:'SCAN', icon:'scan', kind:'control', desc:'扫描二维码。', action:'tool-qr' },
    { id:'tool-voice-note', group:'tools', title:'语音备忘', kicker:'VOICE NOTE', icon:'mic', kind:'control', desc:'语音快速备忘。', action:'tool-voice-note' },
    { id:'tool-shortcut', group:'tools', title:'快捷指令', kicker:'SHORTCUTS', icon:'zap', kind:'list', desc:'自定义一键快捷操作。', action:'tool-shortcut' },

    // ===== 账户设置 (15) =====
    { id:'acc-home', group:'account', title:'我的', kicker:'PROFILE', icon:'user', kind:'list', desc:'账户、偏好、关于。', action:'acc-home' },
    { id:'acc-profile', group:'account', title:'个人资料', kicker:'PROFILE', icon:'user', kind:'form', desc:'编辑个人信息。', action:'acc-profile' },
    { id:'acc-login', group:'account', title:'登录', kicker:'LOGIN', icon:'log-in', kind:'form', desc:'登录JERSIX AI账户。', action:'acc-login' },
    { id:'acc-email', group:'account', title:'邮箱登录', kicker:'EMAIL LOGIN', icon:'mail', kind:'form', desc:'使用邮箱登录。', action:'acc-email' },
    { id:'acc-phone', group:'account', title:'修改手机', kicker:'PHONE', icon:'phone', kind:'form', desc:'更换绑定手机号。', action:'acc-phone' },
    { id:'acc-password', group:'account', title:'密码设置', kicker:'PASSWORD', icon:'lock', kind:'form', desc:'修改登录密码。', action:'acc-password' },
    { id:'acc-safety', group:'account', title:'账户安全', kicker:'SECURITY', icon:'shield', kind:'settings', desc:'安全设置与验证。', action:'acc-safety' },
    { id:'acc-forgot', group:'account', title:'忘记密码', kicker:'RECOVER', icon:'key', kind:'form', desc:'找回账户密码。', action:'acc-forgot' },
    { id:'acc-logoff', group:'account', title:'注销账户', kicker:'LOGOFF', icon:'log-out', kind:'form', desc:'注销JERSIX AI账户。', action:'acc-logoff' },
    { id:'acc-notification', group:'account', title:'通知设置', kicker:'NOTIFICATIONS', icon:'bell', kind:'settings', desc:'App 通知偏好。', action:'acc-notification' },
    { id:'acc-language', group:'account', title:'界面语言', kicker:'LANGUAGE', icon:'globe', kind:'settings', desc:'设置 App 显示语言。', action:'acc-language' },
    { id:'acc-font', group:'account', title:'字体大小', kicker:'FONT SIZE', icon:'type', kind:'settings', desc:'调整 App 字体大小。', action:'acc-font' },
    { id:'acc-about', group:'account', title:'关于', kicker:'ABOUT', icon:'info', kind:'status', desc:'版本信息与版权。', action:'acc-about' },
    { id:'acc-feedback', group:'account', title:'意见反馈', kicker:'FEEDBACK', icon:'message', kind:'form', desc:'提交使用反馈。', action:'acc-feedback' },
    { id:'acc-privacy', group:'account', title:'隐私设置', kicker:'PRIVACY', icon:'shield', kind:'settings', desc:'权限与隐私偏好。', action:'acc-privacy' },

    // ===== 补充至 131 (其他功能页) =====
    { id:'x-splash', group:'device', title:'启动引导', kicker:'WELCOME', icon:'sparkles', kind:'status', desc:'首次使用引导。' },
    { id:'x-user-guide', group:'device', title:'使用教程', kicker:'ONBOARDING', icon:'book', kind:'list', desc:'完整使用教程。' },
    { id:'x-gesture-guide', group:'device', title:'手势指南', kicker:'GESTURE GUIDE', icon:'hand', kind:'list', desc:'眼镜手势操作指南。' },
    { id:'x-earphone-guide', group:'device', title:'佩戴指南', kicker:'WEARING GUIDE', icon:'glasses', kind:'status', desc:'正确佩戴眼镜。' },
    { id:'x-faq', group:'device', title:'常见问题', kicker:'FAQ', icon:'help', kind:'list', desc:'常见问题解答。' },
    { id:'x-faq-bt', group:'device', title:'蓝牙问题', kicker:'BT FAQ', icon:'bluetooth', kind:'list', desc:'蓝牙连接疑难解答。' },
    { id:'x-reset', group:'device', title:'恢复出厂', kicker:'RESET', icon:'refresh', kind:'control', desc:'恢复眼镜出厂设置。', action:'dev-reset' },
    { id:'x-debug', group:'device', title:'调试模式', kicker:'DEBUG', icon:'code', kind:'status', desc:'开发者调试信息。' },
    { id:'x-eis-debug', group:'device', title:'防抖调试', kicker:'EIS DEBUG', icon:'activity', kind:'status', desc:'防抖参数调试。' },
    { id:'x-ota-progress', group:'device', title:'升级进度', kicker:'OTA PROGRESS', icon:'download', kind:'status', desc:'查看固件升级进度。' },
    { id:'x-version-download', group:'device', title:'版本下载', kicker:'DOWNLOAD', icon:'download', kind:'list', desc:'下载历史固件版本。' },
    { id:'x-inscription', group:'tools', title:'语音铭牌', kicker:'INSCRIPTION', icon:'mic', kind:'form', desc:'录制个性化语音铭牌。' },
    { id:'x-inscription-list', group:'tools', title:'铭牌列表', kicker:'INSCRIPTIONS', icon:'list', kind:'list', desc:'管理语音铭牌。' },
    { id:'x-inscription-detail', group:'tools', title:'铭牌详情', kicker:'DETAIL', icon:'eye', kind:'status', desc:'查看单个语音铭牌。' },
    { id:'x-smart-listen', group:'tools', title:'智能收听', kicker:'SMART LISTEN', icon:'headphones', kind:'player', desc:'智能摘要音频内容。' },
    { id:'x-smart-listen-detail', group:'tools', title:'收听详情', kicker:'DETAIL', icon:'eye', kind:'status', desc:'查看收听内容详情。' },
    { id:'x-file-trans', group:'tools', title:'文件转录', kicker:'TRANSCRIBE', icon:'file-audio', kind:'form', desc:'转录本地音频文件。' },
    { id:'x-cfg-select', group:'device', title:'配置选择', kicker:'CONFIG', icon:'sliders', kind:'settings', desc:'选择设备配置文件。' },
    { id:'x-sdk-config', group:'device', title:'SDK 配置', kicker:'SDK CONFIG', icon:'code', kind:'settings', desc:'SDK 参数设置。' },
    { id:'x-web', group:'info', title:'网页视图', kicker:'WEB', icon:'globe', kind:'status', desc:'内置网页浏览。' }
  ];

  var api = { groups: G, pages: P };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.ZhijiePages = api;
})(typeof window !== 'undefined' ? window : globalThis);
