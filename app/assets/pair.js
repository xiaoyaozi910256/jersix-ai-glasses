/* 智界眼镜 v2.8 · 设备配对引导页（复刻 HeyCyan）
 * 点击「连接设备」后进入；文案走 i18n 体系，随 IP 定位自动切换国家语言。
 */
(function (root) {
  'use strict';

  function applyLang() {
    // 用当前 i18n 语言包重新翻译配对页（IP 定位结果已由 app.js 的 initLanguage 应用）
    try { if (root.ZhijieI18n) root.ZhijieI18n.localizeTree(document.getElementById('pairPage')); } catch (e) { }
  }

  // 全屏控制：配对页属于连接流程，保持沉浸式（隐藏状态栏/导航栏）
  function setFullscreen(on) {
    try {
      var N = root.ZhijieNative;
      if (N && typeof N.setImmersive === 'function') N.setImmersive(!!on);
    } catch (e) { }
  }

  function show() {
    var el = document.getElementById('pairPage');
    if (!el) return;
    applyLang();
    el.style.display = 'flex';
    // 延迟一拍进入全屏，避免被 app.js init 的 setImmersive(false) 覆盖
    setTimeout(function () { if (el.classList.contains('show')) setFullscreen(true); }, 60);
    requestAnimationFrame(function () { el.classList.add('show'); });
  }

  function hide(cb) {
    var el = document.getElementById('pairPage');
    if (!el) return;
    el.classList.remove('show');
    setTimeout(function () { el.style.display = 'none'; if (cb) cb(); }, 400);
  }

  function init() {
    var el = document.getElementById('pairPage');
    if (!el) return;
    var back = document.getElementById('pairBack');
    var next = document.getElementById('pairNext');
    if (back) back.addEventListener('click', function () {
      // 返回连接设备页
      hide(function () { if (root.ZhijieConnect) root.ZhijieConnect.show(); });
    });
    if (next) next.addEventListener('click', function () {
      // 下一步 → 设备搜索页（真实 3D 雷达扫描 + BLE 连接）
      hide(function () {
        if (root.ZhijieScan && typeof root.ZhijieScan.show === 'function') root.ZhijieScan.show();
      });
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else setTimeout(init, 0);

  root.ZhijiePair = { show: show, hide: hide };
})(typeof window !== 'undefined' ? window : globalThis);
