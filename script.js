(()=>{'use strict';
const $=s=>document.querySelector(s),list=$('#list'),feed=$('#feed'),view=$('#view'),end=$('#end');
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const link=(h,x,c)=>{const a=el('a',c,x);a.href=h;return a};
const date=t=>new Date(t).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});
let nextId='1',cat='',y=0,cleanup=[],job=0;

function art(seed,w,h,hue,face,t=0){const c=el('canvas');c.width=w;c.height=h;paint(c,seed,hue,face,t);return c}
function paint(c,seed,hue,face,t){const x=c.getContext('2d'),r=AX.rng(seed),w=c.width,h=c.height;
x.fillStyle=`hsl(${345+hue%25},55%,9%)`;x.fillRect(0,0,w,h);
for(let i=0;i<14;i++){x.fillStyle=`hsla(${i%4?340+hue%35:275},65%,${18+r()*35}%,.35)`;x.beginPath();x.arc((r()*w+t*(i+1)*3)%w,r()*h,r()*h/3+3,0,7);x.fill()}
if(face){const skin=`hsl(${18+hue%20},${30+hue%25}%,${28+hue%40}%)`;x.fillStyle=`hsl(${hue},35%,25%)`;x.beginPath();x.ellipse(w/2,h,w*.42,h*.3,0,0,7);x.fill();
x.fillStyle=skin;x.beginPath();x.ellipse(w/2,h*.46,w*(.2+r()*.07),h*.25,0,0,7);x.fill();
x.fillStyle=`hsl(${r()*40},30%,${5+r()*30}%)`;x.beginPath();x.ellipse(w/2,h*.3,w*(.24+r()*.09),h*(.09+r()*.07),0,0,7);x.fill();
x.fillStyle='#111';for(const s of[-1,1])x.fillRect(w/2+s*w*.09-2,h*.45,w*.05,h*.025);x.fillRect(w*.44,h*.59,w*.12,h*.015)}}

/* feed: 300 per batch, offscreen chunks are emptied */
function card(id){const p=AX.profile(id),a=link('#p/'+id,null,'card'),d=el('div');
d.append(el('b','',p.name),el('small','clip','@'+p.username),el('small','clip','ID '+id),el('small','clip',p.job+', '+p.location),el('small','clip',p.interests.join(', ')));
a.append(art('face'+id,128,160,p.hue,true),d);return a}
const seen=new IntersectionObserver(es=>{if(feed.hidden)return;for(const e of es){const c=e.target;
if(e.isIntersecting){if(!c.firstChild){c.append(...c.ids.map(card));c.style.height=''}}
else if(c.firstChild){c.style.height=c.offsetHeight+'px';c.replaceChildren()}}},{rootMargin:'900px'});
function batch(){const f=document.createDocumentFragment();let ids=[],n=0;
while(n<300){const id=nextId;nextId=AX.next(id);if(cat&&AX.profile(id).category!==cat)continue;ids.push(id);n++;
if(ids.length===30){const c=el('div','chunk');c.ids=ids;c.append(...ids.map(card));f.append(c);seen.observe(c);ids=[]}}
list.append(f)}
function more(){if(!feed.hidden&&end.getBoundingClientRect().top<innerHeight+1200)batch()}
new IntersectionObserver(e=>{if(e[0].isIntersecting)more()},{rootMargin:'1200px'}).observe(end);
let wait=0;addEventListener('scroll',()=>{if(!wait)wait=setTimeout(()=>{wait=0;more()},150)},{passive:true});
function reset(c){cat=c;nextId='1';seen.disconnect();list.replaceChildren();batch();
for(const b of $('#cats').children)b.classList.toggle('on',b.dataset.c===c)}
for(const c of['',...AX.cats]){const b=el('button','',c||'All profiles');b.dataset.c=c;b.onclick=()=>reset(c);$('#cats').append(b)}

let recent=[];try{recent=JSON.parse(localStorage.axRecent||'[]').filter(AX.profile)}catch{}
function drawRecent(){$('#recent').replaceChildren(...(recent.length?[el('small','','Recently opened')]:[]),...recent.map(i=>link('#p/'+i,AX.profile(i).name+(i.length>12?` (${i.length}-digit ID)`:' #'+i),'tag')))}

/* media */
let actx,playing;
function wav(post){const rate=11025,n=rate*post.duration,b=new DataView(new ArrayBuffer(44+n*2)),r=AX.rng('a'+post.key);
const str=(o,s)=>[...s].forEach((c,i)=>b.setUint8(o+i,c.charCodeAt(0)));str(0,'RIFF');b.setUint32(4,36+n*2,true);str(8,'WAVEfmt ');
[[16,16,4],[20,1,2],[22,1,2],[24,rate,4],[28,rate*2,4],[32,2,2],[34,16,2]].forEach(([o,v,s])=>s===4?b.setUint32(o,v,true):b.setUint16(o,v,true));str(36,'data');b.setUint32(40,n*2,true);
const notes=Array.from({length:post.duration*2},()=>110*2**([0,3,5,7,10,12,15,19][Math.floor(r()*8)]/12));
for(let i=0;i<n;i++){const t=i/rate,f=notes[Math.floor(t*2)],env=Math.min(1,(t*2%1)*30)*(1-t*2%1);
b.setInt16(44+i*2,9000*env*(Math.sin(6.283*f*t)+.4*Math.sin(12.566*f*t))+2500*Math.sin(345*t),true)}
return URL.createObjectURL(new Blob([b],{type:'audio/wav'}))}
function audio(post){const box=el('div'),c=el('canvas'),a=el('audio'),go=el('button','','Play audio'),msg=el('small','',`Synthesized piece, ${post.duration}s`);
c.width=600;c.height=130;a.controls=true;a.hidden=true;box.append(c,go,a,msg);let an,raf,url;
const draw=()=>{const x=c.getContext('2d'),f=new Uint8Array(an.frequencyBinCount),w=new Uint8Array(an.fftSize);an.getByteFrequencyData(f);an.getByteTimeDomainData(w);
x.clearRect(0,0,600,130);for(let i=0;i<64;i++){x.fillStyle=i%8?'#d0142c':'#7b4bb3';const h=f[i]/2;x.fillRect(i*9.4,130-h,7,h)}
x.strokeStyle='#eee';x.beginPath();for(let i=0;i<600;i++)x.lineTo(i,w[i]*.45-20);x.stroke();if(!a.paused)raf=requestAnimationFrame(draw)};
a.onplay=()=>{if(playing&&playing!==a)playing.pause();playing=a;
try{if(!an){actx=actx||new AudioContext();an=actx.createAnalyser();an.fftSize=1024;actx.createMediaElementSource(a).connect(an);an.connect(actx.destination)}actx.resume();draw()}catch{msg.textContent='Visualizer unavailable in this browser; audio still plays.'}};
a.onerror=()=>msg.textContent='This audio could not be loaded.';
go.onclick=()=>{msg.textContent='Preparing audio';setTimeout(()=>{url=a.src=wav(post);a.hidden=false;go.hidden=true;msg.textContent=`Synthesized piece, ${post.duration}s`;a.play().catch(()=>msg.textContent='Press play on the player.')},20)};
cleanup.push(()=>{a.pause();cancelAnimationFrame(raf);if(url)URL.revokeObjectURL(url)});return box}
function video(post,p){const box=el('div'),c=art(post.key,480,270,p.hue,false),b=el('button','','Play'),s=el('input'),l=el('small');
s.type='range';s.max=post.duration;s.step=.05;s.value=0;s.setAttribute('aria-label','Seek');let raf=0,t=0,last=0;
const show=()=>{paint(c,post.key,p.hue,false,t);s.value=t;l.textContent=`${t.toFixed(1)} / ${post.duration}.0 s, silent animated clip`};
const stop=()=>{cancelAnimationFrame(raf);raf=0;b.textContent='Play'};
const tick=n=>{t=Math.min(post.duration,t+(n-last)/1000);last=n;show();if(t<post.duration)raf=requestAnimationFrame(tick);else stop()};
b.onclick=()=>{if(raf)return stop();if(t>=post.duration)t=0;b.textContent='Pause';last=performance.now();raf=requestAnimationFrame(tick)};
s.oninput=()=>{t=+s.value;show()};show();box.append(c,b,s,l);cleanup.push(stop);return box}
function article(post,p){const a=el('article',post.type);a.append(el('small','',date(post.time)+', '+post.type+' post'),el('p','',post.text));
const m=post.type;if(m==='image'||m==='mixed'){const c=art(post.key+'i',480,300,p.hue,false);c.setAttribute('role','img');c.setAttribute('aria-label',post.desc);a.append(c)}
if(m==='video'||m==='mixed')a.append(video(post,p));if(m==='audio'||m==='mixed')a.append(audio(post));a.append(el('small','',post.desc));return a}

function profile(id){const p=AX.profile(id),posts=AX.posts(p),who=el('div','who'),d=el('div'),tl=el('div'),nav=el('nav');
d.append(el('h1','',p.name),el('small','','@'+p.username),el('small','','Exact ID: '+id),el('p','',p.bio),
el('small','',`${p.location}. Joined ${date(p.joined)}. ${p.category}.`),el('small','',`${p.followers} followers, ${p.following} following, ${posts.length} posts (simulated)`));
for(const t of p.interests)d.append(link('#s/'+t,'#'+t,'tag'));d.append(link('#s/'+p.category,'#'+p.category,'tag'));
who.append(art('face'+id,224,280,p.hue,true),d);
const fill=k=>{cleanup.splice(0).forEach(f=>f());tl.replaceChildren(...posts.filter(x=>!k||x.type===k).map(x=>article(x,p)));for(const b of nav.children)b.classList.toggle('on',b.dataset.k===k)};
for(const k of['','text','image','video','audio','mixed']){const b=el('button','',k||'all');b.dataset.k=k;b.onclick=()=>fill(k);nav.append(b)}
const back=el('button','','Back');back.onclick=()=>history.length>1?history.back():location.hash='';
const cv=art('cover'+id,1000,250,p.hue,false);cv.className='cover';view.append(back,cv,who,nav,tl);fill('');
recent=[id,...recent.filter(i=>i!==id)].slice(0,6);try{localStorage.axRecent=JSON.stringify(recent)}catch{}}

/* search: exact ID resolves directly; text scans IDs 1..LIMIT in slices */
const LIMIT=5000,norm=s=>s.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function search(q){view.append(el('h2','','Search: '+q));
if(/^\d+$/.test(q)){const p=AX.profile(q);view.append(el('p','',`Exact match for this ${q.length}-digit ID`),card(q));return}
const direct=q.match(/^@?[a-z]+\.[a-z]+\.(\d+)$/i);
if(direct&&AX.profile(direct[1]).username===q.replace('@','').toLowerCase()){view.append(card(direct[1]));return}
const words=norm(q).split(/[\s#@]+/).filter(Boolean),status=el('p'),ph=el('div'),oh=el('div');
view.append(status,el('h2','','Profiles'),ph,el('h2','','Posts'),oh);
const hit=s=>words.length&&words.every(w=>s.includes(w)),mine=++job,found=[[],[]];let i=0,id='1';const extra=recent.filter(x=>x.length>4||+x>LIMIT);
function show(){ /* best first: name matches, then others */
const top=found[0].sort((a,b)=>b[0]-a[0]).slice(0,30);ph.replaceChildren(...top.map(x=>card(x[1])));
oh.replaceChildren(...found[1].slice(0,30).map(([p,x])=>{const a=link('#p/'+p.id,null,'card'),d=el('div');d.append(el('b','',p.name),el('small','',x.text),el('small','',x.desc));a.append(d);return a}))}
function check(id){const p=AX.profile(id),name=norm(p.name+' '+p.username);
if(hit(norm([p.name,p.username,p.bio,p.category,p.location,...p.interests].join(' '))))found[0].push([hit(name)?1:0,id]);
if(found[1].length<30)for(const x of AX.posts(p))if(found[1].length<30&&hit(norm(x.text+' '+x.desc)))found[1].push([p,x])}
(function step(){if(mine!==job)return;while(extra.length)check(extra.pop());
for(let k=0;k<250&&i<LIMIT;k++,i++){check(id);id=AX.next(id)}
const done=i>=LIMIT;status.textContent=done?`Searched IDs 1 to ${LIMIT} and your recent profiles: ${found[0].length} profile matches${found[0].length||found[1].length?'':'. Nothing matched; try one word, such as astronomy.'}`:`Searching, ${i} of ${LIMIT}`;
if(done||i===250)show();if(!done)setTimeout(step)})()}

function route(){job++;cleanup.splice(0).forEach(f=>f());let h=location.hash.slice(1);
if(!feed.hidden)y=scrollY;const u=new URLSearchParams(location.search).get('id');if(!h&&u&&AX.profile(u))h='p/'+u;
const k=h.slice(0,2);let v=h.slice(2);try{v=decodeURIComponent(v)}catch{}
const isP=k==='p/'&&AX.profile(v),isS=k==='s/'&&v;view.replaceChildren();feed.hidden=!!(isP||isS);view.hidden=!feed.hidden;
if(isP)profile(v);else if(isS)search(v);else if(k==='p/'){feed.hidden=true;view.hidden=false;view.append(el('p','','Profile IDs contain digits only.'),link('#','Back to discovery','tag'))}else drawRecent();
if(isS)$('#q').value=v;scrollTo(0,feed.hidden?0:y)}
$('#f').onsubmit=e=>{e.preventDefault();const q=$('#q').value.trim();if(!q)return;const h='#s/'+encodeURIComponent(q);if(location.hash===h)route();else location.hash=h};
$('.logo').onclick=()=>{if(location.search)history.replaceState(null,'',location.pathname)};
history.scrollRestoration='manual';addEventListener('hashchange',route);batch();route()})();
