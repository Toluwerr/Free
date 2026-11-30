self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()));
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{
  const request=event.request;
  const url=new URL(request.url);
  if(url.origin!==self.location.origin||!url.href.startsWith(self.registration.scope)||request.method!=='GET')return;
  if(request.mode!=='navigate'&&request.destination!=='worker'&&!url.pathname.endsWith('/python-worker.js'))return;
  event.respondWith((async()=>{
    const response=await fetch(request,{cache:request.mode==='navigate'?'no-cache':'default'});
    if(response.type==='opaque'||response.type==='opaqueredirect'||response.status===0)return response;
    const headers=new Headers(response.headers);
    headers.set('Cross-Origin-Opener-Policy','same-origin');
    headers.set('Cross-Origin-Embedder-Policy','require-corp');
    return new Response(response.body,{status:response.status,statusText:response.statusText,headers});
  })());
});
