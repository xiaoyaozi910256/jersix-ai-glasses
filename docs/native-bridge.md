# Native 桥接清单

WebView 前端通过 `window.Native` 调用原生壳方法（多数实现见 `app/android/MainActivity.java`）。浏览器直接打开前端时这些方法不存在，相关功能降级/不可用。

> 审计核对：前端共调用 72 个 `Native.*`，`MainActivity.java` 有 73 个 `@JavascriptInterface`；下列 11 个前端调用的方法**壳未含**；`app.js` 中这些方法的全部调用点均已守卫（`Native && Native.xxx` 判断，缺失时静默降级），并由 `npm test` 的守卫检查（`scripts/check.js`）防回归：`account`、`cancelAnswer`、`cloudDeviceUuid`、`cloudGet`、`cloudSet`、`listenHands`、`listenHandsCloud`、`openWebSource`、`speakLive`、`voiceAction`、`voiceOptions`。清单中已逐个标注。

```
Native.account  # 壳未含，前端已守卫（缺失时静默降级）
Native.aiChat
Native.amapGet
Native.amapLocate
Native.amapStartTracking
Native.amapStopTracking
Native.amapWebConfig
Native.audioRoute
Native.battery
Native.btBond
Native.cancelAnswer  # 壳未含，前端已守卫（缺失时静默降级）
Native.classifyIntent
Native.cloudDeviceUuid  # 壳未含，前端已守卫（缺失时静默降级）
Native.cloudGet  # 壳未含，前端已守卫（缺失时静默降级）
Native.cloudSet  # 壳未含，前端已守卫（缺失时静默降级）
Native.cmd
Native.deleteMedia
Native.detectCountry
Native.disconnect
Native.editImage
Native.intentReady
Native.listenHands  # 壳未含，前端已守卫（缺失时静默降级）
Native.listenHandsCloud  # 壳未含，前端已守卫（缺失时静默降级）
Native.mediaDataUrl
Native.mediaDurationMs
Native.mediaList
Native.networkReady
Native.openMedia
Native.openPlayer
Native.openPreviewWaiting
Native.openWebSource  # 壳未含，前端已守卫（缺失时静默降级）
Native.perms
Native.playMediaInApp
Native.previewWaitingError
Native.previewWaitingStatus
Native.requestPerms
Native.retryAudioBluetooth
Native.scan
Native.setCallMode
Native.setCaptureKeys
Native.setImmersive
Native.setOrientation
Native.speak
Native.speakLive  # 壳未含，前端已守卫（缺失时静默降级）
Native.sportStatus
Native.startSport
Native.startVoice
Native.status
Native.stopSpeak
Native.stopSport
Native.stopVoice
Native.trimMedia
Native.ttsSelfTest
Native.version
Native.vibrate
Native.voiceAction  # 壳未含，前端已守卫（缺失时静默降级）
Native.voiceOptions  # 壳未含，前端已守卫（缺失时静默降级）
Native.webSearch
Native.wifiAlbum
Native.wifiClose
Native.wifiPreview
```

## 安全说明（innerHTML）

前端多处 `innerHTML` 用于模板渲染；凡插入用户/设备/API 返回字段处必须先转义（后台已用 `esc()`）。新增代码禁止把未转义的外部输入拼入 `innerHTML`，优先 `textContent`。
