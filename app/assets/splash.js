/* JERSIX AI v2.1 · 开机动画 + 引导页
 * 复刻 HeyCyan 的启动动画风格（黑底 + 青色发光眼镜 logo 描边生长 + 品牌文字），
 * 品牌元素全部替换为「JERSIX AI」。
 */
(function (root) {
  'use strict';
  var KEY = 'zhijie_v21_';
  function lsGet(k, f) { try { var v = localStorage.getItem(KEY + k); return v == null ? f : v; } catch (e) { return f; } }
  function lsSet(k, v) { try { localStorage.setItem(KEY + k, v); } catch (e) { } }

  var GUIDE_PAGES = [
    { icon: 'eye',    title: '第一视角，尽在眼前', desc: '让眼镜替你看世界，拍下、识物、翻译，一步到位。', tone: 'teal' },
    { icon: 'voice',  title: '说出来，就能做到', desc: '戴上眼镜直接说「拍照」「录像」，端侧意图识别即刻响应。', tone: 'violet' },
    { icon: 'sparkles', title: '151 项功能，随心扩展', desc: 'AI 生图、会议纪要、同声传译、提词器、固件升级，全在功能中心。', tone: 'sky' }
  ];
  var ICONS = {
    eye: '<path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6z"/><circle cx="12" cy="12" r="3"/>',
    voice: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
    sparkles: '<path d="M12 3l1.8 4.2L18 9l-4.2 1.8L12 15l-1.8-4.2L6 9l4.2-1.8L12 3zM19 14l.9 2.1L22 17l-2.1.9L19 20l-.9-2.1L16 17l2.1-.9L19 14z"/>'
  };

  function buildGuide() {
    var host = document.getElementById('guide');
    if (!host) return;
    var pagesHtml = GUIDE_PAGES.map(function (p, i) {
      return '<div class="guide-page tone-' + p.tone + '" data-i="' + i + '">' +
        '<div class="guide-ic"><svg class="ic" viewBox="0 0 24 24">' + ICONS[p.icon] + '</svg></div>' +
        '<h2>' + p.title + '</h2><p>' + p.desc + '</p></div>';
    }).join('');
    var dots = GUIDE_PAGES.map(function (_, i) { return '<i class="guide-dot' + (i === 0 ? ' on' : '') + '" data-i="' + i + '"></i>'; }).join('');
    host.innerHTML = '<div class="guide-track">' + pagesHtml + '</div>' +
      '<div class="guide-dots">' + dots + '</div>' +
      '<button class="guide-next" id="guideNext">开始体验</button>' +
      '<button class="guide-skip" id="guideSkip">跳过</button>';
  }

  // 全屏控制：开机动画期间隐藏状态栏/导航栏，结束后恢复
  function setFullscreen(on) {
    try {
      var N = root.ZhijieNative;
      if (N && typeof N.setImmersive === 'function') N.setImmersive(!!on);
    } catch (e) { }
  }

  function init() {
    var splash = document.getElementById('splash');
    var guide = document.getElementById('guide');
    if (!splash) return;

    var SPLASH_MS = 5000; // 开机动画 5 秒
    var finished = false;
    // 延迟一拍设置全屏，避免被 app.js 的 init() 里 setImmersive(false) 覆盖
    setTimeout(function () { if (!finished) setFullscreen(true); }, 60);

    function finishSplash() {
      if (finished) return;
      finished = true;
      if (splashTimer) clearTimeout(splashTimer);
      splash.classList.add('fade-out');
      setTimeout(function () { splash.style.display = 'none'; try { splash.innerHTML = ''; } catch (e) { } }, 520);
      // 开机动画后进入「连接设备页」（全屏 3D 动画），保持全屏
      if (root.ZhijieConnect && typeof root.ZhijieConnect.show === 'function') {
        root.ZhijieConnect.show();
      } else if (guide && lsGet('guideDone', '0') !== '1') {
        buildGuide();
        guide.style.display = 'flex';
        requestAnimationFrame(function () { guide.classList.add('show'); });
      } else {
        setFullscreen(false);
      }
    }

    var splashTimer = setTimeout(finishSplash, SPLASH_MS);

    // 跳过开机动画
    var skipBtn = document.getElementById('splashSkip');
    if (skipBtn) skipBtn.addEventListener('click', function (e) { e.stopPropagation(); finishSplash(); });

    if (guide) {
      guide.addEventListener('click', function (e) {
        if (e.target.closest('#guideSkip')) { finishGuide(guide); return; }
        var next = document.getElementById('guideNext');
        if (e.target.closest('#guideNext')) {
          var cur = Number(guide.getAttribute('data-cur') || 0);
          if (cur >= GUIDE_PAGES.length - 1) { finishGuide(guide); return; }
          gotoGuide(guide, cur + 1);
          return;
        }
        var dot = e.target.closest('.guide-dot');
        if (dot) gotoGuide(guide, Number(dot.getAttribute('data-i')));
      });
    }
  }

  function gotoGuide(guide, idx) {
    guide.setAttribute('data-cur', idx);
    var track = guide.querySelector('.guide-track');
    if (track) track.style.transform = 'translateX(-' + (idx * 100) + '%)';
    guide.querySelectorAll('.guide-dot').forEach(function (d, i) { d.classList.toggle('on', i === idx); });
    var next = document.getElementById('guideNext');
    if (next) next.textContent = idx >= GUIDE_PAGES.length - 1 ? '开始体验' : '下一步';
  }

  function finishGuide(guide) {
    lsSet('guideDone', '1');
    guide.classList.remove('show');
    setTimeout(function () { guide.style.display = 'none'; }, 420);
    setFullscreen(false); // 引导结束，恢复正常状态栏
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else setTimeout(init, 0);

  // 连接页调用：进入引导页（首次）或主界面
  function enterAfterConnect() {
    var guide = document.getElementById('guide');
    if (guide && lsGet('guideDone', '0') !== '1') {
      buildGuide();
      guide.style.display = 'flex';
      requestAnimationFrame(function () { guide.classList.add('show'); });
    } else {
      setFullscreen(false);
    }
  }
  root.ZhijieSplash = {
    replay: function(){ var s=document.getElementById('splash'); if(s){setFullscreen(true);s.style.display='flex';s.classList.remove('fade-out');setTimeout(function(){s.classList.add('fade-out');setTimeout(function(){s.style.display='none';setFullscreen(false);},520);},5000);} },
    resetGuide: function(){ lsSet('guideDone','0'); },
    showGuideOrMain: enterAfterConnect
  };
})(typeof window !== 'undefined' ? window : globalThis);
