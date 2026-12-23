<?php
// JERSIX Glasses API v1 - App device data (step 1)
// Config lives outside web root if possible: ../server/api-config.php (web access denied by server rules / not in docroot listing)
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
$cfgFile = __DIR__ . '/../server/api-config.php';
if (!is_file($cfgFile)) { http_response_code(503); echo json_encode(['ok'=>false,'error'=>'api_not_configured']); exit; }
$cfg = require $cfgFile;
session_name('jersix_admin');
session_set_cookie_params(['httponly'=>true,'samesite'=>'Lax','secure'=>(!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS']!=='off')]);
session_start();
function out($d,$c=200){http_response_code($c);echo json_encode($d,JSON_UNESCAPED_UNICODE);exit;}
function body(){ $r=file_get_contents('php://input'); $j=json_decode($r?:'',true); return is_array($j)?$j:$_POST; }
function db($cfg){ static $pdo=null; if($pdo) return $pdo;
  $pdo=new PDO('mysql:host='.$cfg['db_host'].';dbname='.$cfg['db_name'].';charset=utf8mb4',$cfg['db_user'],$cfg['db_pass'],
    [PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION,PDO::ATTR_DEFAULT_FETCH_MODE=>PDO::FETCH_ASSOC]);
  return $pdo; }
function needAdmin(){ if(empty($_SESSION['admin'])) out(['ok'=>false,'error'=>'unauthorized'],401); }
function verifySecret($stored,$plain){ if(!$stored) return false; if(str_starts_with($stored,'$2y$')||str_starts_with($stored,'$argon2')) return password_verify($plain,$stored); return hash_equals($stored,hash('sha256',$plain)); } // legacy sha256 accepted for migration; new configs should use password_hash()
function needApp($cfg){ $k=$_SERVER['HTTP_X_APP_KEY']??''; if(!$k || !verifySecret($cfg['app_key_hash'],$k)) out(['ok'=>false,'error'=>'bad_app_key'],401);
  // 签名规范 docs/hmac-signing.md：X-Signature=HMAC-SHA256(secret, X-Timestamp.'.'.原始请求体) 小写hex，窗口300秒。
  // HMAC 默认强制（app_require_hmac 缺省 true）：未配 secret 直接 503，迫使部署者配置；
  // 仅迁移期可显式设 false（共享静态 Key 泄漏即可伪造上报，见 README 轮换说明）。
  $requireHmac=$cfg['app_require_hmac']??true;
  if($requireHmac && (empty($cfg['app_hmac_secret']) || str_starts_with((string)$cfg['app_hmac_secret'],'replace_')))
    out(['ok'=>false,'error'=>'hmac_not_configured'],503);
  if($requireHmac && !empty($cfg['app_hmac_secret'])){ $ts=(int)($_SERVER['HTTP_X_TIMESTAMP']??0); $sig=$_SERVER['HTTP_X_SIGNATURE']??''; $raw=file_get_contents('php://input')?:'';
    if(abs(time()-$ts)>300 || !hash_equals(hash_hmac('sha256',$ts.'.'.$raw,$cfg['app_hmac_secret']),$sig)) out(['ok'=>false,'error'=>'bad_signature'],401); } }
// 服务端登录限流：按 IP+账号存文件（Web 根外 server/），清 cookie 不能绕过。
function loginRateFile(){ return __DIR__.'/../server/login-attempts.json'; }
function loginRateLoad(){ $f=loginRateFile(); if(!is_file($f)) return []; $j=json_decode((string)file_get_contents($f),true); return is_array($j)?$j:[]; }
function loginRateSave($d){ $f=loginRateFile(); $dir=dirname($f); if(!is_dir($dir)) @mkdir($dir,0700,true);
  $fp=@fopen($f,'c+'); if(!$fp) return; flock($fp,LOCK_EX); ftruncate($fp,0); rewind($fp);
  fwrite($fp,json_encode($d)); fflush($fp); flock($fp,LOCK_UN); fclose($fp); @chmod($f,0600); }
function loginRateKey(){ return hash('sha256',($_SERVER['REMOTE_ADDR']??'unknown').'|admin'); }
function uuid4(){ $d=random_bytes(16); $d[6]=chr(ord($d[6])&0x0f|0x40); $d[8]=chr(ord($d[8])&0x3f|0x80);
  return vsprintf('%s%s-%s-%s-%s-%s%s%s',str_split(bin2hex($d),4)); }
$action=$_GET['action']??'health';
try{
 if($action==='health'){ $n=db($cfg)->query("SELECT COUNT(*) c FROM information_schema.tables WHERE table_schema=DATABASE()")->fetch();
   out(['ok'=>true,'service'=>'jersix-api','version'=>1,'tables'=>(int)$n['c'],'time'=>date('c')]); }
 if($action==='admin_login'){ $b=body();
   $now=time(); $rk=loginRateKey(); $all=loginRateLoad();
   foreach($all as $k=>$v){ $all[$k]=array_values(array_filter((array)$v,fn($x)=>$x>$now-900)); if(!$all[$k]) unset($all[$k]); }
   if(count($all[$rk]??[])>=5){ loginRateSave($all); out(['ok'=>false,'error'=>'too_many_attempts_try_later'],429); }
   if(!verifySecret($cfg['admin_password_hash'],(string)($b['password']??''))){ $all[$rk][]=$now; loginRateSave($all); out(['ok'=>false,'error'=>'bad_password'],401); }
   unset($all[$rk]); loginRateSave($all); session_regenerate_id(true); $_SESSION['admin']=1; out(['ok'=>true]); }
 if($action==='admin_logout'){ $_SESSION=[]; session_destroy(); out(['ok'=>true]); }
 if($action==='overview'){ needAdmin(); $p=db($cfg);
   $q=function($s)use($p){return (int)$p->query($s)->fetch()['c'];};
   out(['ok'=>true,'data'=>[
     'users'=>$q("SELECT COUNT(*) c FROM users WHERE status='active'"),
     'users_today'=>$q("SELECT COUNT(*) c FROM users WHERE DATE(created_at)=CURDATE()"),
     'glasses'=>$q("SELECT COUNT(*) c FROM glasses_devices"),
     'glasses_online'=>$q("SELECT COUNT(*) c FROM glasses_devices WHERE last_seen_at>=NOW()-INTERVAL 15 MINUTE"),
     'bindings'=>$q("SELECT COUNT(*) c FROM device_bindings WHERE unbound_at IS NULL"),
     'phones'=>$q("SELECT COUNT(*) c FROM phone_devices"),
     'phones_online'=>$q("SELECT COUNT(*) c FROM phone_devices WHERE last_seen_at>=NOW()-INTERVAL 15 MINUTE"),
     'low_battery'=>$q("SELECT COUNT(*) c FROM glasses_devices WHERE battery_percent IS NOT NULL AND battery_percent<20"),
     'ai_calls'=>$q("SELECT COUNT(*) c FROM ai_usage_logs"),
     'orders'=>$q("SELECT COUNT(*) c FROM orders"),
   ]]); }
 if($action==='users'){ needAdmin(); $p=db($cfg); $q='%'.trim($_GET['q']??'').'%';
   $st=$p->prepare("SELECT u.id,u.uuid,u.nickname,u.phone,u.email,u.status,u.last_login_at,u.created_at,
     (SELECT CONCAT_WS(' ',pd.brand,pd.model) FROM phone_devices pd WHERE pd.user_id=u.id ORDER BY pd.last_seen_at DESC LIMIT 1) phone_device,
     (SELECT pd.platform FROM phone_devices pd WHERE pd.user_id=u.id ORDER BY pd.last_seen_at DESC LIMIT 1) platform,
     (SELECT pd.app_version FROM phone_devices pd WHERE pd.user_id=u.id ORDER BY pd.last_seen_at DESC LIMIT 1) app_version,
     (SELECT pd.last_seen_at FROM phone_devices pd WHERE pd.user_id=u.id ORDER BY pd.last_seen_at DESC LIMIT 1) phone_last_seen,
     (SELECT g.ble_name FROM device_bindings b JOIN glasses_devices g ON g.id=b.glasses_id WHERE b.user_id=u.id AND b.unbound_at IS NULL ORDER BY b.bound_at DESC LIMIT 1) glasses_name,
     (SELECT g.serial_number FROM device_bindings b JOIN glasses_devices g ON g.id=b.glasses_id WHERE b.user_id=u.id AND b.unbound_at IS NULL ORDER BY b.bound_at DESC LIMIT 1) glasses_serial
     FROM users u WHERE COALESCE(u.nickname,'') LIKE ? OR COALESCE(u.phone,'') LIKE ? OR COALESCE(u.email,'') LIKE ? ORDER BY u.id DESC LIMIT 200");
   $st->execute([$q,$q,$q]); $rows=$st->fetchAll();
   foreach($rows as &$r){ if($r['phone']) $r['phone']=substr($r['phone'],0,3).'****'.substr($r['phone'],-4); }
   out(['ok'=>true,'data'=>$rows]); }
 if($action==='devices'){ needAdmin(); $p=db($cfg); $q='%'.trim($_GET['q']??'').'%';
   $st=$p->prepare("SELECT g.id,g.serial_number,g.mac_address,g.ble_name,g.model,g.hardware_version,g.firmware_version,
     g.battery_percent,g.storage_total_mb,g.storage_used_mb,g.status,g.last_seen_at,
     u.nickname owner_name,u.phone owner_phone,pd.brand phone_brand,pd.model phone_model,pd.platform,pd.app_version
     FROM glasses_devices g
     LEFT JOIN device_bindings b ON b.glasses_id=g.id AND b.unbound_at IS NULL
     LEFT JOIN users u ON u.id=b.user_id
     LEFT JOIN phone_devices pd ON pd.id=b.phone_device_id
     WHERE COALESCE(g.serial_number,'') LIKE ? OR COALESCE(g.ble_name,'') LIKE ? OR COALESCE(u.nickname,'') LIKE ? ORDER BY g.last_seen_at DESC,g.id DESC LIMIT 200");
   $st->execute([$q,$q,$q]); $rows=$st->fetchAll();
   foreach($rows as &$r){ if($r['owner_phone']) $r['owner_phone']=substr($r['owner_phone'],0,3).'****'.substr($r['owner_phone'],-4);
     $r['online']=$r['last_seen_at'] && strtotime($r['last_seen_at'])>=time()-900; }
   out(['ok'=>true,'data'=>$rows]); }
 if($action==='app_report' || $action==='app_heartbeat'){ needApp($cfg); $b=body(); $p=db($cfg);
   $phone=trim((string)($b['phone']??'')); $email=trim((string)($b['email']??''));
   if($phone!=='' && !preg_match('/^\+?[0-9]{7,15}$/',$phone)) out(['ok'=>false,'error'=>'invalid_phone'],422);
   if($email!=='' && !filter_var($email,FILTER_VALIDATE_EMAIL)) out(['ok'=>false,'error'=>'invalid_email'],422);
   foreach(['device_uuid','glasses_serial','serial_number','mac_address','nickname','model','ble_name','locale','brand','os_version','app_version','glasses_model','hardware_version','firmware_version','color'] as $f) if(isset($b[$f]) && strlen((string)$b[$f])>128) out(['ok'=>false,'error'=>'field_too_long'],422);
   if(($phone!==''||$email!=='') && trim((string)($b['device_uuid']??''))==='') out(['ok'=>false,'error'=>'device_uuid_required_with_contact'],422);
   if(isset($b['battery_percent']) && ((int)$b['battery_percent']<0||(int)$b['battery_percent']>100)) out(['ok'=>false,'error'=>'invalid_battery'],422);
   foreach(['storage_total_mb','storage_used_mb','screen_width','screen_height'] as $f) if(isset($b[$f]) && (int)$b[$f]<0) out(['ok'=>false,'error'=>'invalid_number'],422);
   if(!empty($b['mac_address']) && strlen(preg_replace('/[^0-9A-Fa-f]/','',(string)$b['mac_address']))!==12) out(['ok'=>false,'error'=>'invalid_mac'],422);
   $deviceUuid=trim((string)($b['device_uuid']??'')); $serial=trim((string)($b['glasses_serial']??($b['serial_number']??'')));
   // MAC fallback: glasses often have no serial; normalize MAC (uppercase, colon) and use as serial identity.
   $macRaw=strtoupper(trim((string)($b['mac_address']??'')));
   $macHex=preg_replace('/[^0-9A-F]/','',$macRaw);
   $macNorm=(strlen($macHex)===12)?implode(':',str_split($macHex,2)):'';
   if($serial==='' && $macNorm!=='') $serial=$macNorm;
   if($deviceUuid==='' && $serial==='') out(['ok'=>false,'error'=>'device_uuid_or_glasses_serial_required'],422);
   $p->beginTransaction();
   // user: by phone/email, else create guest tied to device
   $user=null;
   if($phone!==''){ $s=$p->prepare("SELECT * FROM users WHERE phone=?"); $s->execute([$phone]); $user=$s->fetch()?:null; }
   if(!$user && $email!==''){ $s=$p->prepare("SELECT * FROM users WHERE email=?"); $s->execute([$email]); $user=$s->fetch()?:null; }
   if(!$user && $deviceUuid!==''){ $s=$p->prepare("SELECT u.* FROM users u JOIN phone_devices pd ON pd.user_id=u.id WHERE pd.device_uuid=? ORDER BY pd.last_seen_at DESC LIMIT 1"); $s->execute([$deviceUuid]); $user=$s->fetch()?:null; }
   // Guest identity is device_uuid only. Never merge by IP/model/screen (shared NAT would cross accounts).
   if(!$user){ $s=$p->prepare("INSERT INTO users(uuid,phone,email,nickname,locale,last_login_at,last_login_ip) VALUES(?,?,?,?,?,NOW(),?)");
     $s->execute([uuid4(),$phone?:null,$email?:null,trim((string)($b['nickname']??''))?:null,(string)($b['locale']??'zh-CN'),$_SERVER['REMOTE_ADDR']??null]);
     $uid=(int)$p->lastInsertId(); }
   else { $uid=(int)$user['id'];
     $p->prepare("UPDATE users SET nickname=COALESCE(NULLIF(?,''),nickname),last_login_at=NOW(),last_login_ip=? WHERE id=?")
       ->execute([trim((string)($b['nickname']??'')),$_SERVER['REMOTE_ADDR']??null,$uid]); }
   $phoneId=null;
   if($deviceUuid!==''){ $platform=in_array($b['platform']??'',['android','ios','harmony'],true)?$b['platform']:'android';
     $p->prepare("INSERT INTO phone_devices(user_id,platform,brand,model,os_version,app_version,device_uuid,push_token,screen_width,screen_height,last_seen_at)
       VALUES(?,?,?,?,?,?,?,?,?,?,NOW()) ON DUPLICATE KEY UPDATE platform=VALUES(platform),brand=VALUES(brand),model=VALUES(model),
       os_version=VALUES(os_version),app_version=VALUES(app_version),push_token=VALUES(push_token),
       screen_width=VALUES(screen_width),screen_height=VALUES(screen_height),last_seen_at=NOW()")
       ->execute([$uid,$platform,$b['brand']??null,$b['model']??null,$b['os_version']??null,$b['app_version']??null,$deviceUuid,
         $b['push_token']??null,isset($b['screen_width'])?(int)$b['screen_width']:null,isset($b['screen_height'])?(int)$b['screen_height']:null]);
     $s=$p->prepare("SELECT id FROM phone_devices WHERE user_id=? AND device_uuid=?"); $s->execute([$uid,$deviceUuid]); $phoneId=(int)$s->fetch()['id']; }
   $glassesId=null;
   if($serial!==''){ $p->prepare("INSERT INTO glasses_devices(serial_number,mac_address,ble_name,model,hardware_version,firmware_version,color,battery_percent,storage_total_mb,storage_used_mb,status,last_seen_at)
       VALUES(?,?,?,?,?,?,?,?,?,?,'bound',NOW()) ON DUPLICATE KEY UPDATE mac_address=COALESCE(VALUES(mac_address),mac_address),ble_name=COALESCE(NULLIF(VALUES(ble_name),''),ble_name),
       model=COALESCE(NULLIF(VALUES(model),''),model),hardware_version=COALESCE(NULLIF(VALUES(hardware_version),''),hardware_version),firmware_version=COALESCE(NULLIF(VALUES(firmware_version),''),firmware_version),
       battery_percent=COALESCE(VALUES(battery_percent),battery_percent),storage_total_mb=COALESCE(VALUES(storage_total_mb),storage_total_mb),storage_used_mb=COALESCE(VALUES(storage_used_mb),storage_used_mb),
       status='bound',last_seen_at=NOW()")
       ->execute([$serial,($macNorm!==''?$macNorm:($b['mac_address']??null)),$b['ble_name']??null,$b['glasses_model']??'AIMB-G2pro',$b['hardware_version']??null,
         $b['firmware_version']??null,$b['color']??null,isset($b['battery_percent'])?(int)$b['battery_percent']:null,
         isset($b['storage_total_mb'])?(int)$b['storage_total_mb']:null,isset($b['storage_used_mb'])?(int)$b['storage_used_mb']:null]);
     $s=$p->prepare("SELECT id FROM glasses_devices WHERE serial_number=?"); $s->execute([$serial]); $glassesId=(int)$s->fetch()['id'];
     // one active binding per glasses: close others, upsert current
     $p->prepare("UPDATE device_bindings SET unbound_at=DATE_ADD(NOW(),INTERVAL id MICROSECOND) WHERE glasses_id=? AND unbound_at IS NULL AND user_id<>?")->execute([$glassesId,$uid]);
     $s=$p->prepare("SELECT id FROM device_bindings WHERE glasses_id=? AND user_id=? AND unbound_at IS NULL"); $s->execute([$glassesId,$uid]);
     if($row=$s->fetch()) $p->prepare("UPDATE device_bindings SET phone_device_id=? WHERE id=?")->execute([$phoneId,$row['id']]);
     else $p->prepare("INSERT INTO device_bindings(user_id,glasses_id,phone_device_id) VALUES(?,?,?)")->execute([$uid,$glassesId,$phoneId]); }
   $p->commit();
   out(['ok'=>true,'data'=>['user_id'=>$uid,'phone_device_id'=>$phoneId,'glasses_id'=>$glassesId,'reported_at'=>date('c')]]); }
 out(['ok'=>false,'error'=>'unknown_action'],404);
}catch(Throwable $e){ if(isset($p)&&$p->inTransaction())$p->rollBack();
  error_log('jersix-api: '.$e->getMessage()); out(['ok'=>false,'error'=>'server_error'],500); }
