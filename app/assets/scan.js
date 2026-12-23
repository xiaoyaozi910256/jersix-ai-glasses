/* 智界眼镜 v2.9 · 设备搜索页（复刻 HeyCyan 3D 雷达扫描 + 真实 BLE 连接）
 * 进入即调用 Native.scan() 真实扫描，监听 state 事件驱动雷达状态：
 *   scanning → 雷达旋转搜索；connecting/discovering → 锁定连接；ready → 进入主界面；
 *   error/idle/bt_off → 显示重试。文案走 i18n 随 IP 自动切换。
 */
(function (root) {
  'use strict';
  var canvas, ctx, raf = null, W = 0, H = 0, DPR = 1;
  var angle = 0, running = false, phase = 'idle', dots = [], t = 0;

  function resize() {
    if (!canvas) return;
    DPR = Math.min(root.devicePixelRatio || 1, 2);
    W = canvas.clientWidth || 230; H = canvas.clientHeight || 230;
    canvas.width = W * DPR; canvas.height = H * DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }

  function buildDots() {
    dots = [];
    for (var i = 0; i < 5; i++) {
      dots.push({ a: Math.random() * 6.2832, r: 0.25 + Math.random() * 0.7, sp: 0.4 + Math.random() * 0.9, bl: Math.random() * 6.2832 });
    }
  }

  function draw() {
    if (!running) return;
    ctx.clearRect(0, 0, W, H);
    var cx = W / 2, cy = H / 2, R = Math.min(W, H) / 2 - 8;
    t += 0.016;

    // 外圈发光
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, 6.2832);
    ctx.strokeStyle = 'rgba(60,140,230,0.9)'; ctx.lineWidth = 3; ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, R - 3, 0, 6.2832);
    ctx.strokeStyle = 'rgba(40,110,200,0.35)'; ctx.lineWidth = 8; ctx.stroke();

    // 同心圆
    ctx.strokeStyle = 'rgba(90,150,220,0.28)'; ctx.lineWidth = 1;
    for (var i = 1; i <= 3; i++) { ctx.beginPath(); ctx.arc(cx, cy, R * i / 4, 0, 6.2832); ctx.stroke(); }
    // 十字准线
    ctx.beginPath(); ctx.moveTo(cx - R, cy); ctx.lineTo(cx + R, cy); ctx.moveTo(cx, cy - R); ctx.lineTo(cx, cy + R);
    ctx.strokeStyle = 'rgba(90,150,220,0.18)'; ctx.stroke();

    // 旋转扫描扇形（3D 渐变）
    angle += phase === 'scanning' ? 0.045 : (phase === 'connecting' ? 0.02 : 0.012);
    var grad = ctx.createConicGradient ? ctx.createConicGradient(angle, cx, cy) : null;
    if (grad) {
      grad.addColorStop(0, 'rgba(70,160,255,0.55)');
      grad.addColorStop(0.12, 'rgba(70,160,255,0.12)');
      grad.addColorStop(0.3, 'rgba(70,160,255,0)');
      grad.addColorStop(1, 'rgba(70,160,255,0)');
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, R - 2, angle - 0.05, angle + 0.55); ctx.closePath();
      ctx.fillStyle = grad; ctx.fill();
    } else {
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, R - 2, angle, angle + 0.6); ctx.closePath();
      ctx.fillStyle = 'rgba(70,160,255,0.28)'; ctx.fill();
    }
    // 扫描线
    ctx.beginPath(); ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(angle) * (R - 2), cy + Math.sin(angle) * (R - 2));
    ctx.strokeStyle = 'rgba(120,200,255,0.85)'; ctx.lineWidth = 1.5; ctx.stroke();

    // 目标脉冲点（模拟发现设备的可视化）
    if (phase === 'scanning' || phase === 'connecting') {
      for (var d = 0; d < dots.length; d++) {
        var p = dots[d]; p.a += 0.006 * p.sp;
        var pr = R * p.r;
        var px = cx + Math.cos(p.a) * pr, py = cy + Math.sin(p.a) * pr;
        var blink = 0.4 + 0.6 * Math.abs(Math.sin(t * 2 + p.bl));
        ctx.beginPath(); ctx.arc(px, py, 2.2, 0, 6.2832);
        ctx.fillStyle = 'rgba(140,215,255,' + blink.toFixed(3) + ')'; ctx.fill();
      }
    }

    // 中心点
    ctx.beginPath(); ctx.arc(cx, cy, 5, 0, 6.2832);
    ctx.fillStyle = '#0a0c0d'; ctx.fill();
    ctx.strokeStyle = 'rgba(120,200,255,0.7)'; ctx.lineWidth = 1.5; ctx.stroke();

    raf = requestAnimationFrame(draw);
  }

  function applyLang() {
    try { if (root.ZhijieI18n) root.ZhijieI18n.localizeTree(document.getElementById('scanPage')); } catch (e) { }
  }

  // 全屏控制：雷达搜索页为全屏沉浸式页面，隐藏状态栏/导航栏；
  // 进入主界面时由 showGuideOrMain() 恢复，返回配对页则保持全屏。
  function setFullscreen(on) {
    try {
      var N = root.ZhijieNative;
      if (N && typeof N.setImmersive === 'function') N.setImmersive(!!on);
    } catch (e) { }
  }

  function setPhase(p, detail) {
    phase = p;
    var status = document.getElementById('scanStatus');
    var retry = document.getElementById('scanRetry');
    if (!status) return;
    var text = '搜索设备中...';
    if (p === 'connecting') text = '正在连接设备...';
    else if (p === 'ready') text = '设备已连接';
    else if (p === 'error' || p === 'idle' || p === 'bt_off') text = '未找到设备，请重试';
    status.textContent = text;
    try { if (root.ZhijieI18n) status.textContent = root.ZhijieI18n.translate(text); } catch (e) { }
    if (retry) retry.classList.toggle('hidden', !(p === 'error' || p === 'idle' || p === 'bt_off'));
  }

  function startScan() {
    setPhase('scanning');
    try { var N = root.ZhijieNative; if (N && typeof N.scan === 'function') N.scan(); } catch (e) { }
  }

  function show() {
    var el = document.getElementById('scanPage');
    if (!el) return;
    canvas = document.getElementById('scanCanvas');
    if (!canvas) return;
    entered = false; // 每次进入搜索页重置，避免显示前的 ready 事件占用标记
    ctx = canvas.getContext('2d');
    applyLang();
    el.style.display = 'flex';
    // 延迟一拍进入全屏，避免被 app.js init 的 setImmersive(false) 覆盖
    setTimeout(function () { if (running) setFullscreen(true); }, 60);
    requestAnimationFrame(function () {
      el.classList.add('show');
      resize(); buildDots();
      running = true; raf = requestAnimationFrame(draw);
    });
    // 先检查真实状态：若眼镜已连接则不重复扫描，直接进入成功流程
    var alreadyReady = false;
    try {
      var N0 = root.ZhijieNative;
      if (N0 && typeof N0.status === 'function') {
        var snap = JSON.parse(N0.status() || '{}');
        alreadyReady = (snap.state === 'ready');
      }
    } catch (e) { }
    if (alreadyReady) {
      onState('ready', '');
    } else {
      startScan();
    }
  }

  function hide(cb) {
    var el = document.getElementById('scanPage');
    if (!el) return;
    running = false; if (raf) cancelAnimationFrame(raf);
    el.classList.remove('show');
    setTimeout(function () { el.style.display = 'none'; if (cb) cb(); }, 400);
  }

  // 真实连接状态回调（由 app.js 的 state 事件转发）
  var entered = false;
  function onState(st, detail) {
    if (st === 'scanning') setPhase('scanning');
    else if (st === 'connecting' || st === 'discovering') setPhase('connecting');
    else if (st === 'ready') {
      setPhase('ready');
      if (!entered) {
        entered = true;
        setTimeout(function () {
          hide(function () {
            if (root.ZhijieSplash && typeof root.ZhijieSplash.showGuideOrMain === 'function') root.ZhijieSplash.showGuideOrMain();
          });
        }, 800);
      }
    } else if (st === 'error' || st === 'idle' || st === 'bt_off') setPhase(st, detail);
  }

  function init() {
    var el = document.getElementById('scanPage');
    if (!el) return;
    root.__zhijieScanPage = { onState: onState };
    var back = document.getElementById('scanBack');
    var retry = document.getElementById('scanRetry');
    if (back) back.addEventListener('click', function () { entered = false; hide(function () { if (root.ZhijiePair) root.ZhijiePair.show(); }); });
    if (retry) retry.addEventListener('click', function () { entered = false; startScan(); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else setTimeout(init, 0);

  root.ZhijieScan = { show: show, hide: hide };
})(typeof window !== 'undefined' ? window : globalThis);
