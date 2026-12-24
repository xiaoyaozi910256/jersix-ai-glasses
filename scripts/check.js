// 动态对账检查（npm test / CI）：资源、Native 桥接、版本、安全扫描。
// 任一文件读取/解析失败都判失败（不像 grep 管道可能误判通过）。
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
let fail = 0;
const err = m => { console.error('FAIL', m); fail++; };
function read(p){ try { return fs.readFileSync(path.join(root,p),'utf8'); } catch(e){ err(`read ${p}: ${e.message}`); return ''; } }
function walk(dir, exts){ const out=[]; for(const e of fs.readdirSync(path.join(root,dir),{withFileTypes:true})){
  const rel=dir+'/'+e.name; if(e.isDirectory()) out.push(...walk(rel,exts));
  else if(exts.some(x=>e.name.endsWith(x))) out.push(rel);} return out; }

// 1) 资源引用：src/href/url() + JS 字符串字面量（含变量拼接的尾段）
const assets = path.join(root,'app/assets');
const assetFiles = new Set(fs.readdirSync(assets));
for (const f of walk('app/assets',['.html','.js','.css'])) {
  const text = read(f); const refs = new Set();
  for (const m of text.matchAll(/(?:src|href)\s*=\s*\\?["']([^"'\\]+)\\?["']/g)) refs.add(m[1]);
  for (const m of text.matchAll(/url\(([^)]+)\)/g)) refs.add(m[1].replace(/["']/g,''));
  // 拼接引用如 'logo-' + x + '.svg' / `img/${n}.png`：取字面量尾段校验扩展名文件存在性线索
  for (const m of text.matchAll(/["'`]([A-Za-z0-9_.\/-]+\.(?:svg|png|ico|css|js|html|jpg|jpeg|webp))["'`]/g)) refs.add(m[1]);
  for (const r of refs) {
    if (/^(https?:|data:|#|mailto:|\/\/)/.test(r)) continue;
    const clean = r.split(/[?#]/)[0].replace(/^\.\//,'');
    if (!clean || clean.includes('${')) continue;
    const base = path.basename(clean);
    if (!assetFiles.has(base) && !fs.existsSync(path.join(assets,clean)))
      err(`missing resource ${clean} referenced by ${f}`);
  }
}

// 2) Native 动态对账：Java @JavascriptInterface 集合 vs 前端 Native.* 调用集合
const java = read('app/android/MainActivity.java');
const javaMethods = new Set([...java.matchAll(/@JavascriptInterface\s+public\s+[\w<>\[\]]+\s+(\w+)\s*\(/g)].map(m=>m[1]));
if (javaMethods.size < 50) err(`java bridge parse suspicious: ${javaMethods.size}`);
const called = new Map();
for (const f of walk('app/assets',['.js','.html'])) {
  const lines = read(f).split('\n');
  lines.forEach((line,i)=>{
    for (const m of line.matchAll(/\bNative\.(\w+)\s*\(/g)) {
      if (!called.has(m[1])) called.set(m[1],[]);
      called.get(m[1]).push({f,line:i+1,text:line,ctx:lines.slice(Math.max(0,i-3),i+1).join('\n')});
    }});
}
const missing = [...called.keys()].filter(m=>!javaMethods.has(m)).sort();
console.log('Native called', called.size, 'java', javaMethods.size, 'missing(guarded required)', missing.join(',')||'none');
for (const m of missing) for (const c of called.get(m)) {
  const guarded = new RegExp(`Native\\s*&&\\s*Native\\.${m}|!Native\\s*\\|\\|\\s*!Native\\.${m}|typeof\\s+Native\\.${m}|Native\\.${m}\\s*&&`).test(c.ctx);
  if (!guarded) err(`unguarded Native.${m} at ${c.f}:${c.line}: ${c.text.trim().slice(0,100)}`);
}

// 3) 版本一致 + AGP8 Manifest 无 package + 权限/明文/WebView 收紧
const pkg = JSON.parse(read('package.json')||'{}');
const manifest = read('app/android/AndroidManifest.xml');
const gradle = read('app/android/build.gradle');
const gv=(gradle.match(/versionName\s+'([^']+)'/)||[])[1], gc=(gradle.match(/versionCode\s+(\d+)/)||[])[1];
if (pkg.version!==gv) err(`versionName mismatch pkg=${pkg.version} gradle=${gv}`);
if (!gc) err('gradle versionCode missing');
if (/package\s*=/.test(manifest)) err('AndroidManifest package= conflicts with AGP8 namespace');
if (!/namespace\s+'ai\.aurora\.lens'/.test(gradle)) err('gradle namespace missing');
for (const p of ['READ_SMS','RECEIVE_SMS','READ_PHONE_STATE','ANSWER_PHONE_CALLS','READ_CONTACTS'])
  if (manifest.includes(p)) err(`sensitive permission still present ${p}`);
if (/usesCleartextTraffic="true"/.test(manifest)) err('usesCleartextTraffic true');
if (/setAllowUniversalAccessFromFileURLs\(true\)|setAllowFileAccessFromFileURLs\(true\)/.test(java)) err('WebView file URL access not tightened');
if (/apply false/.test(gradle)&&/android\s*\{/.test(gradle)) err('gradle apply false with android{}');

// 4) 安全扫描：app/admin/api/docs/README/scripts 全扫（读失败即失败）
// Specific identifiers (real domain / device MAC fragments) must not be
// committed to this public repo; pass them locally via CHECK_DENYLIST=a,b.
const denyList = (process.env.CHECK_DENYLIST || '').split(',').map(s => s.trim()).filter(Boolean);
// 防回归：硬编码 AppID/Key/Token/Secret/密码、Agora RTC Token、32 位十六进制 ID、
// 非零 MAC、云厂商密钥与私钥头。占位符（YOUR_* / test-* / example / 空串）放行。
const secretRes = [
  /sk-[A-Za-z0-9]{20,}/, /AKIA[0-9A-Z]{16}/, /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
  /\b007[A-Za-z0-9+/=_-]{40,}/,                       // Agora RTC Token 形态
  /["'][0-9a-fA-F]{32}["']/,                          // 32 位十六进制 App ID / Key
  /[Bb]earer\s+[A-Za-z0-9._-]{20,}/,
];
const assignRe = /(?:app[_-]?id|api[_-]?key|access[_-]?key|secret|token|password|passwd|security[_-]?code|jscode)\s*[:=]\s*["']([^"']{16,})["']/gi;
const macRe = /\b(?:[0-9A-Fa-f]{2}:){5}[0-9A-Fa-f]{2}\b/g;
const placeholder = v => /^(YOUR_|test-|example|demo|placeholder|changeme)/i.test(v) || v.includes('YOUR_');
function walkAll(dir){ const out=[]; for(const e of fs.readdirSync(path.join(root,dir),{withFileTypes:true})){
  if (e.name==='.git'||e.name==='screenshots'||e.name==='node_modules') continue;
  const rel=dir?dir+'/'+e.name:e.name;
  if(e.isDirectory()) out.push(...walkAll(rel));
  else if(/\.(js|html|css|java|xml|gradle|md|php|sql|json|ya?ml|svg|txt)$/.test(e.name)) out.push(rel);} return out; }
for (const f of walkAll('')) {
  const t=read(f);
  if (secretRes.some(re=>re.test(t)) || denyList.some(s => t.includes(s)))
    err(`secret/token pattern in ${f}`);
  for (const m of t.matchAll(assignRe)) if (!placeholder(m[1])) err(`hardcoded credential assignment in ${f}`);
  for (const m of t.matchAll(macRe)) if (m[0]!=='00:00:00:00:00:00') err(`non-zero MAC address in ${f}`);
}
// Agora 通话页必须保持占位符
const pagesJs = read('app/assets/pages.js');
if (!pagesJs.includes('id="callAppId" value="YOUR_AGORA_APP_ID"')) err('Agora App ID placeholder missing in pages.js');
if (!pagesJs.includes('>YOUR_AGORA_RTC_TOKEN</textarea>')) err('Agora RTC Token placeholder missing in pages.js');
// API 安全不变量
const api=read('api/index.php');
if (!/loginRate/.test(api)||/login_fails/.test(api)) err('admin login rate limit must be server-side store');
if (!/app_require_hmac/.test(api)) err('HMAC default-required missing');
if (!/invalid_phone|invalid_email/.test(api)) err('app_report contact validation missing');

// 5) HMAC 上报契约：客户端签名头/占位守卫 与 服务端验签 必须同时存在且算法一致
const appJs = read('app/assets/app.js');
for (const needle of ["'X-Timestamp'", "'X-Signature'", 'YOUR_HMAC_SECRET_HERE',
                      "jersixHmacSha256Hex(JERSIX_HMAC_SECRET, ts + '.' + body)"])
  if (!appJs.includes(needle)) err(`HMAC contract: app.js missing ${needle}`);
for (const needle of ['HTTP_X_TIMESTAMP', 'HTTP_X_SIGNATURE',
                      "hash_hmac('sha256',$ts.'.'.$raw", 'hmac_not_configured', 'bad_signature'])
  if (!api.includes(needle)) err(`HMAC contract: api/index.php missing ${needle}`);
if (!fs.existsSync(path.join(root,'docs/hmac-signing.md'))) err('docs/hmac-signing.md missing');
// 抽取客户端纯 JS 实现，与 Node crypto 对照（复刻 PHP hash_hmac 语义）
try {
  const block = appJs.split('/*HMAC-BEGIN*/')[1].split('/*HMAC-END*/')[0];
  const clientHmac = new Function(block + '; return jersixHmacSha256Hex;')();
  const crypto = require('crypto');
  const vectors = [
    ['test-secret', '1700000000.{"device_uuid":"demo","nickname":"眼镜"}',
     '7293209511e483ff30e9d9ecca3e495598ed48085ea76d0538326531ac7dee67'],
    ['k'.repeat(100), '1.', null],
    ['s', '999.{"a":1}', null],
    ['secret', '1700000000.', null],
  ];
  for (const [secret, msg, expected] of vectors) {
    const got = clientHmac(secret, msg);
    const want = expected || crypto.createHmac('sha256', secret).update(msg, 'utf8').digest('hex');
    if (got !== want) err(`HMAC vector mismatch msg=${msg.slice(0,40)} got=${got} want=${want}`);
  }
} catch (e) { err(`HMAC contract self-test failed: ${e.message}`); }

if (fail){ console.error(`CHECK_FAILED ${fail}`); process.exit(1); }
console.log('RESOURCES_OK BRIDGE_OK VERSION_OK SECURITY_OK HMAC_CONTRACT_OK');
