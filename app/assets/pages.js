/* JERSIX AI v2.0 · 数据驱动页面渲染器
 * 依据 pages-data.js 动态生成 131+ 页面，UI/UX 沿用 Obsidian+Aurora 设计系统。
 * 挂载 window.ZhijiePagesUI，暴露 init()、go(id)、列表。
 */
(function (root) {
  'use strict';
  var DATA = root.ZhijiePages;
  if (!DATA) { console.error('ZhijiePages 数据未加载'); return; }
  var ICONS = root.Icons || null; // 可选：复用 app.js 的图标集

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c];
    });
  }
  function icon(name) {
    // 用内联 SVG 简笔图标；统一风格
    var paths = {
      sparkles:'M12 3l1.8 4.2L18 9l-4.2 1.8L12 15l-1.8-4.2L6 9l4.2-1.8L12 3zM19 14l.9 2.1L22 17l-2.1.9L19 20l-.9-2.1L16 17l2.1-.9L19 14z',
      image:'M4 5h16v14H4zM4 15l4-4 4 4 3-3 5 5',
      grid:'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
      wand:'M4 20l12-12M14 4l2 2M18 8l2 2M6 4l1 3 3 1-3 1-1 3-1-3-3-1 3-1 1-3z',
      eye:'M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6zM12 9a3 3 0 100 6 3 3 0 000-6z',
      video:'M4 6h12v12H4zM16 10l4-2v8l-4-2z',
      film:'M4 4h16v16H4zM8 4v16M16 4v16M4 9h16M4 15h16',
      clock:'M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v5l3 2',
      layout:'M3 3h18v18H3zM3 9h18M9 9v12',
      palette:'M12 3a9 9 0 100 18c1.5 0 2-1 2-2s-.5-2-2-2h-1a2 2 0 010-4h5a5 5 0 005-5 5 5 0 00-9-3z',
      bot:'M8 9h8v8H8zM12 5v4M6 13H4M20 13h-2M9 20l1-3M15 20l-1-3',
      history:'M3 12a9 9 0 1015-6.7M3 4v5h5M12 7v5l3 2',
      cpu:'M6 6h12v12H6zM9 9h6v6H9zM9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4',
      globe:'M12 3a9 9 0 100 18 9 9 0 000-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18',
      book:'M4 4h7a3 3 0 013 3v13a3 3 0 00-3-3H4zM20 4h-7a3 3 0 00-3 3v13a3 3 0 013-3h7z',
      users:'M8 11a4 4 0 100-8 4 4 0 000 8zM2 21v-2a6 6 0 0112 0v2M16 3a4 4 0 010 8M18 21v-2a6 6 0 00-3-5',
      mic:'M12 3a3 3 0 013 3v6a3 3 0 01-6 0V6a3 3 0 013-3zM5 11a7 7 0 0014 0M12 18v3',
      waveform:'M3 12h2l2-6 3 12 3-9 3 6 2-3h3',
      file:'M6 2h8l4 4v16H6zM14 2v4h4M9 12h6M9 16h6',
      edit:'M4 20h4l11-11-4-4L4 16v4zM14 6l4 4',
      network:'M12 3L3 8v8l9 5 9-5V8zM3 8l9 5 9-5M12 13v8',
      'file-audio':'M6 2h8l4 4v16H6zM14 2v4h4M9 14a2 2 0 104 0V9l3-1v5',
      share:'M12 16V3M8 7l4-4 4 4M5 13v6a2 2 0 002 2h10a2 2 0 002-2v-6',
      settings:'M12 8a4 4 0 100 8 4 4 0 000-8zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2',
      languages:'M4 5h9M8 3v2c0 4-2 7-5 8M6 9c1 3 3 5 6 6M13 20l4-9 4 9M14 17h6',
      radio:'M12 12a2 2 0 100 4 2 2 0 000-4zM8 8a6 6 0 000 12M16 8a6 6 0 010 12M5 5a10 10 0 000 18M19 5a10 10 0 010 18',
      scan:'M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M4 12h16',
      messages:'M4 4h12v8H8l-4 4zM20 8v8h-8l-4 4',
      type:'M4 6h16M12 6v14M9 20h6',
      captions:'M3 5h18v14H3zM7 10h5M7 14h9',
      download:'M12 3v12M8 11l4 4 4-4M4 19h16',
      sliders:'M4 6h16M4 12h16M4 18h16M9 4v4M15 10v4M7 16v4',
      music:'M9 18V5l10-2v13M9 18a3 3 0 11-6 0 3 3 0 016 0zM19 16a3 3 0 11-6 0 3 3 0 016 0z',
      plus:'M12 5v14M5 12h14',
      list:'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01',
      phone:'M6 3h4l2 5-2 2a12 12 0 006 6l2-2 5 2v4a2 2 0 01-2 2A16 16 0 014 5a2 2 0 012-2z',
      'video-call':'M4 6h11v12H4zM15 10l5-3v10l-5-3z',
      play:'M7 4l12 8-12 8z',
      trending:'M3 17l6-6 4 4 8-8M15 7h6v6',
      'bar-chart':'M4 20V10M10 20V4M16 20v-7M22 20H2',
      cloud:'M7 18a4 4 0 010-8 5 5 0 019.6 1A3.5 3.5 0 0117 18z',
      bell:'M12 3a6 6 0 016 6v5l2 3H4l2-3V9a6 6 0 016-6zM10 21h4',
      calendar:'M4 6h16v15H4zM4 10h16M9 3v4M15 3v4',
      search:'M11 4a7 7 0 100 14 7 7 0 000-14zM20 20l-4-4',
      globe2:'M12 3a9 9 0 100 18 9 9 0 000-18zM3 12h18',
      layers:'M12 3l9 5-9 5-9-5zM3 13l9 5 9-5',
      timer:'M12 4a8 8 0 100 16 8 8 0 000-16zM12 8v4l3 2M9 2h6',
      activity:'M3 12h4l3-8 4 16 3-8h4',
      link:'M10 13a5 5 0 007 0l2-2a5 5 0 00-7-7l-1 1M14 11a5 5 0 00-7 0l-2 2a5 5 0 007 7l1-1',
      info:'M12 3a9 9 0 100 18 9 9 0 000-18zM12 11v5M12 8h.01',
      hand:'M8 13V6a1.5 1.5 0 013 0v5M11 11V5a1.5 1.5 0 013 0v6M14 11V7a1.5 1.5 0 013 0v8a6 6 0 01-6 6h-1a6 6 0 01-6-6v-3a1.5 1.5 0 013 0',
      monitor:'M3 4h18v13H3zM8 21h8M12 17v4',
      refresh:'M20 6v5h-5M4 18v-5h5M6 9a7 7 0 0112-3l2 2M18 15a7 7 0 01-12 3l-2-2',
      wifi:'M2 8a16 16 0 0120 0M5 12a11 11 0 0114 0M8 16a6 6 0 018 0M12 20h.01',
      scroll:'M6 3h12v15a3 3 0 01-6 0V6a3 3 0 00-6 0z',
      pen:'M4 20l4-1 11-11-3-3L5 16zM14 6l3 3',
      compass:'M12 3a9 9 0 100 18 9 9 0 000-18zM15 9l-2 4-4 2 2-4z',
      user:'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21v-2a8 8 0 0116 0v2',
      'log-in':'M10 17l5-5-5-5M15 12H3M21 3v18',
      mail:'M3 5h18v14H3zM3 7l9 6 9-6',
      lock:'M6 10h12v11H6zM9 10V7a3 3 0 016 0v3',
      shield:'M12 3l8 3v6c0 5-3 8-8 9-5-1-8-4-8-9V6z',
      key:'M14 7a4 4 0 10-4 4l-7 7v3h3l7-7a4 4 0 004-7z',
      'log-out':'M14 17l5-5-5-5M15 12H3M21 3v18',
      message:'M4 4h16v12H8l-4 4z',
      glasses:'M4 8h6a2 2 0 014 0h6v2a3 3 0 01-6 0 3 3 0 01-6 0 3 3 0 01-4 0z',
      bluetooth:'M7 7l10 10-5 4V3l5 4L7 17',
      code:'M8 6l-5 6 5 6M16 6l5 6-5 6',
      headphones:'M4 14v-2a8 8 0 0116 0v2M4 14h3v6H5a1 1 0 01-1-1zM20 14h-3v6h2a1 1 0 001-1z',
      help:'M12 3a9 9 0 100 18 9 9 0 000-18zM9.5 9a2.5 2.5 0 115 0c0 2-2.5 2-2.5 4M12 17h.01',
      hash:'M5 9h14M5 15h14M10 3L8 21M16 3l-2 18',
      sun:'M12 5a7 7 0 100 14 7 7 0 000-14zM12 1v2M12 21v2M4 4l2 2M18 18l2 2M1 12h2M21 12h2M4 20l2-2M18 6l2-2',
      spark:'M12 2l2 8 8 2-8 2-2 8-2-8-8-2 8-2z',
      'chevron-right':'m9 5 7 7-7 7'
    };
    var d = paths[name] || paths.spark;
    return '<svg class="ic" viewBox="0 0 24 24"><path d="'+d+'"/></svg>';
  }

  function renderPage(p) {
    var tone = (DATA.groups[p.group] && DATA.groups[p.group].tone) || 'teal';
    var gname = (DATA.groups[p.group] && DATA.groups[p.group].name) || '功能';
    var body = '';
    if (p.kind === 'gallery') {
      body = '<div class="pg-grid">' + [1,2,3,4,5,6].map(function(i){
        return '<div class="pg-tile tone-'+tone+'"><div class="pg-tile-ic">'+icon(p.icon)+'</div><span>示例 '+i+'</span></div>';
      }).join('') + '</div>';
    } else if (p.kind === 'form' && p.id === 'trans-text') {
      // v2.19.6：文字翻译真实功能（DeepSeek）
      body = '<div class="pg-form">' +
        '<div class="capture-options"><label>源语言 <select id="trSrc"><option value="auto" selected>自动检测</option><option value="zh">中文</option><option value="en">English</option><option value="ja">日本語</option><option value="ko">한국어</option><option value="fr">Français</option><option value="de">Deutsch</option><option value="es">Español</option></select></label>' +
        '<label>目标 <select id="trDst"><option value="en" selected>English</option><option value="zh">中文</option><option value="ja">日本語</option><option value="ko">한국어</option><option value="fr">Français</option><option value="de">Deutsch</option><option value="es">Español</option></select></label></div>' +
        '<label style="margin-top:10px">要翻译的文字</label>' +
        '<textarea class="pg-input" id="trInput" rows="4" placeholder="输入要翻译的文字…"></textarea>' +
        '<button class="pg-primary" data-action="trans-text-go" style="margin-top:8px">翻译</button>' +
        '<div id="trResult" class="pg-transcript" style="display:none;margin-top:12px"></div>' +
        '<p style="font-size:.7rem;color:var(--muted);margin:10px 0 0">由云端对话和识图服务提供</p>' +
      '</div>';
    } else if (p.kind === 'form' && p.id === 'meeting-transcribe') {
      // v2.19.5：文件转写真实功能——选本地音频→DeepSeek 云端 ASR→转写文本→可选 AI 整理纪要
      body = '<div class="pg-form">' +
        '<p style="font-size:.78rem;color:var(--muted);margin:0 0 10px;line-height:1.6">从本机选择一段音频（wav / mp3 / m4a，≤8MB），用 DeepSeek 云端语音识别转成文字。音频会上传到 DeepSeek；也可在转写后让 AI 整理成会议纪要。</p>' +
        '<button class="pg-primary" data-action="transcribe-pick">选择音频文件并开始转写</button>' +
        '<div id="transcribeStatus" style="font-size:.8rem;color:var(--muted);margin:10px 2px 0">等待选择文件</div>' +
        '<div id="transcribeResult" class="pg-transcript" style="display:none;margin-top:10px"></div>' +
        '<button class="pg-secondary" id="transcribeSummaryBtn" data-action="transcribe-summary" style="display:none;margin-top:10px">整理成会议纪要</button>' +
        '<div id="transcribeSummary" class="pg-transcript" style="display:none;margin-top:10px"></div>' +
        '<p style="font-size:.7rem;color:var(--muted);margin:10px 0 0">转写与纪要由云端服务提供</p>' +
      '</div>';
    } else if (p.kind === 'form') {
      var isImageGen = p.action === 'ai-image-gen';
      var isImageEdit = p.action === 'ai-image-edit';
      var isVideoGen = p.action === 'ai-video-gen';
      var isMusicGen = p.action === 'music-gen';
      var extra = '';
      if (isVideoGen) extra = '<div class="capture-options"><label>时长 <select id="vgDuration"><option value="10" selected>10 秒</option><option value="20">20 秒</option><option value="30">30 秒</option></select></label>' +
        '<label>画幅 <select id="vgAspect"><option value="16:9" selected>16:9</option><option value="9:16">9:16</option><option value="1:1">1:1</option></select></label></div>';
      if (isMusicGen) extra = '<div class="capture-options"><label>风格 <input class="pg-input" id="mgStyle" value="cinematic pop, emotional" style="width:200px"></label>' +
        '<label>纯音乐 <input type="checkbox" id="mgInstrumental"></label></div>';
      var label = isImageGen ? '画面描述' : isImageEdit ? '编辑要求' : isVideoGen ? '视频描述' : isMusicGen ? '歌曲主题 / 歌词' : '内容描述';
      var ph = isImageGen ? '描述你想要的画面，例如：一只戴眼镜的猫在星空下…' : isImageEdit ? '描述如何编辑，例如：超清修复、去模糊、赛博朋克风格…' :
               isVideoGen ? '描述想要的视频，例如：眼镜在星空中缓缓旋转…' : isMusicGen ? '例如：一首关于智能眼镜的流行歌，轻快明亮…' : '输入内容，让 AI 帮你完成…';
      var act = isImageGen ? 'ai-image-gen' : isImageEdit ? 'ai-image-edit' : isVideoGen ? 'ai-video-gen' : isMusicGen ? 'music-gen' : '';
      var btn = isImageGen ? '生成图片' : isImageEdit ? '编辑图片' : isVideoGen ? '生成视频' : isMusicGen ? '创作音乐' : '开始生成';
      body = '<div class="pg-form"><label>' + label + '</label>' +
        '<textarea class="pg-input" rows="4" placeholder="' + ph + '"></textarea>' +
        extra +
        '<button class="pg-primary" data-action="' + act + '">' + btn + '</button>' +
        '<p style="font-size:.72rem;color:var(--muted);margin:6px 0 0">当前创作模型 · ' +
        esc(root.jxModelFor?root.jxModelFor(isMusicGen?'music':isVideoGen?'video':'image'):'同步中') + '</p></div>';
    } else if (p.kind === 'chat') {
      body = '<div class="pg-chat"><div class="pg-bubble ai">你好，我是JERSIX AI。有什么可以帮你？</div>' +
        '<div class="pg-chat-input"><input class="pg-input" placeholder="输入消息…"><button class="pg-primary sm">发送</button></div></div>';
    } else if ((p.kind === 'list' || p.kind === 'settings') && p.id !== 'ai-model' && p.id !== 'trans-simul') {
      var items = ['功能介绍与快速上手','我的记录与历史','偏好设置','帮助与反馈'];
      body = '<div class="pg-list">' + items.map(function(t){
        return '<button class="pg-row">'+icon('chevron-right')+'<span>'+t+'</span></button>';
      }).join('') + '</div>';
    } else if (p.kind === 'player') {
      body = '<div class="pg-player tone-'+tone+'"><div class="pg-disc">'+icon('music')+'</div>' +
        '<div class="pg-track">正在播放 · 示例曲目</div><div class="pg-controls"><button>⏮</button><button class="pg-play">⏸</button><button>⏭</button></div></div>';
    } else if (p.id === 'ai-model') {
      // v2.18.1：AI 模型页从骨架改为真实配置入口
      body = '<div class="pg-form">' +
        '<div class="pg-list" style="margin-bottom:12px">' +
          '<div class="pg-row"><span>当前模型</span><strong style="color:var(--text)">'+esc(root.jxModelFor?root.jxModelFor('chat'):'同步中')+'</strong></div>' +
          '<div class="pg-row"><span>来源</span><strong style="color:var(--text)">JERSIX 云端</strong></div>' +
          '<div class="pg-row"><span>能力</span><strong style="color:var(--text)">文本 · 图片 · 联网</strong></div>' +
        '</div>' +
        '<button class="pg-primary" data-action="open-ai-settings">打开模型配置</button>' +
        '<p style="font-size:.72rem;color:var(--muted);margin:8px 0 0">对话、识图与创作可以使用不同模型。请在云端 AI 服务中查看价格和状态。</p>' +
      '</div>';
    } else if (p.id === 'trans-simul') {
      // v2.18.0：豆包同声传译 2.0 真实功能页
      body = '<div class="pg-call" id="pgAst">' +
        '<div class="pg-form" style="margin-bottom:10px">' +
          '<div class="capture-options"><label>我说 <select id="astSrc"><option value="zh" selected>中文</option><option value="en">English</option></select></label>' +
          '<label>译成 <select id="astDst"><option value="en" selected>English</option><option value="zh">中文</option></select></label>' +
          '<label>模式 <select id="astMode"><option value="s2t" selected>文字</option><option value="s2s">语音+文字</option></select></label></div>' +
          '<div class="pg-call-actions"><button class="pg-primary" data-action="ast-start" id="astStartBtn">开始同传</button>' +
          '<button class="pg-primary" data-action="ast-stop" id="astStopBtn" disabled style="background:#8a9390">停止</button></div>' +
        '</div>' +
        '<div class="pg-call-status" id="astStatus">待机 · 戴好眼镜后点「开始同传」</div>' +
        '<div class="pg-chat" id="astSubtitles" style="margin-top:10px;max-height:320px;overflow:auto">' +
          '<div class="pg-bubble ai" id="astHint">译文会实时显示在这里。眼镜内置麦克风采集语音，不打开手机麦克风。</div>' +
        '</div>' +
        '<p style="font-size:.72rem;color:var(--muted);margin:8px 0 0">豆包同声传译大模型 2.0 · 48 语种 · 端到端低延迟 · 源/目标至少含中文或英文</p>' +
      '</div>';
    } else if (p.id === 'trans-camera') {
      // v2.19.6：拍照翻译真实功能（DeepSeek 图片识别）
      body = '<div class="pg-form">' +
        '<p style="font-size:.78rem;color:var(--muted);margin:0 0 10px;line-height:1.6">选一张含文字的照片，AI 会识别图中文字并翻译。支持菜单、路牌、文件、屏幕截图等。</p>' +
        '<div class="capture-options"><label>译成 <select id="tcDst"><option value="en" selected>English</option><option value="zh">中文</option><option value="ja">日本語</option><option value="ko">한국어</option><option value="fr">Français</option></select></label></div>' +
        '<label class="pg-file-btn" for="tcFile" style="display:inline-block;margin:12px 0 8px;padding:10px 16px;border-radius:12px;background:var(--ink);color:var(--lime);cursor:pointer">选择含文字的照片</label>' +
        '<input type="file" id="tcFile" accept="image/*" style="display:none">' +
        '<div id="tcPreview" style="display:none;margin:6px 0"><img id="tcImg" style="max-width:100%;max-height:220px;border-radius:12px"></div>' +
        '<div id="tcStatus" style="font-size:.8rem;color:var(--muted);margin:4px 2px">尚未选择照片</div>' +
        '<div id="tcResult" class="pg-transcript" style="display:none;margin-top:10px"></div>' +
        '<p style="font-size:.7rem;color:var(--muted);margin:10px 0 0">由云端识图服务提供</p>' +
      '</div>';
    } else if (p.id === 'media-video-call') {
      body = '<div class="pg-call" id="pgCall">' +
        '<div class="pg-call-stage"><div class="pg-call-remote" id="callRemote"><span>远端画面</span></div>' +
        '<div class="pg-call-local" id="callLocal"><span>本地</span></div></div>' +
        '<div class="pg-call-status" id="callStatus">待机 · 点击下方「加入通话」</div>' +
        '<div class="pg-form" style="margin-top:12px">' +
          '<label>App ID</label><input class="pg-input" id="callAppId" value="YOUR_AGORA_APP_ID">' +
          '<label>频道 Channel</label><input class="pg-input" id="callChannel" value="demo-channel">' +
          '<label>本机 UID</label><input class="pg-input" id="callUid" value="1001">' +
          '<label>Token（临时·会过期）</label><textarea class="pg-input" id="callToken" rows="2" placeholder="RTC Token，过期请到 Agora 控制台重新生成">YOUR_AGORA_RTC_TOKEN</textarea>' +
          '<p style="font-size:.72rem;color:var(--muted);margin:8px 0 0;line-height:1.6">配置说明：App ID 与 Token 均为占位符，请替换为你在 Agora 控制台创建项目后取得的 App ID，并由你的服务端签发短期 RTC Token；不要把真实 App ID/Token 提交到公开仓库。</p>' +
        '</div>' +
        '<div class="pg-call-actions"><button class="pg-primary" data-action="video-call" id="callJoinBtn">加入通话</button>' +
        '<button class="pg-primary" data-action="video-leave" id="callLeaveBtn" disabled style="background:#8a9390">离开</button></div>' +
        '<div class="pg-call-actions"><button class="btn-secondary" data-action="video-mute">静音</button>' +
        '<button class="btn-secondary" data-action="video-switch">切换摄像头</button></div>' +
        '</div>';
    } else if (p.kind === 'control') {
      body = '<div class="pg-control tone-'+tone+'"><div class="pg-control-ic">'+icon(p.icon)+'</div>' +
        '<button class="pg-primary" data-action="'+(p.action||'')+'">开始</button></div>';
    } else if (p.kind === 'teleprompter') {
      body = '<div class="pg-tele"><div class="pg-tele-text">欢迎使用JERSIX AI 提词器。\n\n在这里编辑你的提词稿，眼镜将以舒适的速度滚动显示。\n\n支持调节速度、字号与对齐方式。</div>' +
        '<div class="pg-tele-ctrl"><button class="pg-primary" data-action="teleprompter">开始滚动</button><label>速度 <input type="range" min="1" max="10" value="5"></label></div></div>';
    } else if (p.kind === 'status') {
      body = '<div class="pg-status tone-'+tone+'">'+icon(p.icon)+'<h4>暂无内容</h4><p>该功能将在连接眼镜后显示数据。</p></div>';
    } else {
      body = '<div class="pg-status tone-'+tone+'">'+icon(p.icon)+'<h4>功能预览</h4><p>'+esc(p.desc)+'</p></div>';
    }
    return '<section class="screen page" id="screen-'+p.id+'" data-page="'+p.id+'">' +
      '<div class="scroll page-scroll">' +
        '<div class="page-head tone-'+tone+'"><span class="eyebrow">'+esc(p.kicker||gname)+'</span>' +
        '<h2>'+icon(p.icon)+' '+esc(p.title)+'</h2><p>'+esc(p.desc||'')+'</p></div>' +
        body +
        '<div class="page-group-tag">'+esc(gname)+' · '+esc(p.id)+'</div>' +
      '</div></section>';
  }

  function renderHub() {
    var groupsHtml = Object.keys(DATA.groups).map(function(gk){
      var g = DATA.groups[gk];
      var pages = DATA.pages.filter(function(p){return p.group===gk;});
      return '<div class="hub-group"><div class="hub-group-head tone-'+g.tone+'">'+icon(g.icon)+'<b>'+esc(g.name)+'</b><span>'+pages.length+' 页</span></div>' +
        '<div class="hub-pages">' + pages.map(function(p){
          return '<button class="hub-page" data-goto="'+p.id+'">'+icon(p.icon)+'<span>'+esc(p.title)+'</span><i class="hub-arrow">›</i></button>';
        }).join('') + '</div></div>';
    }).join('');
    return '<section class="screen page" id="screen-hub" data-page="hub"><div class="scroll page-scroll">' +
      '<div class="page-head tone-dark"><span class="eyebrow">ALL FEATURES · '+DATA.pages.length+' PAGES</span>'+
      '<h2>'+icon('grid')+' 功能中心</h2><p>全部 '+DATA.pages.length+' 个功能页面，按场景分类。点击任意页面进入体验。</p></div>' +
      groupsHtml + '<div class="page-group-tag">JERSIX AI VISION OS · v2.0</div></div></section>';
  }

  var teleTimer = null;
  function bindHub() {
    document.addEventListener('click', function(e){
      var btn = e.target.closest('[data-goto]');
      if (btn && root.ZhijiePagesUI) {
        var id = btn.getAttribute('data-goto');
        if (root.ZhijiePagesUI.go(id)) { e.preventDefault(); e.stopPropagation(); }
      }
    }, true);
    // 核心动作：AI 创作（全部走多米供应商）
    function genPrompt(box, tip){ var input=box.querySelector('.pg-input'); var v=input&&input.value.trim(); if(!v){ if(root.ZhijieToast)root.ZhijieToast(tip); return null;} return v; }
    document.addEventListener('click', function(e){
      var b = e.target.closest('[data-action="ai-image-gen"],[data-action="ai-image-edit"]');
      if (!b) return;
      var box = b.closest('.pg-form'); if (!box) return;
      var isEdit = b.getAttribute('data-action')==='ai-image-edit';
      var prompt = genPrompt(box, isEdit?'请先输入编辑要求':'请先输入画面描述'); if(!prompt) return;
      if (!root.ZhijieNative || typeof root.ZhijieNative.mediaGenImage !== 'function') { if(root.ZhijieToast)root.ZhijieToast('当前安装包不支持生图'); return; }
      // 编辑图片：把编辑要求包装成生成指令（多米 gpt-image-2 走同一端点）
      var finalPrompt = isEdit ? ('编辑图片，' + prompt + '。保持主体清晰，高质量。') : prompt;
      b.textContent = '生成中…'; b.disabled = true;
      root.ZhijieNative.mediaGenImage('img_'+Date.now(), finalPrompt);
    }, true);
    document.addEventListener('click', function(e){
      var b = e.target.closest('[data-action="ai-video-gen"]');
      if (!b) return;
      var box = b.closest('.pg-form'); if (!box) return;
      var prompt = genPrompt(box, '请先输入视频描述'); if(!prompt) return;
      if (!root.ZhijieNative || typeof root.ZhijieNative.mediaGenVideo !== 'function') { if(root.ZhijieToast)root.ZhijieToast('当前安装包不支持生视频'); return; }
      var durSel = box.querySelector('#vgDuration'), aspSel = box.querySelector('#vgAspect');
      var duration = durSel ? parseInt(durSel.value,10) : 10, aspect = aspSel ? aspSel.value : '16:9';
      b.textContent = '生成中（约1-3分钟）…'; b.disabled = true;
      root.ZhijieNative.mediaGenVideo('vid_'+Date.now(), prompt, aspect, duration);
    }, true);
    document.addEventListener('click', function(e){
      var b = e.target.closest('[data-action="music-gen"]');
      if (!b) return;
      var box = b.closest('.pg-form'); if (!box) return;
      var prompt = genPrompt(box, '请先输入歌曲主题或歌词'); if(!prompt) return;
      if (!root.ZhijieNative || typeof root.ZhijieNative.mediaGenMusic !== 'function') { if(root.ZhijieToast)root.ZhijieToast('当前安装包不支持音乐创作'); return; }
      var style = box.querySelector('#mgStyle'), inst = box.querySelector('#mgInstrumental');
      var finalPrompt = prompt + (style && style.value.trim() ? '，风格：' + style.value.trim() : '');
      b.textContent = '创作中（约1-2分钟）…'; b.disabled = true;
      root.ZhijieNative.mediaGenMusic('mus_'+Date.now(), finalPrompt, !!(inst && inst.checked));
    }, true);
    // 媒体生成事件：恢复按钮 + 打开结果
    document.addEventListener('zhijie-mediagen', function(e){
      var d=e.detail||{};
      if (d.stage!=='done' && d.stage!=='error') return;
      var labels={'ai-image-gen':'生成图片','ai-image-edit':'编辑图片','ai-video-gen':'生成视频','music-gen':'创作音乐'};
      document.querySelectorAll('[data-action="ai-image-gen"],[data-action="ai-image-edit"],[data-action="ai-video-gen"],[data-action="music-gen"]').forEach(function(b){
        b.disabled=false; b.textContent = labels[b.getAttribute('data-action')] || '生成';
      });
      if (d.stage==='done' && d.path && root.ZhijieNative && typeof root.ZhijieNative.openMedia==='function') {
        try { root.ZhijieNative.openMedia(d.path); } catch(err){}
      }
    });
    // 核心动作：Agora 视频通话
    function q(id){ return document.getElementById(id); }
    function callStartedUI(on){
      var join=q('callJoinBtn'), leave=q('callLeaveBtn'), st=q('callStatus');
      if(join) join.disabled=on; if(leave) leave.disabled=!on;
      var remote=q('callRemote'), local=q('callLocal');
      if(remote) remote.classList.toggle('live',on); if(local) local.classList.toggle('live',on);
      if(st && !on) st.textContent='已离开通话';
    }
    // v2.18.1 AI 模型页：打开真实模型配置 sheet
    document.addEventListener('click', function(e){
      var b = e.target.closest('[data-action="open-ai-settings"]');
      if (!b) return;
      var trigger = document.querySelector('[data-open-ai]');
      if (trigger) trigger.click();
      else if (root.ZhijieToast) root.ZhijieToast('请在「我的」页打开 AI 模型配置');
    }, true);

    // v2.18.0 豆包同传 2.0
    root.__astSource = ''; root.__astTranslation = '';
    function astBubble(cls, text){
      var box=q('astSubtitles'); if(!box) return;
      var hint=q('astHint'); if(hint){ hint.remove(); }
      var d=document.createElement('div'); d.className='pg-bubble '+cls; d.textContent=text;
      box.appendChild(d); box.scrollTop=box.scrollHeight;
      while(box.children.length>40) box.removeChild(box.firstChild);
    }
    document.addEventListener('click', function(e){
      var st = e.target.closest('[data-action="ast-start"]');
      if (st) {
        if (!root.ZhijieNative || typeof root.ZhijieNative.astStart !== 'function') { if(root.ZhijieToast)root.ZhijieToast('当前安装包不支持同传'); return; }
        var src=(q('astSrc')||{}).value||'zh', dst=(q('astDst')||{}).value||'en', mode=(q('astMode')||{}).value||'s2t';
        root.__astSource=''; root.__astTranslation='';
        if(q('astSubtitles')) q('astSubtitles').innerHTML='';
        st.textContent='连接中…'; st.disabled=true;
        if(q('astStopBtn')) q('astStopBtn').disabled=false;
        if(q('astStatus')) q('astStatus').textContent='正在连接豆包同传…';
        try { root.ZhijieNative.astStart(mode,src,dst); } catch(err){ if(root.ZhijieToast)root.ZhijieToast('同传启动失败: '+err.message); }
        return;
      }
      var sp = e.target.closest('[data-action="ast-stop"]');
      if (sp) {
        try { root.ZhijieNative.astStop(); } catch(err){}
        if(q('astStartBtn')){ q('astStartBtn').textContent='开始同传'; q('astStartBtn').disabled=false; }
        sp.disabled=true; if(q('astStatus')) q('astStatus').textContent='已停止';
        return;
      }
    }, true);
    document.addEventListener('zhijie-ast', function(e){
      var d=e.detail||{}, kind=d.kind||'', text=d.text||'';
      if(kind==='state'){
        if(q('astStatus')) q('astStatus').textContent=text;
        if(text.indexOf('就绪')>=0){
          if(q('astStartBtn')){ q('astStartBtn').textContent='同传中…'; q('astStartBtn').disabled=true; }
          if(q('astStopBtn')) q('astStopBtn').disabled=false;
        }
        return;
      }
      if(kind==='error'){
        // v2.19.3：错误转移必须回到可恢复态，否则按钮永久卡在"同传中…"无法重试。
        if(q('astStatus')) q('astStatus').textContent=text;
        if(q('astStartBtn')){ q('astStartBtn').textContent='开始同传'; q('astStartBtn').disabled=false; }
        if(q('astStopBtn')) q('astStopBtn').disabled=true;
        if(root.ZhijieToast)root.ZhijieToast(text);
        return;
      }
      if(kind==='source'){ root.__astSource+=text; astBubble('user', '我：'+text); return; }
      if(kind==='source_final'){ if(q('astStatus')) q('astStatus').textContent='已识别：'+(root.__astSource||text); return; }
      if(kind==='translation'){ root.__astTranslation+=text; astBubble('ai', '译文：'+text); return; }
      if(kind==='translation_final'){ if(q('astStatus')) q('astStatus').textContent='译文：'+(root.__astTranslation||text); return; }
    });

    // v2.19.5 文件转写
    root.__transcript = '';
    document.addEventListener('click', function(e){
      var pick = e.target.closest('[data-action="transcribe-pick"]');
      if (pick) {
        if(!root.ZhijieNative || typeof root.ZhijieNative.pickAudio!=='function'){ if(root.ZhijieToast)root.ZhijieToast('当前安装包不支持音频选择'); return; }
        if(q('transcribeStatus')) q('transcribeStatus').textContent='正在打开音频选择器…';
        if(q('transcribeResult')) q('transcribeResult').style.display='none';
        if(q('transcribeSummaryBtn')) q('transcribeSummaryBtn').style.display='none';
        try { root.ZhijieNative.pickAudio(); } catch(err){ if(q('transcribeStatus')) q('transcribeStatus').textContent='启动失败：'+err.message; }
        return;
      }
      var sum = e.target.closest('[data-action="transcribe-summary"]');
      if (sum) {
        if(!root.__transcript) return;
        if(q('transcribeSummary')){ q('transcribeSummary').style.display='block'; q('transcribeSummary').textContent='正在整理纪要…'; }
        if(typeof root.__zhijieAiSummary==='function') root.__zhijieAiSummary(root.__transcript);
        else if(root.ZhijieToast) root.ZhijieToast('AI 整理接口不可用');
        return;
      }
    }, true);
    document.addEventListener('zhijie-filetranscribe', function(e){
      var d=e.detail||{};
      if(d.state==='processing'){ if(q('transcribeStatus')) q('transcribeStatus').textContent='正在上传并识别音频…'; return; }
      if(d.ok){
        root.__transcript=d.text||'';
        if(q('transcribeStatus')) q('transcribeStatus').textContent='转写完成 · '+root.__transcript.length+' 字';
        if(q('transcribeResult')){ q('transcribeResult').style.display='block'; q('transcribeResult').textContent=root.__transcript; }
        if(q('transcribeSummaryBtn')) q('transcribeSummaryBtn').style.display='inline-block';
        if(q('transcribeSummary')) q('transcribeSummary').style.display='none';
        if(root.ZhijieToast) root.ZhijieToast('转写完成');
      } else {
        if(q('transcribeStatus')) q('transcribeStatus').textContent='转写失败：'+(d.error||'未知错误');
        if(root.ZhijieToast) root.ZhijieToast('转写失败：'+(d.error||''));
      }
    });
    document.addEventListener('zhijie-summary', function(e){
      var d=e.detail||{};
      if(!q('transcribeSummary')) return;
      q('transcribeSummary').style.display='block';
      q('transcribeSummary').textContent = d.ok ? (d.content||'（空纪要）') : ('整理失败：'+(d.error||'未知错误'));
    });

    // v2.19.6 文字翻译 / 拍照翻译
    document.addEventListener('click', function(e){
      var go = e.target.closest('[data-action="trans-text-go"]');
      if (go) {
        if(typeof root.__zhijieAiFeature!=='function'){ if(root.ZhijieToast)root.ZhijieToast('AI 接口不可用'); return; }
        var text=(q('trInput')||{}).value||'', src=(q('trSrc')||{}).value||'auto', dst=(q('trDst')||{}).value||'en';
        if(!text.trim()){ if(root.ZhijieToast)root.ZhijieToast('请输入要翻译的文字'); return; }
        if(q('trResult')){ q('trResult').style.display='block'; q('trResult').textContent='翻译中…'; }
        var langName={auto:'自动检测',zh:'中文',en:'英语',ja:'日语',ko:'韩语',fr:'法语',de:'德语',es:'西班牙语'};
        var prompt='你是专业翻译。把用户内容翻译成'+(langName[dst]||dst)+'，只输出译文，不要解释。原文语言：'+(langName[src]||src)+'。';
        root.__zhijieAiFeature('trans-text', prompt, text, null);
        return;
      }
    }, true);
    document.addEventListener('change', function(e){
      if(!e.target || e.target.id!=='tcFile') return;
      var f=e.target.files && e.target.files[0]; if(!f) return;
      if(typeof root.__zhijieAiFeature!=='function'){ if(root.ZhijieToast)root.ZhijieToast('AI 接口不可用'); return; }
      var reader=new FileReader();
      reader.onload=function(){
        var img=(q('tcImg')||{}), prev=(q('tcPreview')||{});
        if(img){ img.src=reader.result; } if(prev){ prev.style.display='block'; }
        if(q('tcStatus')) q('tcStatus').textContent='正在识别并翻译…';
        if(q('tcResult')){ q('tcResult').style.display='block'; q('tcResult').textContent='识别翻译中…'; }
        var dst=(q('tcDst')||{}).value||'en';
        var langName={en:'英语',zh:'中文',ja:'日语',ko:'韩语',fr:'法语'};
        var prompt='你是 OCR + 翻译助手。识别图片中的文字，并翻译成'+(langName[dst]||dst)+'。先输出识别到的原文，再输出译文，用「原文：」「译文：」标注。若图中无文字请说明。';
        root.__zhijieAiFeature('trans-camera', prompt, '请识别图中文字并翻译', String(reader.result));
      };
      reader.readAsDataURL(f);
    });
    document.addEventListener('zhijie-feature', function(e){
      var d=e.detail||{}, feat=d.feature||'', text=d.ok?(d.content||'（空结果）'):('失败：'+(d.error||'未知错误'));
      if(feat==='trans-text' && q('trResult')){ q('trResult').textContent=text; return; }
      if(feat==='trans-camera' && q('tcResult')){ q('tcResult').textContent=text; if(q('tcStatus')) q('tcStatus').textContent=d.ok?'翻译完成':'翻译失败'; return; }
    });

    document.addEventListener('click', function(e){
      var join = e.target.closest('[data-action="video-call"]');
      if (join) {
        if (!root.ZhijieNative || typeof root.ZhijieNative.agoraInit !== 'function') { if(root.ZhijieToast)root.ZhijieToast('当前安装包不支持视频通话'); return; }
        var appId=(q('callAppId')||{}).value||'', channel=(q('callChannel')||{}).value||'', uid=parseInt((q('callUid')||{}).value||'1001',10)||1001, token=(q('callToken')||{}).value||'';
        if(!appId||appId==='YOUR_AGORA_APP_ID'||!channel){ if(root.ZhijieToast)root.ZhijieToast('请先把 YOUR_AGORA_APP_ID 替换为你的 Agora App ID 并填写频道'); return; }
        join.textContent='连接中…'; join.disabled=true;
        try { root.ZhijieNative.agoraInit(appId); root.ZhijieNative.agoraJoin(token,channel,uid); } catch(err){ if(root.ZhijieToast)root.ZhijieToast('通话启动失败: '+err.message); }
        return;
      }
      var leave = e.target.closest('[data-action="video-leave"]');
      if (leave) { try { root.ZhijieNative.agoraLeave(); } catch(err){} callStartedUI(false); if(q('callJoinBtn')) q('callJoinBtn').textContent='加入通话'; return; }
      var mute = e.target.closest('[data-action="video-mute"]');
      if (mute) { root.__muted=!root.__muted; try{root.ZhijieNative.agoraMute(root.__muted);}catch(err){} mute.textContent=root.__muted?'取消静音':'静音'; return; }
      var sw = e.target.closest('[data-action="video-switch"]');
      if (sw) { try{root.ZhijieNative.agoraSwitchCamera();}catch(err){} return; }
    }, true);
    // 监听原生 Agora 事件，更新通话状态
    document.addEventListener('zhijie-agora', function(e){
      var d=e.detail||{}, st=q('callStatus'), name=d.name;
      if(st){
        if(name==='joined'){ st.textContent='已加入频道 · UID '+d.uid; callStartedUI(true); if(q('callJoinBtn'))q('callJoinBtn').textContent='通话中'; }
        else if(name==='userJoined'){ st.textContent='远端用户 '+d.uid+' 已加入'; }
        else if(name==='firstFrame'){ st.textContent='视频已连通 · '+d.w+'×'+d.h; }
        else if(name==='left'){ st.textContent='已离开通话'; callStartedUI(false); }
        else if(name==='error'){ st.textContent='错误 · code '+d.code; }
      }
    });
    // 核心动作：提词器滚动
    document.addEventListener('click', function(e){
      var b = e.target.closest('[data-action="teleprompter"]');
      if (!b) return;
      var box = b.closest('.pg-tele'); if (!box) return;
      var text = box.querySelector('.pg-tele-text');
      var range = box.querySelector('input[type=range]');
      if (teleTimer) { clearInterval(teleTimer); teleTimer = null; b.textContent = '开始滚动'; return; }
      var speed = range ? (11 - Number(range.value)) : 6; // 越大越慢
      b.textContent = '停止滚动';
      teleTimer = setInterval(function(){
        if (!text) return;
        text.scrollTop += 1;
        if (text.scrollTop >= text.scrollHeight) text.scrollTop = 0;
      }, speed * 16);
    }, true);
  }

  function init() {
    var main = document.querySelector('.main');
    if (!main) return;
    var host = document.createElement('div');
    host.id = 'pagesHost';
    host.innerHTML = renderHub() + DATA.pages.map(renderPage).join('');
    main.appendChild(host);
    bindHub();
    // 在技能页顶部注入"功能中心"入口
    var skillsScroll = document.querySelector('#screen-skills .scroll');
    if (skillsScroll && !document.getElementById('hubEntry')) {
      var entry = document.createElement('button');
      entry.id = 'hubEntry';
      entry.className = 'hub-entry';
      entry.innerHTML = '<span class="hub-entry-ic">'+icon('grid')+'</span><span class="hub-entry-txt"><b>功能中心 · '+DATA.pages.length+' 页</b><small>AI生图 · 会议 · 同传 · 视频通话 · 音乐股票 · 提词器 · 固件升级</small></span><span class="hub-entry-go">进入 ›</span>';
      entry.addEventListener('click', function(){ root.ZhijiePagesUI.go('hub'); });
      skillsScroll.insertBefore(entry, skillsScroll.firstChild);
    }
  }

  function go(id) {
    var target = document.getElementById('screen-' + id);
    if (!target) return false;
    document.querySelectorAll('.screen').forEach(function(s){ s.classList.toggle('on', s === target); });
    return true;
  }

  root.ZhijiePagesUI = {
    init: init,
    go: go,
    pages: DATA.pages,
    groups: DATA.groups,
    find: function(id){ return DATA.pages.filter(function(p){return p.id===id;})[0] || null; },
    byGroup: function(g){ return DATA.pages.filter(function(p){return p.group===g;}); }
  };
})(typeof window !== 'undefined' ? window : globalThis);
