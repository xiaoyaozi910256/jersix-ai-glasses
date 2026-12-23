# Native 桥接清单

WebView 前端通过 `window.Native` 调用原生壳方法（实现见 `app/android/MainActivity.java`）。浏览器直接打开前端时这些方法不存在，相关功能降级/不可用。

```
Native.account
Native.aiChat
Native.amapGet
Native.amapLocate
Native.amapStartTracking
Native.amapStopTracking
Native.amapWebConfig
Native.audioRoute
Native.battery
Native.btBond
Native.cancelAnswer
Native.classifyIntent
Native.cloudDeviceUuid
Native.cloudGet
Native.cloudSet
Native.cmd
Native.deleteMedia
Native.detectCountry
Native.disconnect
Native.editImage
Native.intentReady
Native.listenHands
Native.listenHandsCloud
Native.mediaDataUrl
Native.mediaDurationMs
Native.mediaList
Native.networkReady
Native.openMedia
Native.openPlayer
Native.openPreviewWaiting
Native.openWebSource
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
Native.speakLive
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
Native.voiceAction
Native.voiceOptions
Native.webSearch
Native.wifiAlbum
Native.wifiClose
Native.wifiPreview
```

## 安全说明（innerHTML）

前端多处 `innerHTML` 用于模板渲染；凡插入用户/设备/API 返回字段处必须先转义（后台已用 `esc()`）。新增代码禁止把未转义的外部输入拼入 `innerHTML`，优先 `textContent`。
