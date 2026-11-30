const RUNTIME_CACHE='python-workspace-runtime-0.28.3-v1';
const runtimeFiles=new Set(['pyodide.js','pyodide.mjs','pyodide.asm.js','pyodide.asm.wasm','python_stdlib.zip','pyodide-lock.json']);
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()));
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));

async function isolatedResponse(request){
  const requestHeaders=new Headers(request.headers);
  requestHeaders.delete('If-Modified-Since');
  requestHeaders.delete('If-None-Match');
  const response=await fetch(request,{headers:requestHeaders,cache:'no-store'});
  if(response.type==='opaque'||response.type==='opaqueredirect'||response.status===0)return response;
  const headers=new Headers(response.headers);
  headers.set('Cross-Origin-Opener-Policy','same-origin');
  headers.set('Cross-Origin-Embedder-Policy','require-corp');
  const body=[204,205,304].includes(response.status)?null:response.body;
  return new Response(body,{status:response.status,statusText:response.statusText,headers});
}
async function runtimeResponse(request){
  let cache;
  try{
    cache=await caches.open(RUNTIME_CACHE);
    const stored=await cache.match(request);
    if(stored)return stored;
  }catch{}
  const response=await fetch(request);
  if(cache&&response.status===200&&response.type!=='opaque'){
    try{await cache.put(request,response.clone());}catch{}
  }
  return response;
}
self.addEventListener('fetch',event=>{
  const request=event.request;
  const url=new URL(request.url);
  if(url.origin!==self.location.origin||!url.href.startsWith(self.registration.scope)||request.method!=='GET')return;
  const runtime=new URL('runtime/0.28.3/',self.registration.scope);
  if(url.href.startsWith(runtime.href)&&runtimeFiles.has(url.href.slice(runtime.href.length))&&!request.headers.has('Range')){
    event.respondWith(runtimeResponse(request));return;
  }
  if(request.mode==='navigate'||request.destination==='worker'||url.pathname.endsWith('/python-worker.js')||url.pathname.endsWith('/analysis-worker.js'))event.respondWith(isolatedResponse(request));
});
