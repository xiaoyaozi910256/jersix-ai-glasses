// 资源引用 + 缺失桥接守卫 + 版本一致性检查（npm test / CI 共用）
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
let fail = 0;
const err = m => { console.error('FAIL', m); fail++; };

// 1) app/assets 本地资源引用必须存在（防 logo-mark.svg/favicon.ico 类 404）
const assets = path.join(root, 'app/assets');
for (const f of fs.readdirSync(assets).filter(f => /\.(html|js|css)$/.test(f))) {
  const text = fs.readFileSync(path.join(assets, f), 'utf8');
  const refs = new Set();
  for (const m of text.matchAll(/(?:src|href)\s*=\s*\\?["']([^"'\\]+)\\?["']/g)) refs.add(m[1]);
  for (const m of text.matchAll(/url\(([^)]+)\)/g)) refs.add(m[1].replace(/["']/g, ''));
  for (const r of refs) {
    if (/^(https?:|data:|#|mailto:|\/\/)/.test(r) || r.includes('${') || r.includes('+')) continue;
    const clean = r.split(/[?#]/)[0];
    if (!clean || !/\.[a-z0-9]+$/i.test(clean)) continue;
    if (!fs.existsSync(path.join(assets, clean))) err(`missing resource ${clean} referenced by app/assets/${f}`);
  }
}

// 2) 壳未含的 11 个 Native 方法：每个调用点必须有守卫
const missing = ['account','cancelAnswer','cloudDeviceUuid','cloudGet','cloudSet','listenHands','listenHandsCloud','openWebSource','speakLive','voiceAction','voiceOptions'];
const lines = fs.readFileSync(path.join(assets, 'app.js'), 'utf8').split('\n');
lines.forEach((line, i) => {
  for (const m of missing) {
    if (!new RegExp(`Native\\.${m}\\s*\\(`).test(line)) continue;
    const ctx = lines.slice(Math.max(0, i - 3), i + 1).join('\n');
    const guarded = new RegExp(`Native\\s*&&\\s*Native\\.${m}|!Native\\s*\\|\\|\\s*!Native\\.${m}|typeof\\s+Native\\.${m}`).test(ctx);
    if (!guarded) err(`unguarded Native.${m} call at app.js:${i + 1}: ${line.trim().slice(0, 100)}`);
  }
});

// 3) 版本一致：package.json = Manifest = build.gradle
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const manifest = fs.readFileSync(path.join(root, 'app/android/AndroidManifest.xml'), 'utf8');
const gradle = fs.readFileSync(path.join(root, 'app/android/build.gradle'), 'utf8');
const mv = (manifest.match(/versionName="([^"]+)"/) || [])[1];
const mc = (manifest.match(/versionCode="([^"]+)"/) || [])[1];
const gv = (gradle.match(/versionName\s+'([^']+)'/) || [])[1];
const gc = (gradle.match(/versionCode\s+(\d+)/) || [])[1];
if (!(pkg.version === mv && mv === gv)) err(`versionName mismatch pkg=${pkg.version} manifest=${mv} gradle=${gv}`);
if (mc !== gc) err(`versionCode mismatch manifest=${mc} gradle=${gc}`);
if (/apply false/.test(gradle) && /android\s*\{/.test(gradle)) err('build.gradle plugin apply false but android{} used');

if (fail) { console.error(`CHECK_FAILED ${fail}`); process.exit(1); }
console.log('RESOURCES_OK GUARDS_OK VERSION_OK');
