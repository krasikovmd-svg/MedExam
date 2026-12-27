const CORE='medexam-core-v070-deb99efebc',MEDIA='medexam-media-v04',files=["media/100764-0.jpeg", "media/100772-0.png", "media/100778-0.png", "media/103887-0.jpg", "media/103910-0.jpg", "media/106266.png", "media/106278.png", "media/106444.png", "media/106452.png", "media/106455.png", "media/106469.png", "media/108338-0.jpeg", "media/108342-0.jpeg", "media/108452-0.png", "media/108893-0.png", "media/108900-0.png", "media/109332-0.jpeg", "media/109349-0.jpeg", "media/109365-0.jpeg", "media/109449-0.jpg", "media/110016.png", "media/110050.png", "media/110061.png", "media/110085.png", "media/110088.png", "media/110251-0.jpg", "media/110940-0.jpg", "media/110951-0.jpg", "media/111083-0.png", "media/111452-0.jpeg", "media/114143-0.jpeg", "media/114154-0.jpeg", "media/114158-0.jpeg", "media/114416-0.jpeg", "media/116480-0.jpg", "media/117579-0.jpeg", "media/117579-0.mov", "media/117583-0.png", "media/117584-0.png", "media/117586-0.png", "media/118326.png", "media/118327.png", "media/118328.png", "media/118329.png", "media/118330.png", "media/118331.png", "media/118335.png", "media/118342.png", "media/118345.png", "media/118346.png", "media/118347.png", "media/118349.png", "media/118352.png", "media/36267-0.png", "media/36292-0.png", "media/53383-0.jpg", "media/54878-0.jpg", "media/54931-0.jpg", "media/55096-0.jpg", "media/61140-0.jpg", "media/61143-0.jpg", "media/71635-0.png", "media/71655-0.png", "media/71676-0.png", "media/71681-0.png", "media/71689-0.png", "media/71692-0.png", "media/71696-0.png", "media/71702-0.png", "media/71818-0.png", "media/71905-0.png", "media/71917-0.png", "media/74043-0.png", "media/75718-0.png", "media/75722-0.png", "media/75734-0.png", "media/75737-0.png", "media/75742-0.png", "media/75788-0.png", "media/75793-0.png", "media/75795-0.png", "media/75806-0.png", "media/75808-0.png", "media/75872-0.png", "media/75875-0.png", "media/75876-0.png", "media/75878-0.png", "media/75880-0.png", "media/75884-0.png", "media/75886-0.png", "media/77465-0.png", "media/77468-0.png", "media/82644.png", "media/82648.png", "media/83270_0.png", "media/83270_1.png", "media/83332.png", "media/83405.png", "media/83529.png", "media/89052-0.png", "media/89065-0.png", "media/89075-0.png", "media/89112-0.png", "media/89205-0.png", "media/90700-0.jpeg", "media/90700-0.png", "media/90852-0.jpeg", "media/90852-0.png", "media/90854-0.jpeg", "media/90854-0.png", "media/90856-0.jpeg", "media/90856-0.png", "media/92352-0.jpg", "media/92358-0.jpg", "media/93085-0.jpg", "media/93097-0.jpg", "media/93212-0.jpg", "media/93221-0.jpg", "media/93235-0.jpg", "media/93798-0.jpeg", "media/94561-0.jpg", "media/94602-0.jpg", "media/94763-0.png", "media/94773-0.png", "media/96853-0.jpg", "media/96865-0.jpg", "media/96898-0.jpg", "media/97399-0.jpg", "media/98119-0.png", "media/99205.png"];
const core=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./AiR_stations.pdf','./AiR_cards.pdf'];
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const store=await caches.open(CORE);
 const page=await fetch('./index.html',{cache:'reload'});
 if(!page.ok||!(await page.clone().text()).includes('MedExam-build-deb99efebc'))throw Error('Обновление публикуется');
 await store.put('./index.html',page.clone());await store.put('./',page);
 await store.addAll(core.slice(2).map(p=>new Request(new URL(p,self.registration.scope),{cache:'reload'})));
 await self.skipWaiting()
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(let k of await caches.keys())if(k.startsWith('medexam-core-')&&k!==CORE)await caches.delete(k);
 await self.clients.claim()
})()));
async function serve(r){
 const url=new URL(r.url),scope=self.registration.scope,media=url.href.startsWith(scope+'media/');
 const c=await caches.open(media?MEDIA:CORE),hit=await c.match(r,{ignoreSearch:true});
 if(hit){
 const range=r.headers.get('range');
 if(range){
 const match=/^bytes=(\d+)-(\d*)$/i.exec(range);
 if(match){const bytes=await hit.arrayBuffer(),a=Number(match[1]),b=match[2]?Math.min(+match[2],bytes.byteLength-1):bytes.byteLength-1;
 if(a>b)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+bytes.byteLength}});
 return new Response(bytes.slice(a,b+1),{status:206,headers:{'Accept-Ranges':'bytes','Content-Type':hit.headers.get('Content-Type')||'application/octet-stream','Content-Range':'bytes '+a+'-'+b+'/'+bytes.byteLength,'Content-Length':String(b-a+1)}})}
 }
 return hit
 }
 try{return await fetch(r)}catch(e){if(!media&&r.mode==='navigate')return await c.match('./index.html');throw e}
}
self.addEventListener('fetch',e=>{if(e.request.method==='GET'&&e.request.url.startsWith(self.registration.scope))e.respondWith(serve(e.request))});
self.addEventListener('message',e=>{
 if(e.data!=='media'&&e.data!=='check')return;
 e.waitUntil((async()=>{
 let c=await caches.open(MEDIA),ok=0,i=0;
 for(let f of files){try{if(await c.match(f))ok++;else if(e.data==='media'){await c.add(f);ok++}}catch(err){}
 i++;if(e.data==='media'&&i%8===0)e.source.postMessage({busy:true,message:'Загрузка медиа · '+i+' из '+files.length})}
 e.source.postMessage({busy:false,message:'База и станции доступны офлайн. Медиа на устройстве · '+ok+' из '+files.length+(ok<files.length?' . Недостающие файлы можно загрузить.':'')})
 })())
});
