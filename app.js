{
const $=i=>document.getElementById(i),esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const preview=!!window.TRBL_PLAYER;
channels.push({name:'AFTER DARK'});
const names=['Main','Pop','Rock','Indie','Country','Retro','R&B','Hip hop','Latin','DJx','Afrobeats','After Dark','Holiday'],slugs=['main','pop','rock','indie','country','retro','rnb','hip-hop','latin','djx','afrobeats','after-dark','holiday'],AD=11,HOL=12;
// TRBL: Holiday is on from Dec 23 through Dec 27 (each viewer's own time). It sits right after Main while it's on.
const holOn=()=>{const t=Date.now();return (lineups[HOL]||[]).length>0&&t>=new Date(2026,11,23)&&t<new Date(2026,11,28)},VIS=[0,...(holOn()?[HOL]:[]),1,2,3,4,5,6,7,8,9,10,AD];
videos.forEach(v=>v.key=v.a+' — '+v.s);
const epoch=Date.UTC(2026,0,1),isLate=()=>{const d=new Date,m=d.getHours()*60+d.getMinutes();return m>=1379||m<300};
// Shared schedule: everyone on a channel is at the same point in the same song.
// Each time a channel's playlist comes around again it is reshuffled. The shuffle is
// worked out from the channel and loop number, so every viewer still sees the same thing.
const artistsOf=i=>videos[i].a.toLowerCase().split(/, | & | and | x /),clash=(i,j)=>artistsOf(i).some(n=>artistsOf(j).includes(n));
const loops={};function base(ch,c){const key=ch+':'+c;if(loops[key])return loops[key];let best=null,bad=1e9;for(let t=0;t<8&&bad;t++){const o=build(ch,c,t),b=o.reduce((n,v,i)=>n+(i&&clash(v,o[i-1])?1:0),0);if(b<bad){bad=b;best=o}}if(Object.keys(loops).length>80)for(const k in loops)delete loops[k];return loops[key]=best}
function build(ch,c,t){let x=(Math.imul(ch+1,2654435761)^Math.imul(c,40503)^Math.imul(t,97))>>>0;const rnd=()=>{x=(x+0x6D2B79F5)>>>0;let t=Math.imul(x^x>>>15,x|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296};
  const pool=slot(ch,c);for(let i=pool.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}
  // spread artists out: try to keep the last two videos clear of the same artist
  const out=[];while(pool.length){let n=-1;for(const g of[2,1,0]){n=pool.findIndex(v=>!out.slice(-g||out.length).some(w=>g&&clash(v,w)));if(n>=0)break}out.push(pool.splice(n,1)[0])}
  return out}
// The first video of a loop also steers clear of the last one before it. Only the start moves, so each loop still ends the same way.
function order(ch,c){const l=base(ch,c).slice(),p=base(ch,c-1).at(-1);if(l.length>1&&clash(l[0],p)){const k=l.findIndex((v,n)=>n>0&&(n<l.length-1||l.length<4)&&!clash(v,p)&&!clash(v,l[1])&&!clash(l[0],l[n-1]===l[0]?l[1]:l[n-1])&&(n+1>=l.length||!clash(l[0],l[n+1])));if(k>0)[l[0],l[k]]=[l[k],l[0]]}return l}
// Main has one Britney Spears spot. Her videos take turns in it, one per loop, so a loop's length depends on whose turn it is.
const ROT=typeof rotate!=='undefined'?rotate:[],rotN=ROT.length;
function slot(ch,c){const l=lineups[ch].slice();if(ch===0&&rotN){const k=l.indexOf(ROT[0]);if(k>=0)l[k]=ROT[((c%rotN)+rotN)%rotN]}return l}
function loopLen(ch,c){return slot(ch,c).reduce((n,i)=>n+videos[i].duration,0)}
function onAir(ch,now=Date.now()){const t=Math.floor((now-epoch)/1000);let c,r;if(ch===0&&rotN){const L=[...Array(rotN)].map((_,k)=>loopLen(0,k)),S=L.reduce((a,b)=>a+b,0),s=Math.floor(t/S);r=t-s*S;let k=0;while(r>=L[k]){r-=L[k];k++}c=s*rotN+k}else{const T=loopLen(ch,0);c=Math.floor(t/T);r=t-c*T}const l=order(ch,c);for(let k=0;k<l.length;k++){const v=videos[l[k]];if(r<v.duration)return{v,k,c,l,at:r,left:v.duration-r,next:videos[k+1<l.length?l[k+1]:order(ch,c+1)[0]]};r-=v.duration}}

const S={ch:0,k:0,one:null,p:null,muted:true,paused:false,behind:false,played:false,err:0,gen:0,tried:false};
const I={play:'<path d="M8 5l11 7-11 7z" fill="currentColor"/>',pause:'<path d="M8 5v14M16 5v14"/>',on:'<path d="M4 9v6h4l5 4V5L8 9zM16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11"/>',off:'<path d="M4 9v6h4l5 4V5L8 9zM17 10l4 4M21 10l-4 4"/>',in:'<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',out:'<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>'};
// Small icon buttons. The label is read out by screen readers and shown as a tooltip.
function icon(id,k,label,text){const b=$(id);if(b.dataset.k===k)return;b.dataset.k=k;b.title=label;b.setAttribute('aria-label',label);b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+I[k]+'</svg>'+(text?label:'')}
const lead=a=>String(a).split(/\s+(?:feat\.?|ft\.?|featuring|x|with)\s+/i)[0].trim()||a;const cur=()=>S.one||videos[S.l[S.k]],say=t=>$('status').textContent=t;
const search=q=>`<a class="pill" target="_blank" rel="noopener" href="https://open.spotify.com/search/${encodeURIComponent(q)}">Spotify</a><a class="pill" target="_blank" rel="noopener" href="https://music.apple.com/us/search?term=${encodeURIComponent(q)}">Apple Music</a>`;
let finds=[],fmeta={};try{finds=JSON.parse(localStorage.getItem('trbl-finds')||'[]');fmeta=JSON.parse(localStorage.getItem('trbl-fmeta')||'{}')}catch{}
function toggle(k){if(finds.includes(k)){finds=finds.filter(x=>x!==k);delete fmeta[k]}else{finds=[k,...finds];fmeta[k]={c:S.ch,t:Date.now(),d:!k.includes(' — ')}}try{localStorage.setItem('trbl-finds',JSON.stringify(finds));localStorage.setItem('trbl-fmeta',JSON.stringify(fmeta))}catch{}drawFinds();info();history6()}
function when(t){const d=new Date(t),n=new Date(),day=86400000,a=new Date(n.getFullYear(),n.getMonth(),n.getDate()).getTime();return t>=a?'today':t>=a-day?'yesterday':d.toLocaleDateString([],{month:'short',day:'numeric'})}
function drawFinds(){$('fc').textContent=finds.length;$('copy').hidden=!finds.length;$('flist').innerHTML=finds.map(f=>{const[a,s]=f.split(' — '),m=fmeta[f],q=encodeURIComponent(f.replace(' — ',' ')),from=m?(m.d?' · Go-deeper pick from TRBL: ':' · Saved from TRBL: ')+names[m.c]+' · '+when(m.t):'';return `<div class="li"><div><b>${esc(s||a)}</b><span>${esc((s?a:'Artist')+from)}</span></div><div class="lk2"><a class="pill" target="_blank" rel="noopener" href="https://open.spotify.com/search/${q}">Spotify</a><a class="pill" target="_blank" rel="noopener" href="https://music.apple.com/us/search?term=${q}">Apple Music</a><button data-save="${esc(f)}" aria-label="Remove ${esc(f)}">Remove</button></div></div>`}).join('')||'<p class="sub">Nothing yet. Press Save when something grabs you.</p>'}
// Night colors come on from 10:59 PM to 5am, or whenever someone is on After Dark.
// Holiday colors (with snow) only show while someone is watching TRBL: Holiday, at any hour.
const HOLS=['Snowed in with the TRBL.','Home for the holidays. TV on.','Merry everything.','Cozy mode: on.','Last Christmas, this Christmas, every Christmas.'];
// The status changes every hour, with the time of day, or when someone taps it.
let tap=0;function status(){const hol=holOn()&&S.ch===HOL,late=!hol&&(isLate()||S.ch===AD);document.body.classList.toggle('night',late);document.body.classList.toggle('holiday',hol);document.querySelector('meta[name=theme-color]').content=late?'#0d0726':hol?'#071a12':'#0e0408';const h=new Date().getHours(),l=hol?HOLS:STATUSES[late?'late':h<12?'morning':h<17?'afternoon':'evening'],t=l[(Math.floor(Date.now()/36e5)+tap)%l.length];if($('line').textContent!==t)$('line').textContent=t}
$('tag').onclick=()=>{tap++;status()};
function info(){const v=cur();status();tuned();drawRx();nowEv();spec();document.querySelectorAll('#remote .was').forEach(b=>{if(+b.dataset.ch===S.ch)b.classList.remove('was')});$('chn').textContent=names[S.ch];$('chan').textContent='TRBL: '+names[S.ch]+(S.one?', featured':'');$('song').textContent=v.s;$('artist').textContent=v.a;$('fss').textContent=v.s;$('fsa').textContent=v.a;$('note').textContent=v.n;const on=finds.includes(v.key);$('save').textContent=on?'Saved':'Save this song';
  $('deep').innerHTML=v.d.map((n,i)=>`<li><button data-name="${esc(n)}">${esc(n)}<small>${['Close match','Further out','Deep cut'][i]}</small></button></li>`).join('');
  icon('play',S.paused?'play':'pause',S.paused?'Play':'Pause');icon('snd',S.muted?'off':'on',S.muted?'Turn sound on':'Mute',S.muted);$('snd').classList.toggle('hot',S.muted);$('golive').hidden=!S.one&&!S.behind;
  document.querySelectorAll('[data-ch]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.ch===S.ch))}
function load(id,at){S.gen++;S.played=false;S.paused=false;info();S.p?.loadVideoById?.({videoId:id,startSeconds:at});const g=S.gen;setTimeout(()=>{if(g===S.gen&&!S.played&&!S.paused&&S.p?.getPlayerState?.()===5)S.p.playVideo()},1500)}
function tune(ch,hash=true){S.land=Date.now();try{localStorage.setItem('trbl-last',slugs[ch])}catch{}if($('wb'))$('wb').hidden=true;S.peek=false;S.ch=ch;S.one=null;S.behind=false;S.err=0;const a=onAir(ch);S.k=a.k;S.l=a.l;S.c=a.c;load(a.v.id,a.at);history6();if(hash)history.replaceState(null,'','#channel-'+slugs[ch])}
function advance(){if(S.one)return tune(S.ch);if(S.ch===HOL&&!holOn())return tune(0);if(S.ch===AD&&!isLate()&&!preview&&!S.peek)return tune(0);if(++S.k>=S.l.length){S.c++;S.l=order(S.ch,S.c);S.k=0}load(cur().id,0);history6()}
// Sneak a look: before 10:59 PM, After Dark plays for 90 seconds, then the TV goes back to Main.
let peekT;function peek(){clearTimeout(peekT);tune(AD);S.peek=true;history6();up();say('Sneak peek: 90 seconds of After Dark. It opens for real at 10:59 PM.');peekT=setTimeout(()=>{if(S.ch===AD&&!isLate()){S.peek=false;tune(0);say('That was a taste. After Dark opens at 10:59 PM.')}},90000)}
function feature(v,ch){S.ch=ch;S.one=v;S.behind=false;load(v.id,0);history6();up()}
const up=()=>$('live').scrollIntoView();

// Some phones still refuse, for example in Low Power Mode. Then Play joins the channel live.
function held(){S.paused=S.held=true;info();say('Your phone paused autoplay (Low Power Mode does this). Tap anywhere to start.');if(!held.on){held.on=1;const go=e=>{if(!S.held||e.target.closest('a,button,input,textarea,select,dialog'))return;removeEventListener('pointerup',go,true);held.on=0;S.held=false;tune(S.ch)};addEventListener('pointerup',go,true)}}
let api;const yt=()=>preview?Promise.resolve(TRBL_PLAYER):window.YT?.Player?Promise.resolve(YT.Player):api||=new Promise((ok,no)=>{const bad=()=>{api=null;no()},t=setTimeout(bad,15000);window.onYouTubeIframeAPIReady=()=>{clearTimeout(t);ok(YT.Player)};const s=document.createElement('script');s.src='https://www.youtube.com/iframe_api';s.onerror=()=>{clearTimeout(t);bad()};document.head.append(s)});
function connect(){$('retry').hidden=true;say('Connecting…');yt().then(P=>{const a=onAir(S.ch);new P('player',{host:'https://www.youtube-nocookie.com',width:'100%',height:'100%',videoId:a.v.id,
  // Browsers only let a video start by itself when it is muted, so the first play is always muted.
  // controls:0 is YouTube's own setting for hiding its control bar. The player stays clickable and nothing covers it, as its rules require.
  playerVars:{autoplay:1,...(S.muted?{mute:1}:{}),controls:0,iv_load_policy:3,...(S.cc?{cc_load_policy:1}:{}),playsinline:1,rel:0,origin:location.origin,start:a.at},events:{
  onReady(e){S.p=e.target;window.trblReady&&trblReady();for(const b of['play','snd','cc'])$(b).disabled=false;if(S.muted)S.p.mute();if(S.keep!=null){const t=S.keep;S.keep=null;load(cur().id,t)}else S.one?load(S.one.id,0):tune(S.ch,false);setTimeout(()=>{if(S.p===e.target&&!S.played&&!S.paused&&[-1,2,5].includes(S.p.getPlayerState?.()))held()},4000)},
  onStateChange(e){if(e.data===1){if(!S.cc)try{S.p.unloadModule?.('captions')}catch{} // YouTube can turn captions on by itself for muted videos
    S.played=true;S.err=0;S.paused=S.held=false;say(preview?'Preview: animated stand-ins play here. Your own site plays the real videos from YouTube.':'');info()}if(e.data===2){S.paused=true;S.behind=true;info()}if(e.data===0&&S.played){S.played=false;advance()}},
  onAutoplayBlocked(){if(!S.tried){S.tried=S.muted=true;S.p?.mute();S.p?.playVideo();info()}else held()},
  onError(){if(++S.err>=lineups[S.ch].length){S.err=0;return say('This channel is unavailable in your browser or region. Try another.')}say('That video is unavailable here. Moving on…');const g=S.gen;setTimeout(()=>g===S.gen&&advance(),1500)}}})}).catch(()=>{say('The video service could not connect.');$('retry').hidden=false})}
// Captions: YouTube only takes this setting when the player starts, so the player restarts at the same spot.
try{S.cc=localStorage.getItem('trbl-cc')==='1'}catch{}
const ccUI=()=>{$('cc').setAttribute('aria-pressed',!!S.cc);$('cc').title=S.cc?'Turn captions off':'Turn captions on'};ccUI();
$('cc').onclick=()=>{S.cc=!S.cc;try{localStorage.setItem('trbl-cc',S.cc?'1':'0')}catch{}ccUI();for(const b of['play','snd','cc'])$(b).disabled=true;S.gen++;S.keep=S.p.getCurrentTime?.()||0;const p=S.p;S.p=null;p.destroy();connect()};
$('retry').onclick=connect;$('play').onclick=()=>S.held?(S.held=false,tune(S.ch)):S.paused?S.p.playVideo():S.p.pauseVideo();$('snd').onclick=()=>{S.muted=!S.muted;S.muted?S.p.mute():S.p.unMute();info();if(!preview)say('')};$('golive').onclick=()=>tune(S.ch);$('save').onclick=()=>toggle(cur().key);
async function copy(b,t){const o=b.textContent;try{await navigator.clipboard.writeText(t);b.textContent='Copied'}catch{say(t)}setTimeout(()=>b.textContent=o,1600)}
$('link').onclick=e=>copy(e.target,(preview?'https://trbl.tv/':location.href.split('#')[0])+'#channel-'+slugs[S.ch]);$('copy').onclick=e=>copy(e.target,finds.join('\n'));

$('remote').innerHTML=VIS.map(i=>`<button data-ch="${i}"${i===HOL?' class="spec"':''}>${esc(names[i])}</button>`).join('')+'<button class="hold" id="rand">Surprise me</button>';
const face={a:'<circle cx="60" cy="60" r="34"/><path d="M60 4v14M60 102v14M4 60h14M102 60h14M20 20l10 10M90 90l10 10M20 100l10-10M90 30l10-10"/>',b:'<path d="M60 104C10 70 8 26 38 24c14 0 22 14 22 14s8-14 22-14c30 2 28 46-22 80zM62 40L50 60l18 8-10 20"/>',c:'<path d="M8 76h104M22 76l10-26h56l10 26v20H22zM36 96v10M84 96v10M34 62h12M74 62h12"/>',d:'<path d="M24 78V46M42 96V24M60 108V12M78 92V30M96 76V46"/>',e:'<rect x="10" y="28" width="100" height="66" rx="16"/><circle cx="40" cy="60" r="12"/><circle cx="80" cy="60" r="12"/><path d="M34 94l8-12h36l8 12"/>',f:'<path d="M84 84A42 42 0 1 1 58 16a34 34 0 0 0 42 48 42 42 0 0 1-16 20z"/><path d="M84 14h20L84 36h20"/>'};
const NIGHT=['#ff6fc8', '#d9a8ff', '#8fd3ff', '#ff3da0', '#a66bff', '#c9d4ff'],HOLI=['#ff3b4e','#ffd36b','#5fd68f','#ff7a5c','#9fe7c0','#ffe9b8'];
const M=[['I need to dance',[8,10],'#ff6f91','a'],['I’m not over it',[6,4],'#ffb3c4','b'],['Windows down',[3,2],'#ffc247','c'],['Turn it up',[2,7],'#ff3d3d','d'],['Take me back',[5],'#ff8a3d','e'],['Can’t sleep',[9,3],'#ffe3c9','f']];
$('mrow').innerHTML=M.map((m,i)=>`<button class="mood" data-mood="${i}" title="${m[1].map(c=>esc(names[c])).join(' or ')}" style="--c:${m[2]};--n:${NIGHT[i]};--h:${HOLI[i]}"><svg viewBox="0 0 120 120" fill="none" stroke="#1d0209" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${face[m[3]]}</svg>${m[0]}</button>`).join('');

const why={};lineups.slice(1,11).forEach((l,c)=>l.forEach(i=>videos[i].d.forEach((n,lv)=>{(why[n]||={v:videos[i],c:c+1,lv})})));
// Names you should know: 10 at a time, reshuffled every hour (everyone sees the same 10 that hour).
let fil=0,wallHr=-1;function wall(){wallHr=Math.floor(Date.now()/36e5);$('fil').innerHTML=['Mixed',...names.slice(1,11)].map((n,i)=>`<button data-fil="${i}" aria-pressed="${i===fil}">${esc(n)}</button>`).join('');const on=new Set(videos.flatMap(v=>v.a.toLowerCase().split(/, | & /))),all=Object.keys(why).filter(n=>!on.has(n.toLowerCase())).sort(),pool=fil?all.filter(n=>why[n].c===fil):all;let x=(Math.imul(wallHr,2654435761)^Math.imul(fil+1,40503))>>>0;const rnd=()=>{x=(x+0x6D2B79F5)>>>0;let t=x;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296};const a=pool.slice();for(let k=a.length-1;k>0;k--){const r=Math.floor(rnd()*(k+1));[a[k],a[r]]=[a[r],a[k]]}let pick=a.slice(0,10);if(!fil){const seen=new Set,mix=[];for(const n of a){if(mix.length>=10)break;if(!seen.has(why[n].c)||seen.size>=10){seen.add(why[n].c);mix.push(n)}}pick=mix}$('wall').innerHTML=pick.map(n=>`<button data-name="${esc(n)}">${esc(n)}</button>`).join('')}

let sig='';function guide(){const A=[];VIS.forEach(i=>{A[i]=onAir(i)});const k=VIS.map(i=>A[i].c+'.'+A[i].k).join()+isLate();if(k!==sig){sig=k;$('rows').innerHTML=VIS.map(i=>{const a=A[i],shut=i===AD&&!isLate();return `<button class="g" data-ch="${i}" aria-pressed="${i===S.ch}"><span class="c">${esc(names[i])}</span><span class="s">${shut?'Opens at 10:59 PM':esc(a.v.a+' — '+a.v.s)}<span class="bar"${shut?' hidden':''}><i></i></span></span><span class="n">${shut?'10:59 PM to 5am, your time':'Next: '+esc(a.next.a+' — '+a.next.s)}</span><span class="t"></span></button>`}).join('')}
  document.querySelectorAll('.g').forEach(r=>{const i=+r.dataset.ch,a=A[i];r.querySelector('i').style.width=a.at/a.v.duration*100+'%';r.querySelector('.t').textContent=i===AD&&!isLate()?'':Math.max(1,Math.round(a.left/60))+' min left'});
  const d=new Date,m=(1379-d.getHours()*60-d.getMinutes()+1440)%1440;$('adwhen').textContent=isLate()?'You’re in TRBL now. On until 5am.':'Starts in '+(m>=60?Math.floor(m/60)+' hr ':'')+m%60+' min';$('adgo').textContent=isLate()?'Go After Dark':'Sneak a look'}
function history6(){$('pch').textContent='TRBL: '+names[S.ch];let t=Date.now(),h='';const shut=S.ch===AD&&!isLate()&&!preview&&!S.peek;for(let i=0;i<6&&!shut;i++){const a=onAir(S.ch,t);t-=(a.at+1)*1000;const b=onAir(S.ch,t),st=t-b.at*1000;h+=`<div class="li"><div><b>${esc(b.v.s)}</b><span>${esc(b.v.a)}, ${new Date(st).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})}</span></div><button data-save="${esc(b.v.key)}">${finds.includes(b.v.key)?'Saved':'Save'}</button></div>`;t=st+1000}$('past').innerHTML=h}
// Featured: artists with 2027 (69th) Grammy nominations.
const F=['raye','olivia-dean','bruno-mars','olivia-rodrigo','taylor-swift','ariana-grande','tame-impala-dracula','lainey-wilson-2027','victoria-monet'];
$('post').innerHTML=F.map((s,i)=>{const a=artists.find(x=>x.slug===s);return `<button data-art="${i}"><img src="${a.img||`${s}.jpg`}" alt="${esc(a.name)}" loading="lazy" onerror="if(this.src.includes('maxres'))this.src=this.src.replace('maxresdefault','hqdefault')" onload="if(this.naturalWidth<200&&this.src.includes('maxres'))this.src=this.src.replace('maxresdefault','hqdefault')"><span>${esc(a.name)}<small>Watch ${esc(a.track)}</small></span></button>`}).join('');
for(const[id,d]of[['pl',-1],['pr',1]])$(id).onclick=()=>$('post').scrollBy({left:d*500,behavior:'smooth'});

const dlg=$('dlg');let res=false;function who(n){const w=why[n];$('dt').textContent=n;$('dn').textContent=w?`Recommended because ${w.v.a} plays on TRBL: ${names[w.c]}. This one’s a ${['close match','step further out','deep cut'][w.lv]}.`:'A TRBL pick.';$('db').innerHTML=search(n)+`<button class="hot" data-save="${esc(n)}">${finds.includes(n)?'Remove from finds':'Save to finds'}</button>`+(w?`<button data-ch="${w.c}">Hear ${esc(w.v.a)}’s channel</button>`:'')+'<button data-x>Close</button>';if(!dlg.open){res=S.p&&!S.paused;if(res)S.p.pauseVideo();dlg.showModal()}}
dlg.addEventListener('close',()=>{if(res)S.p.playVideo();res=false});dlg.onclick=e=>{if(e.target===dlg)dlg.close()};
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.ch){const c=+d.ch;if(dlg.open){res=false;dlg.close()}if(c===HOL&&!holOn())return;if(c===AD&&!isLate()&&!preview)return $('shows').scrollIntoView();tune(c);if(!b.closest('#remote'))up()}
  else if(d.save){toggle(d.save);if(dlg.open)who($('dt').textContent)}else if(d.name)who(d.name);else if('x'in d)(b.closest('dialog')||dlg).close();
  else if(d.fil){fil=+d.fil;wall();document.querySelector(`[data-fil="${fil}"]`).focus()}
  else if(d.mood){const o=M[d.mood][1];tune(o[Math.floor(Math.random()*o.length)]);up()}
  else if(d.art){const a=artists.find(x=>x.slug===F[d.art]);feature(videos.find(v=>v.id===a.video),a.channel)}
  else if(b.id==='rand'){let c;do c=1+Math.floor(Math.random()*10);while(c===S.ch);tune(c)}
  else if(b.id==='adgo'){if(isLate()||preview){tune(AD);up()}else{peek()}}});
const st=$('stage');let big=false;const isBig=()=>big||document.fullscreenElement===st;function sync(){st.classList.toggle('big',isBig());document.body.classList.toggle('full',big);icon('full',isBig()?'out':'in',isBig()?'Exit full screen':'Full screen')}
$('full').onclick=async()=>{if(big){big=false;return sync()}if(document.fullscreenElement)return document.exitFullscreen();try{await st.requestFullscreen()}catch{big=true;sync()}};document.addEventListener('fullscreenchange',sync);
// "Watch on TV" steps. Opens by itself from a link ending in #tv.
const tvd=$('tvd'),site=preview?'trbl.tv':location.host+location.pathname.replace(/index\.html$|\/$/g,''),TV={
iPhone:[['Put your phone and TV on the same Wi-Fi.','Swipe down from the top right corner of your phone.','Tap <b>Screen Mirroring</b>, then pick your TV.','Come back here, tap <b>Go full screen</b> and turn your phone sideways.'],'<b>TV not on the list?</b> It needs AirPlay, so look for AirPlay in your TV’s settings and turn it on. <b>Picture won’t turn?</b> Turn off the rotation lock.'],
Android:[['Put your phone and TV on the same Wi-Fi.','Swipe down from the top of your phone.','Tap <b>Cast</b>, <b>Screen Cast</b> or <b>Smart View</b>, then pick your TV.','Come back here, tap <b>Go full screen</b> and turn your phone sideways.'],'<b>Can’t find the button?</b> The name changes by phone. Search your settings for “cast”. <b>Picture won’t turn?</b> Turn on auto-rotate.'],
Mac:[['Put your Mac and TV on the same Wi-Fi.','Click <b>Control Center</b> at the top right of your screen.','Click <b>Screen Mirroring</b>, then pick your TV.','Come back here and click <b>Go full screen</b>.'],'<b>TV not on the list?</b> Turn on AirPlay in your TV’s settings. If your TV has Chromecast instead, use the PC steps in Chrome. <b>No sound on the TV?</b> Open Control Center, click Sound and pick your TV.'],
PC:[['Open this page in <b>Chrome</b>, on the same Wi-Fi as your TV.','Click the three dots at the top right.','Choose <b>Cast, save, and share</b>, then <b>Cast</b>, and pick your TV.','Click <b>Go full screen</b> here.'],'<b>TV not on the list?</b> It needs Chromecast or Google Cast. An HDMI cable from your computer to your TV works too.'],
'TV browser':[['Open the web browser on your TV.','Go to <b>'+esc(site)+'</b>','Pick a channel and select <b>Go full screen</b>.'],'<b>No browser on your TV?</b> Use your phone or computer instead.']};
let tvr=false,tvlive=false;function tvtab(k){$('tvt').innerHTML=Object.keys(TV).map(n=>`<button data-tv="${n}" aria-pressed="${n===k}">${n}</button>`).join('');$('tvs').innerHTML=TV[k][0].map(t=>`<li><span>${t}</span></li>`).join('');$('tvp').innerHTML=TV[k][1]}
function tvopen(){const u=navigator.userAgent;tvtab(/TV|Tizen|Web0S|AFT/.test(u)?'TV browser':/iPhone|iPad|iPod/.test(u)||/Mac/.test(u)&&navigator.maxTouchPoints>1?'iPhone':/Android/.test(u)?'Android':/Mac/.test(u)?'Mac':'PC');tvr=S.p&&!S.paused;tvlive=!S.one&&!S.behind;if(tvr)S.p.pauseVideo();tvd.showModal()}
$('tv').onclick=tvopen;$('tvx').onclick=()=>tvd.close();$('tvt').onclick=e=>{const k=e.target.dataset.tv;if(k){tvtab(k);$('tvt').querySelector('[aria-pressed=true]').focus()}};
$('tvgo').onclick=()=>{tvd.close();if(!isBig())$('full').click()};tvd.addEventListener('click',e=>{if(e.target===tvd)tvd.close()});tvd.addEventListener('close',()=>{if(tvr)tvlive?tune(S.ch,false):S.p.playVideo();tvr=false;if(location.hash==='#tv')history.replaceState(null,'','#channel-'+slugs[S.ch])});
// Channel up and down. After Dark is skipped until 10:59 PM.
function step(d){const l=VIS.filter(c=>c!==AD||isLate()||preview),n=l.length,k=Math.max(0,l.indexOf(S.ch));tune(l[(k+d+n)%n])}
$('chu').onclick=()=>step(1);$('chd').onclick=()=>step(-1);
document.addEventListener('keydown',e=>{if(dlg.open||tvd.open)return;if(e.key==='Escape'&&big){big=false;return sync()}if(!(isBig()||$('remote').contains(document.activeElement)))return;const d={ArrowUp:-1,ArrowLeft:-1,ArrowDown:1,ArrowRight:1}[e.key];if(!d)return;e.preventDefault();step(d);$('remote').querySelector(`[data-ch="${S.ch}"]`).focus()});
function route(first){if(location.hash==='#tv'){if(!tvd.open)tvopen();return}const c=slugs.indexOf(location.hash.replace('#channel-',''));if(c<0||c===AD&&!isLate()&&!preview||c===HOL&&!holOn())return;first?S.ch=c:tune(c,false)}

// Just tuned in: where the song is, how long is left and what's next. Shows "Just tuned in" for 90 seconds after landing on a channel.
const fmt=s=>{s=Math.max(0,Math.floor(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
function tuned(){const live=!S.one&&!S.behind;$('tuned').hidden=!live;if(!live)return;const a=onAir(S.ch),fresh=Date.now()-(S.land||0)<9e4;$('tl').textContent=(fresh?'JUST TUNED IN':'NOW PLAYING')+' · TRBL: '+names[S.ch];$('pbi').style.width=Math.min(100,a.at/a.v.duration*100)+'%';$('tt1').textContent=fresh?'You caught it at '+fmt(a.at):fmt(a.at)+' of '+fmt(a.v.duration);$('tt2').textContent=Math.max(1,Math.round(a.left/60))+' min left · Up next: '+a.next.a}
// Reactions: counted on this device for now. Shared, live counts need a small server later.
let rx={};try{rx=JSON.parse(localStorage.getItem('trbl-rx')||'{}')}catch{}
// Shared counts come from live.js (Firebase) when it's connected; until then each phone counts its own taps.
const RXK=['fire','love','again'],shared={};let watching=null,liveOn=false;
window.trblLive={setShared(v,o){shared[v]=o||{};if(v===cur().id)drawRx()},setWatch(n){watching=n;drawRx()},ready(){liveOn=true;drawRx()}};
function drawRx(){const id=cur().id,r=rx[id]||[0,0,0],sh=shared[id],tot=sh?RXK.reduce((a,k)=>a+(sh[k]||0),0):0;document.querySelectorAll('[data-rx]').forEach(b=>{const i=+b.dataset.rx,n=sh?sh[RXK[i]]||0:r[i]||0;b.querySelector('span').textContent=n>=1e4?Math.round(n/1e3)+'K':n>=1e3?(n/1e3).toFixed(1)+'K':n;b.classList.toggle('on',(r[i]||0)>0)});
 const w=watching,ws=w==null?'':(w<=1?'Just you watching TRBL: '+names[S.ch]+' right now':w+' watching TRBL: '+names[S.ch]+' now');$('rxn').textContent=liveOn?[ws,tot?tot+' reactions on this video':'Be the first to react'].filter(Boolean).join(' · '):'Your reactions, saved on this device.'}
window.trblNow=()=>videos.length?{ch:slugs[S.ch],vid:cur().id}:null;let lastNow='';function nowEv(){const k=S.ch+'|'+cur().id;if(k===lastNow)return;lastNow=k;dispatchEvent(new CustomEvent('trbl:now',{detail:{ch:slugs[S.ch],vid:cur().id}}))}
document.addEventListener('click',e=>{const b=e.target.closest('[data-rx]');if(!b)return;const id=cur().id,r=rx[id]||(rx[id]=[0,0,0]);r[+b.dataset.rx]++;try{localStorage.setItem('trbl-rx',JSON.stringify(rx))}catch{}dispatchEvent(new CustomEvent('trbl:react',{detail:{vid:id,type:RXK[+b.dataset.rx]}}));drawRx();const p=document.createElement('span');p.className='pop';p.textContent='+1';p.setAttribute('aria-hidden','true');b.appendChild(p);setTimeout(()=>p.remove(),800)});
// Request a video: opens the person's email app with the request filled in.
const reqd=$('reqd');$('reqbtn').onclick=()=>reqd.showModal();reqd.onclick=e=>{if(e.target===reqd)reqd.close()};
$('reqf').onsubmit=e=>{e.preventDefault();const raw=$('rql').value.trim(),m=raw.match(/(?:youtu\.be\/|[?&]v=|\/shorts\/|\/embed\/)([\w-]{11})/),link=m?'https://youtu.be/'+m[1]:raw,ch=($('rqc').querySelector('[aria-pressed=true]')||{}).textContent||'Not sure',why=$('rqw').value.trim(),nm=$('rqn').value.trim();
 const body=['Hi TRBL,','','I’d like to request a music video for TRBL.TV.','','Video: '+link,'Channel: '+(ch==='Not sure'?'Not sure, your call':'TRBL: '+ch),...(why?['','Why it belongs on TRBL:',why]:[]),...(nm?['','If you add it, please shout me out as: '+nm]:[]),'','Thanks!','','—','Sent from the Request a video form on trbltv.github.io'].join('\n');
 const mail=()=>{location.href='mailto:watchtrbltv@gmail.com?subject='+encodeURIComponent('Video request'+(ch==='Not sure'?'':' for TRBL: '+ch))+'&body='+encodeURIComponent(body)};
 const send=window.trblLiveRequest;reqd.close();if(send){say('Sending your request…');send({link,channel:ch,why,name:nm}).then(()=>{say('Request sent. Thank you! If we add it, we’ll shout you out.');$('reqf').reset()}).catch(()=>{mail();say('Your email app should open with the request ready to send.')})}else{mail();say('Thanks! Your email app should open with the request ready to send.')}};
// Add to Home Screen: shown once on iPhone and iPad (Safari), 25 seconds in. Hidden for two weeks after "Got it" or "Not now".
{const ios=/iP(hone|ad|od)/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1,sa=navigator.standalone||matchMedia('(display-mode: standalone)').matches;let t=0;try{t=+localStorage.getItem('trbl-a2hs')||0}catch{}const force=/[?&]a2hs/.test(location.search);if(force||ios&&!sa&&Date.now()-t>12096e5)setTimeout(()=>{$('a2hs').hidden=false},force?1500:25000);const done=()=>{$('a2hs').hidden=true;try{localStorage.setItem('trbl-a2hs',Date.now())}catch{}};$('a2ok').onclick=done;$('a2no').onclick=done}

$('rqc').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;$('rqc').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b))});
$('prem').onclick=e=>{e.preventDefault();const body=['Hi TRBL,','','I’m an artist / label and I’d like to ask about a TRBL Premiere.','','Artist:','Song:','Video link:','Release date:','Best way to reach me:','','Thanks!','','—','Sent from trbltv.github.io'].join('\n');location.href='mailto:watchtrbltv@gmail.com?subject='+encodeURIComponent('TRBL Premiere inquiry')+'&body='+encodeURIComponent(body)};
// Holiday special card above the remote, while TRBL: Holiday is on and you're watching something else.
function spec(){const on=holOn()&&S.ch!==HOL;$('spec').hidden=!on;if(on){const a=onAir(HOL);$('specnow').textContent='On now: '+a.v.a+' — '+a.v.s}}

// Swipe to change channels. On the now-playing card: swipe left for the next channel, right for the previous one
// (sideways, so it never fights with scrolling the page). In full screen: swipe up for next, down for previous.
const chLabel=c=>c===HOL?'SPECIAL':c===AD?'AFTER DARK':'CH '+String(c+1).padStart(2,'0');
let flT;function flash(d){const f=$('flash');$('flnum').textContent=chLabel(S.ch);$('flname').textContent='TRBL: '+names[S.ch];f.classList.add('on');const n=document.querySelector('.now');n.classList.remove('sw-l','sw-r');void n.offsetWidth;n.classList.add(d>0?'sw-l':'sw-r');$('fsflash').textContent=chLabel(S.ch)+' · TRBL: '+names[S.ch];$('fsflash').classList.add('on');clearTimeout(flT);flT=setTimeout(()=>{f.classList.remove('on');$('fsflash').classList.remove('on')},1300)}
function swipeTo(d){step(d);flash(d);try{localStorage.setItem('trbl-swiped','1')}catch{}}
{let sw=0;try{sw=+localStorage.getItem('trbl-swiped')||0}catch{}if(sw)$('swh').querySelector('span').textContent='SWIPE THE CARD'}
$('swp').onclick=()=>swipeTo(-1);$('swn').onclick=()=>swipeTo(1);
function swipe(el,axis,go){let x0=null,y0=0,t0=0;el.addEventListener('touchstart',e=>{if(e.touches.length!==1)return x0=null;x0=e.touches[0].clientX;y0=e.touches[0].clientY;t0=Date.now()},{passive:true});
 el.addEventListener('touchend',e=>{if(x0==null)return;const t=e.changedTouches[0],dx=t.clientX-x0,dy=t.clientY-y0,fast=Date.now()-t0<700;x0=null;if(!fast)return;
  if(axis==='x'&&Math.abs(dx)>60&&Math.abs(dx)>1.6*Math.abs(dy))go(dx<0?1:-1);if(axis==='y'&&Math.abs(dy)>60&&Math.abs(dy)>1.6*Math.abs(dx))go(dy<0?1:-1)},{passive:true})}
swipe(document.querySelector('.now'),'x',swipeTo);swipe($('stage'),'y',d=>{if(isBig())swipeTo(d)});
addEventListener('hashchange',()=>route());icon('full','in','Full screen');route(true);S.land=Date.now();{let l='';try{l=localStorage.getItem('trbl-last')||''}catch{}const c=slugs.indexOf(l);if(!location.hash&&c>0&&VIS.includes(c)&&!(c===AD&&!isLate())){$('wbt').textContent='You were on TRBL: '+names[c];document.querySelector(`#remote [data-ch="${c}"]`)?.classList.add('was');$('wb').hidden=false;$('wbgo').onclick=()=>tune(c);$('wbx').onclick=()=>{$('wb').hidden=true}}}{const a=onAir(S.ch);S.k=a.k;S.l=a.l;S.c=a.c}wall();drawFinds();guide();info();history6();setInterval(()=>{guide();status();tuned();spec();if(Math.floor(Date.now()/36e5)!==wallHr)wall()},5000);connect();
}
