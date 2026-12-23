/* 智界眼镜 v2.5 · 连接设备页（复刻 HeyCyan 全屏 3D 星空波浪动画）
 * 开机动画之后进入：深色星空 + 银色粒子沿 3D 波浪边缘流动 + 眼镜 logo + 连接设备按钮 + 底部导航。
 * 品牌统一 JERSIX AI。
 */
(function (root) {
  'use strict';

  var canvas, ctx, raf = null, W = 0, H = 0, DPR = 1;
  var stars = [], waves = [], t = 0, running = false;
  var matrixCols = [], matrixFont = 15, matrixColW = 18;
  var MATRIX_CHARS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ<>[]{}=+*/\\|;:!?#$%&@^~_-';
  function rndChar() { return MATRIX_CHARS.charAt(Math.floor(Math.random() * MATRIX_CHARS.length)); }

  function resize() {
    if (!canvas) return;
    DPR = Math.min(root.devicePixelRatio || 1, 2);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = W * DPR; canvas.height = H * DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    buildStars();
    buildMatrix();
  }

  function buildStars() {
    stars = [];
    var count = Math.round(W * H / 5200);
    for (var i = 0; i < count; i++) {
      stars.push({
        x: Math.random() * W,
        y: Math.random() * H * 0.72,
        r: Math.random() * 1.1 + 0.2,
        a: Math.random() * 0.6 + 0.15,
        tw: Math.random() * Math.PI * 2,
        sp: Math.random() * 0.02 + 0.005
      });
    }
  }

  // 骇客帝国数字雨：每列独立下落速度、长度、字符
  function buildMatrix() {
    matrixCols = [];
    matrixColW = 16;
    var n = Math.ceil(W / matrixColW);
    for (var i = 0; i < n; i++) {
      var len = 8 + Math.floor(Math.random() * 18);
      var chars = [];
      for (var j = 0; j < len; j++) chars.push(rndChar());
      matrixCols.push({
        x: i * matrixColW,
        // 初始 y 覆盖整个屏幕高度，保证各列都有可见字符
        y: Math.random() * (H + 200) - 100,
        speed: 1.0 + Math.random() * 2.5,
        len: len,
        chars: chars,
        tick: Math.floor(Math.random() * 10)
      });
    }
  }

  // 生成多层波浪的粒子（透视投影的"山脊"曲线）
  function buildWaves() {
    waves = [];
    var layers = 9;
    for (var L = 0; L < layers; L++) {
      var pts = [];
      var n = 160;
      for (var i = 0; i <= n; i++) {
        pts.push({
          x: i / n,
          // 相位/振幅随层变化，形成丝绸般层叠涟漪
          phase: L * 0.42,
          amp: 0.022 + L * 0.004,
          freq: 0.7 + L * 0.05,
          yBase: 0.72 + L * 0.035,
          seed: Math.random() * 6.28
        });
      }
      waves.push({ layer: L, pts: pts, alpha: 0.06 + (layers - L) * 0.05 });
    }
  }

  // 绘制骇客帝国数字雨层（绿色字符流，头部亮白，尾部渐隐）
  function drawMatrix() {
    ctx.font = matrixFont + 'px "SFMono-Regular", Menlo, Consolas, monospace';
    ctx.textBaseline = 'top';
    for (var i = 0; i < matrixCols.length; i++) {
      var c = matrixCols[i];
      c.y += c.speed;
      c.tick++;
      // 偶尔替换一个字符，产生流动感
      if (c.tick % 4 === 0) c.chars[Math.floor(Math.random() * c.len)] = rndChar();
      // 列落出屏幕后重置到顶部
      if (c.y - c.len * matrixFont > H) {
        c.y = -Math.random() * 200;
        c.speed = 1.2 + Math.random() * 2.6;
      }
      for (var j = 0; j < c.len; j++) {
        var yy = c.y - j * matrixFont;
        if (yy < -matrixFont || yy > H) continue;
        var fade = 1 - j / c.len;
        if (j === 0) {
          ctx.fillStyle = 'rgba(225,255,235,' + (0.6 * fade).toFixed(3) + ')'; // 头部亮白绿
        } else {
          ctx.fillStyle = 'rgba(0,255,120,' + (0.32 * fade).toFixed(3) + ')'; // 尾部绿色（低透明不抢主体）
        }
        ctx.fillText(c.chars[j], c.x, yy);
      }
    }
  }

  function draw() {
    if (!running) return;
    ctx.clearRect(0, 0, W, H);
    // 背景渐变
    var bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#040806'); bg.addColorStop(0.5, '#07120c'); bg.addColorStop(1, '#030805');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

    t += 0.012;

    // 骇客帝国数字雨（背景层，科技感）
    drawMatrix();

    // 星空
    for (var s = 0; s < stars.length; s++) {
      var st = stars[s];
      st.tw += st.sp;
      var alpha = st.a * (0.55 + 0.45 * Math.sin(st.tw));
      ctx.beginPath();
      ctx.arc(st.x, st.y, st.r, 0, 6.2832);
      ctx.fillStyle = 'rgba(255,255,255,' + alpha.toFixed(3) + ')';
      ctx.fill();
    }

    // 3D 波浪：从远到近绘制多层曲线 + 银色粒子
    for (var L = waves.length - 1; L >= 0; L--) {
      var wv = waves[L];
      ctx.beginPath();
      var first = true;
      for (var i = 0; i < wv.pts.length; i++) {
        var p = wv.pts[i];
        var px = p.x * W;
        var y = p.yBase + Math.sin(p.x * p.freq * 3.1416 + t + p.phase) * p.amp
                  + Math.sin(p.x * 3.2 + t * 0.7 + p.seed) * 0.009;
        var py = y * H;
        if (first) { ctx.moveTo(px, py); first = false; } else { ctx.lineTo(px, py); }
      }
      // 曲线描边（青绿，科技感）
      ctx.strokeStyle = 'rgba(90,230,160,' + (wv.alpha * 0.85).toFixed(3) + ')';
      ctx.lineWidth = 0.7;
      ctx.stroke();

      // 沿曲线密集撒银色粒子（形成发光丝绸边缘）
      var density = 42 + L * 6;
      for (var k = 0; k < density; k++) {
        var idx = Math.floor((k / density) * wv.pts.length);
        var pp = wv.pts[idx];
        var x2 = pp.x * W;
        var y2 = (pp.yBase + Math.sin(pp.x * pp.freq * 3.1416 + t + pp.phase) * pp.amp
                  + Math.sin(pp.x * 3.2 + t * 0.7 + pp.seed) * 0.009) * H;
        var jitter = Math.sin(t * 2 + k * 1.7 + L) * 1.5;
        var pr = (0.35 + L * 0.07) * (0.7 + 0.5 * Math.sin(t * 3 + k * 0.5));
        if (pr < 0.15) pr = 0.15;
        ctx.beginPath();
        ctx.arc(x2 + jitter, y2, pr, 0, 6.2832);
        ctx.fillStyle = 'rgba(160,255,205,' + (0.30 + L * 0.055).toFixed(3) + ')';
        ctx.fill();
      }
    }

    raf = requestAnimationFrame(draw);
  }

  // 全屏控制：连接页为启动流程的全屏页面，隐藏状态栏/导航栏。
  // app.js 体积较大，其 init 的 setImmersive(false) 可能迟到执行，故做二次确认覆盖。
  function setFullscreen(on) {
    try {
      var N = root.ZhijieNative;
      if (N && typeof N.setImmersive === 'function') N.setImmersive(!!on);
    } catch (e) { }
  }
  function keepFullscreen() {
    var el = document.getElementById('connectPage');
    if (!el || el.style.display === 'none') return;
    setFullscreen(true);
    setTimeout(function () {
      var e2 = document.getElementById('connectPage');
      if (e2 && e2.style.display !== 'none') setFullscreen(true); // 二次确认：覆盖迟到的 app.js init
    }, 250);
  }

  function show() {
    var el = document.getElementById('connectPage');
    if (!el) return;
    canvas = document.getElementById('connectCanvas');
    if (!canvas) return;
    ctx = canvas.getContext('2d');
    el.style.display = 'flex';
    keepFullscreen();
    // 等布局生效后再取尺寸、启动绘制，否则 display:none 时 clientWidth=0
    requestAnimationFrame(function () {
      el.classList.add('show');
      buildWaves();
      resize();
      buildMatrix();
      running = true; raf = requestAnimationFrame(draw);
    });
  }

  function hide() {
    var el = document.getElementById('connectPage');
    if (!el) return;
    running = false;
    if (raf) cancelAnimationFrame(raf);
    el.classList.remove('show');
    setTimeout(function () { el.style.display = 'none'; }, 420);
  }

  function init() {
    var el = document.getElementById('connectPage');
    if (!el) return;
    root.addEventListener('resize', function () { if (running) resize(); });
    var btn = document.getElementById('connectDeviceBtn');
    if (btn) btn.addEventListener('click', function () {
      // 进入设备配对引导页（复刻 HeyCyan，支持 IP 自动多语言）
      hide();
      if (root.ZhijiePair && typeof root.ZhijiePair.show === 'function') {
        root.ZhijiePair.show();
      } else {
        // 兜底：无配对页时直接扫描并进入
        try { var N = root.ZhijieNative; if (N && typeof N.scan === 'function') N.scan(); } catch (e) { }
        setTimeout(function () {
          if (root.ZhijieSplash && typeof root.ZhijieSplash.showGuideOrMain === 'function') root.ZhijieSplash.showGuideOrMain();
        }, 1200);
      }
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else setTimeout(init, 0);

  root.ZhijieConnect = { show: show, hide: hide };
})(typeof window !== 'undefined' ? window : globalThis);
