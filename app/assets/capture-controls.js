/* Local-only capture controls: never synchronize or upload automatically. */
(function (root) {
  'use strict';
  function intent(text) {
    const t = String(text || '').toLowerCase().replace(/[\s，。！？,.!?]/g, '');
    if (/^(停止|取消|结束)(自动拍摄|自动拍照|倒计时|拍摄)$/.test(t)) return 'stop';
    return /^(请|帮我|请帮我|麻烦)?(拍照|再拍一张|再拍一张照片|拍照识别|拍照识图|拍照看看|拍个照|拍张照|拍张照片|拍一张|拍一张照|拍一张照片|照一张|照个相|照相|来一张|takeaphoto|takeapicture)$/.test(t) ? 'photo' : null;
  }
  function create(env) {
    let timer = null, run = null, last = -Infinity, generation = 0;
    function render(message) { env.render(Object.assign({ active: !!run, message: message || '' }, run || {})); }
    function stop(message) { generation++; if (timer !== null) env.clear(timer); timer = null; run = null; render(message || '已停止 · 不会继续发送快门'); }
    function shoot(source) {
      const reason = env.blocked();
      if (reason) { render(reason); return false; }
      if (env.now() - last < 2500) { render('快门冷却中，请稍后再试'); return false; }
      try { if (env.shoot(source) === false) return false; }
      catch (e) { stop('快门发送失败，已停止'); return false; }
      last = env.now(); return true;
    }
    function start(delay, count) {
      delay = Number(delay); count = Number(count);
      if (![3, 5, 10, 15, 30, 60].includes(delay) || !Number.isInteger(count) || count < 1 || count > 10 || (count > 1 && delay < 5)) { render('拍摄参数无效'); return false; }
      stop();
      const reason = env.blocked(); if (reason) { render(reason); return false; }
      const token = generation;
      run = { delay: delay, count: count, sent: 0, seconds: delay, due: env.now() + delay * 1000 };
      function tick() {
        if (!run || token !== generation) return;
        const reason = env.blocked(); if (reason) { stop(reason + ' · 自动拍摄已停止'); return; }
        run.seconds = Math.max(0, Math.ceil((run.due - env.now()) / 1000));
        if (run.seconds === 0) {
          // No catch-up bursts after suspension or a long event-loop stall.
          if (env.now() - run.due > 2000) { stop('倒计时中断，已停止；请重新开始'); return; }
          if (!shoot('auto')) { stop('未发送快门，自动拍摄已停止'); return; }
          run.sent++;
          if (run.sent >= run.count) { const n = run.sent; stop('已请求拍摄 ' + n + ' 张 · 请手动同步确认成片'); return; }
          run.due = env.now() + delay * 1000; run.seconds = delay;
        }
        render('自动拍摄进行中 · 可随时停止');
        timer = env.set(tick, 200);
      }
      tick(); return true;
    }
    return { start: start, stop: stop, shoot: shoot, active: function () { return !!run; } };
  }
  const api = { intent: intent, create: create };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.CaptureControls = api;
})(typeof window !== 'undefined' ? window : globalThis);
