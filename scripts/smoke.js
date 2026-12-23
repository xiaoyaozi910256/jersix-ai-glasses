// 启动冒烟：本地静态服务拉取入口与全部本地资源，要求全 200；
// 并检查关键前端全局在源码中确有定义（无浏览器依赖，CI 可跑）。
const fs=require('fs'),path=require('path'),http=require('http');
const root=path.join(__dirname,'..','app','assets');
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.ico':'image/x-icon','.png':'image/png'};
const server=http.createServer((req,res)=>{
  const name=decodeURIComponent(req.url.split('?')[0]).replace(/^\//,'')||'index.html';
  const file=path.join(root,name);
  if(!file.startsWith(root)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);return res.end('nf');}
  res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'});
  fs.createReadStream(file).pipe(res);
});
function get(port,p){return new Promise((resolve,reject)=>{http.get({host:'127.0.0.1',port,path:'/'+p},r=>{let n=0;r.on('data',d=>n+=d.length);r.on('end',()=>resolve({status:r.statusCode,bytes:n}));}).on('error',reject);});}
(async()=>{
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const port=server.address().port; let fail=0;
  const files=fs.readdirSync(root).filter(f=>fs.statSync(path.join(root,f)).isFile());
  for(const f of files){ const r=await get(port,encodeURIComponent(f));
    if(r.status!==200||r.bytes===0){console.error('FAIL smoke',f,r);fail++;} }
  const all=files.filter(f=>f.endsWith('.js')).map(f=>fs.readFileSync(path.join(root,f),'utf8')).join('\n');
  for(const g of ['CaptureControls','TaskMachine','ZhijiePages','ZhijiePagesUI','ZhijieConnect','ZhijiePair','ZhijieScan'])
    if(!new RegExp(`((?:window|root)\\.${g}\\s*=|var ${g}\\b|let ${g}\\b|const ${g}\\b|function ${g}\\b|${g}\\s*=\\s*\\{)`).test(all)){
      console.error('FAIL global not defined',g);fail++;}
  server.close();
  if(fail){console.error('SMOKE_FAILED',fail);process.exit(1);}
  console.log(`SMOKE_OK ${files.length} resources 200, globals defined`);
})().catch(e=>{console.error(e);process.exit(1);});
