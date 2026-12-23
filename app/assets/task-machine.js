/* TaskMachine — 有限状态机内核（v2.19.0）
 * 设计目标：状态机是任务执行的“权威控制层”，不是描述性文档。
 * 原则：
 *   1. 状态是唯一真相源（single source of truth）；外部只能读，不能写。
 *   2. 所有状态变更只能经 dispatch(event, payload)；没有直接改状态的后门。
 *   3. 转移表定义合法 (from, event)；未定义或 guard 拒绝 = 非法转移，内核拒绝并记录。
 *   4. UI 只订阅 onChange 渲染，是状态的只读投影。
 *   5. 异步回调（wifi/cmd/ai）只能 dispatch 事件，不能绕过内核改状态。
 *
 * 对外 API：
 *   new TaskMachine({ id, initial, context, transitions, onTransition })
 *   .state() 当前状态  .context() 上下文快照  .can(event) 事件是否合法
 *   .dispatch(event, payload) -> {ok, from, to, reason}
 *   .setContext(patch) 更新上下文（不触发转移）
 *   .onChange(fn) / .offChange(fn) 订阅
 *   .history() 转移历史（审计/诊断）  .reset() 复位到 initial
 */
(function (root) {
  'use strict';
  function TaskMachine(cfg) {
    cfg = cfg || {};
    this.id = cfg.id || 'machine';
    this.initial = cfg.initial || 'idle';
    this._state = this.initial;
    this.initialContext = Object.assign({}, cfg.context || {});
    this._context = Object.assign({}, this.initialContext);
    this._transitions = cfg.transitions || [];
    this._onTransition = cfg.onTransition || null;
    this._listeners = [];
    this._history = [];
    this._maxHistory = cfg.maxHistory || 100;
    // 建立 (from,event) 索引，重复定义时后定义覆盖前定义
    this._index = {};
    var self = this;
    this._transitions.forEach(function (t) {
      self._index[t.from + '|' + t.event] = t;
    });
  }

  TaskMachine.prototype.state = function () { return this._state; };

  TaskMachine.prototype.context = function () {
    return Object.assign({}, this._context);
  };

  TaskMachine.prototype.can = function (event) {
    var t = this._index[this._state + '|' + event];
    if (!t) return false;
    if (typeof t.guard === 'function' && !t.guard(this._context, this._state)) return false;
    return true;
  };

  TaskMachine.prototype.dispatch = function (event, payload) {
    var key = this._state + '|' + event;
    var t = this._index[key];
    var from = this._state;
    if (!t) {
      var reason = 'no-transition';
      this._record(from, event, null, reason, payload);
      this._log('REJECT [' + this.id + '] ' + from + ' --' + event + '--> (无此转移)');
      return { ok: false, from: from, to: from, reason: reason };
    }
    if (typeof t.guard === 'function') {
      var pass = false;
      try { pass = !!t.guard(this._context, from, payload); } catch (e) { pass = false; }
      if (!pass) {
        this._record(from, event, t.to, 'guard', payload);
        this._log('REJECT [' + this.id + '] ' + from + ' --' + event + '--> ' + t.to + ' (guard 拒绝)');
        return { ok: false, from: from, to: from, reason: 'guard' };
      }
    }
    // 执行 action（副作用），action 可变上下文；action 抛错则中止转移
    if (typeof t.action === 'function') {
      try { t.action(this._context, payload || {}, from, t.to); }
      catch (e) {
        this._record(from, event, t.to, 'action-error', payload);
        this._log('ERROR [' + this.id + '] action 抛出异常: ' + (e && e.message ? e.message : e));
        return { ok: false, from: from, to: from, reason: 'action-error' };
      }
    }
    var to = t.to;
    this._state = to;
    this._record(from, event, to, 'ok', payload);
    this._log('OK [' + this.id + '] ' + from + ' --' + event + '--> ' + to);
    if (typeof this._onTransition === 'function') {
      try { this._onTransition(from, to, event, this._context, payload || {}); } catch (e) { /* 不因回调异常破坏状态 */ }
    }
    this._emit(from, to, event);
    return { ok: true, from: from, to: to, reason: 'ok' };
  };

  TaskMachine.prototype.setContext = function (patch) {
    Object.assign(this._context, patch || {});
    // 上下文变化触发重绘（不改状态）
    this._emit(this._state, this._state, '@context');
  };

  TaskMachine.prototype.onChange = function (fn) {
    if (typeof fn === 'function') this._listeners.push(fn);
    return this;
  };
  TaskMachine.prototype.offChange = function (fn) {
    this._listeners = this._listeners.filter(function (f) { return f !== fn; });
    return this;
  };
  TaskMachine.prototype._emit = function (from, to, event) {
    var ctx = this.context();
    this._listeners.slice().forEach(function (fn) {
      try { fn(to, from, event, ctx); } catch (e) { /* 渲染异常不影响状态机 */ }
    });
  };

  TaskMachine.prototype.history = function () { return this._history.slice(); };
  TaskMachine.prototype._record = function (from, event, to, reason, payload) {
    this._history.push({ ts: Date.now(), from: from, event: event, to: to, reason: reason, payload: safePayload(payload) });
    if (this._history.length > this._maxHistory) this._history.shift();
  };
  TaskMachine.prototype.reset = function () {
    var from = this._state;
    this._state = this.initial;
    this._context = Object.assign({}, this.initialContext || {});
    this._emit(from, this.initial, '@reset');
    return this;
  };
  TaskMachine.prototype._log = function (msg) {
    if (root.console && root.console.log) { try { root.console.log(msg); } catch (e) { } }
  };

  function safePayload(p) {
    if (p == null) return null;
    try {
      var s = JSON.stringify(p);
      return s.length > 200 ? s.slice(0, 200) + '…' : p;
    } catch (e) { return '[unserializable]'; }
  }

  root.TaskMachine = TaskMachine;
})(typeof window !== 'undefined' ? window : this);
