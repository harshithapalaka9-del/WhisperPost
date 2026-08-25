(function(){
'use strict';
const $=id=>document.getElementById(id);
const sounds={rain:'rain.mp3',fireplace:'fireplace.mp3',piano:'piano.mp3',ocean:'ocean.mp3',cafe:'cafe.mp3',birds:'birds.mp3',thunder:'thunder.mp3',vinyl:'vinyl.mp3'};
const seals={heart:'❤️',rose:'🌹',butterfly:'🦋',moon:'🌙',star:'⭐',crown:'👑',diamond:'💎',dove:'🕊️'};
const stamps={rose:'🌹',moon:'🌙',bird:'🕊️',butterfly:'🦋',star:'✦',crown:'♛',post:'✉',none:''};
const wax={ruby:'radial-gradient(circle at 30% 25%,#ff7d91,#b9103a 55%,#5b061b)',rose:'radial-gradient(circle at 30% 25%,#ffd0dd,#dc4e7b 55%,#841d45)',gold:'radial-gradient(circle at 30% 25%,#fff5bd,#d5a43c 55%,#775615)',amethyst:'radial-gradient(circle at 30% 25%,#ead8ff,#8c56d3 55%,#492379)',emerald:'radial-gradient(circle at 30% 25%,#c4f7da,#39a97a 55%,#155b43)',obsidian:'radial-gradient(circle at 30% 25%,#777,#25252b 55%,#08080b)'};
const palettes={aurora:{front:['#8c72ff','#1c1547'],back:['#2b205e','#765ed1']},moonlit:{front:['#3c66aa','#09182f'],back:['#182f5b','#587ebd']},rose:{front:['#f7abc4','#641f3e'],back:['#7b294d','#dc7da1']},sakura:{front:['#ffc6dc','#8e3765'],back:['#a84977','#f4bfd6']},champagne:{front:['#f6e5b9','#75501b'],back:['#795622','#d9b568']},amethyst:{front:['#c8b0ff','#3d2164'],back:['#4e2b78','#a581dd']},emerald:{front:['#55c89b','#103d35'],back:['#185344','#4aa884']},ruby:{front:['#ef6177','#45091f'],back:['#5d112d','#bd3d5d']},obsidian:{front:['#4a4857','#08080d'],back:['#15151c','#514c5e']},twilight:{front:['#6676c8','#181445'],back:['#262052','#6e75c4']}};
const effects={petals:'✿',sparkles:'✦',snow:'❄',hearts:'♡',dust:'·',fireflies:'•',constellation:'✧',aurora:'◌',embers:'•',moonmotes:'✦'};
const papers={ivory:['#fffdf8','#f0e0cf'],blush:['#fff6f9','#f1d2df'],moon:['#f6f9ff','#d8e3f4'],garden:['#f7fff8','#d6eadb'],midnight:['#17151b','#34291e'],parchment:['#f3e1b8','#caa36a']};
const borders={gold:'2px solid #c89a4b',double:'6px double #b58a3d',rose:'4px solid #d58da4',vine:'4px solid #759b70',lace:'6px dotted #b38a72',none:'none'};
let state=null,muted=false,ambientStarted=false;
function show(id){document.querySelectorAll('.screen').forEach(s=>s.classList.add('hidden-screen'));$(id).classList.remove('hidden-screen')}
function b64decode(s){s=s.replace(/-/g,'+').replace(/_/g,'/');while(s.length%4)s+='=';const b=atob(s),o=new Uint8Array(b.length);for(let i=0;i<b.length;i++)o[i]=b.charCodeAt(i);return o}
async function decode(v){const compressed=v.startsWith('d.'),raw=compressed?v.slice(2):v.replace(/^j\./,'');const bytes=b64decode(raw);if(!compressed)return JSON.parse(new TextDecoder().decode(bytes));if(!('DecompressionStream'in window))throw new Error('This browser cannot decode the compressed letter link.');const ds=new DecompressionStream('deflate-raw');const writer=ds.writable.getWriter();const result=new Response(ds.readable).arrayBuffer();await writer.write(bytes);await writer.close();return JSON.parse(new TextDecoder().decode(new Uint8Array(await result)))}
function unpack(x){return{recipient:x.r||'',sender:x.f||'',greeting:x.g||'Dear',signature:x.sg||'With love,',message:x.m||'',envelope:x.ep??x.envelope??'aurora',envelopeDesign:x.ed??x.envelopeDesign??'celestial',waxSeal:x.ws??x.waxSeal??'heart',waxColor:x.wc??x.waxColor??'ruby',stamp:x.st??x.stamp??'rose',ornament:x.eo||'none',paper:x.pt||'ivory',border:x.bd||'gold',watermark:x.wm||'heart',texture:x.tx||'paper',corner:x.cd||'none',bodyFont:x.bf||"'Playfair Display',serif",signatureFont:x.sf||"'Great Vibes',cursive",ink:x.ink||'#4f4038',sound:x.snd||'none',volume:Math.max(.2,Math.min(1,Number(x.vol??1))),effect:x.fx||'none',effectIntensity:Math.max(1,Number(x.fi||3)),protected:!!x.lock,passcode:x.pc||''}}
function apply(){
  const p=palettes[state.envelope]||palettes.aurora;
  const env=$('viewerEnvelope'), front=env.querySelector('.vface.front'), back=env.querySelector('.vface.back');
  const frontBg=`linear-gradient(135deg,${p.front[0]},${p.front[1]})`, backBg=`linear-gradient(135deg,${p.back[0]},${p.back[1]})`;
  env.style.setProperty('--palette-glow',p.back[1]);
  env.style.setProperty('--palette-front-a',p.front[0]); env.style.setProperty('--palette-front-b',p.front[1]); env.style.setProperty('--palette-front-bg',frontBg);
  env.style.setProperty('--palette-back-a',p.back[0]); env.style.setProperty('--palette-back-b',p.back[1]); env.style.setProperty('--palette-back-bg',backBg);
  front.style.background=frontBg; back.style.background=backBg;
  front.querySelector('.front-paper').style.background=frontBg; back.querySelector('.back-paper').style.background=backBg;
  $('to').textContent=state.recipient||'Someone special'; $('from').textContent=state.sender||'Someone who cares'; $('toSmall').textContent=(state.recipient||'you').toUpperCase();
  $('welcomeText').textContent=state.recipient?`${state.recipient}, someone created a little world just for you.`:'Someone created a little world just for you.';
  $('deskGreeting').textContent=state.recipient?`${state.recipient}, your letter is waiting.`:'Your letter is waiting.';
  $('vdesignFront').className='vdesign '+state.envelopeDesign; $('vdesignBack').className='vdesign '+state.envelopeDesign;
  $('vornamentFront').className='vornament '+(state.ornament==='none'?'':state.ornament); $('vornamentBack').className='vornament '+(state.ornament==='none'?'':state.ornament);
  const stampKey=Object.prototype.hasOwnProperty.call(stamps,state.stamp)?state.stamp:'rose', stampMark=stamps[stampKey];
  $('vstamp').dataset.stamp=stampKey;
$('vstamp').textContent=stampMark||'';
$('vstamp').classList.toggle('empty',!stampMark);
$('vstamp').style.display=stampMark?'grid':'none';
$('vstamp').setAttribute('aria-label',stampMark?`Stamp ${stampKey}`:'No stamp');
  const sealKey=Object.prototype.hasOwnProperty.call(seals,state.waxSeal)?state.waxSeal:'heart', waxKey=Object.prototype.hasOwnProperty.call(wax,state.waxColor)?state.waxColor:'ruby';
  $('vwax').dataset.seal=sealKey; $('vwax').dataset.waxColor=waxKey; $('vwax').textContent=seals[sealKey]; $('vwax').style.background=wax[waxKey]; $('vwax').style.display='grid';
  $('letter').style.setProperty('--ink',state.ink); $('letter').style.border=borders[state.border]||borders.gold;
  const ppr=papers[state.paper]||papers.ivory;
  const texture={paper:'linear-gradient(rgba(120,82,58,.035) 1px,transparent 1px)',linen:'repeating-linear-gradient(0deg,rgba(70,45,30,.075) 0 1px,transparent 1px 4px),repeating-linear-gradient(90deg,rgba(70,45,30,.035) 0 1px,transparent 1px 5px)',grain:'radial-gradient(rgba(70,50,30,.15) .8px,transparent 1px) 0 0/5px 5px',silk:'linear-gradient(115deg,rgba(255,255,255,.45),transparent 24%,rgba(255,255,255,.12) 48%,transparent 72%,rgba(255,255,255,.3))',none:''}[state.texture]||'';
  $('letter').style.backgroundImage=texture?`${texture},linear-gradient(135deg,${ppr[0]},${ppr[1]})`:`linear-gradient(135deg,${ppr[0]},${ppr[1]})`;
  $('greeting').textContent=`${state.greeting||'Dear'} ${state.recipient||'Recipient'},`; $('message').textContent=state.message||''; $('signature').textContent=state.signature||'With love,'; $('sender').textContent=state.sender||'Sender';
  $('message').style.fontFamily=state.bodyFont; $('signature').style.fontFamily=state.signatureFont; $('wm').textContent={heart:'♥',rose:'✿',butterfly:'❧',moon:'☾',stars:'✦',cloud:'☁'}[state.watermark]||'♥';
  $('cornerLayer').className='corner-layer '+(state.corner==='none'?'':state.corner); $('dateLine').textContent=new Date().toLocaleDateString(undefined,{day:'numeric',month:'long',year:'numeric'});
  $('ambientLabel').textContent=state.sound==='none'?'A quiet letter':`A quiet letter with ${state.sound} in the background`; renderFX();
}
function renderFX(){const l=$('fx');l.innerHTML='';l.dataset.effect=state.effect;const icon=effects[state.effect];if(!icon)return;for(let i=0;i<state.effectIntensity*9;i++){const p=document.createElement('span');p.className='particle';p.textContent=icon;p.style.left=Math.random()*100+'%';p.style.animationDuration=(5+Math.random()*8)+'s';p.style.animationDelay=(-Math.random()*10)+'s';p.style.fontSize=(11+Math.random()*15)+'px';l.appendChild(p)}}
function startAmbient(){if(state.sound==='none'||ambientStarted)return;const a=$('ambient');a.src=`../assets/audio/${sounds[state.sound]}`;a.volume=state.volume;a.muted=muted;const promise=a.play();if(promise&&promise.then)promise.then(()=>ambientStarted=true).catch(()=>{})}
function resetEnvelope(){$('viewerEnvelope').classList.remove('flipped','opening');$('openLetter').disabled=true;$('openLetter').classList.add('disabled');$('envelopeHint').textContent='Turn the envelope over to reveal the seal.'}
function fail(msg){document.body.innerHTML=`<main style="min-height:100vh;display:grid;place-items:center;background:radial-gradient(circle at 50% 30%,#2b1820,#0f0a0e 70%);color:#fff;font-family:system-ui;text-align:center;padding:24px"><div><div style="font-size:58px">💌</div><h1>This letter could not be opened</h1><p>${msg}</p></div></main>`}
$('begin').onclick=()=>{startAmbient();if(state.protected){show('lock');setTimeout(()=>$('code').focus(),50)}else show('desk')};
$('unlock').onclick=()=>{if($('code').value===state.passcode){$('error').textContent='';startAmbient();show('desk')}else{$('error').textContent='That passcode is not correct.';$('code').select()}};
$('code').onkeydown=e=>{if(e.key==='Enter')$('unlock').click()};
$('pickup').onclick=()=>{resetEnvelope();show('envelopeScreen')};
$('flip').onclick=()=>{const flipped=$('viewerEnvelope').classList.toggle('flipped');$('openLetter').disabled=!flipped;$('openLetter').classList.toggle('disabled',!flipped);$('envelopeHint').textContent=flipped?'The seal is ready. Break it to open the letter.':'Turn the envelope over to reveal the seal.'};
$('openLetter').onclick=()=>{if($('openLetter').disabled)return;$('sealSound').muted=muted;$('openSound').muted=muted;$('sealSound').volume=1;$('openSound').volume=1;$('sealSound').currentTime=0;$('sealSound').play().catch(()=>{});$('viewerEnvelope').classList.add('opening');setTimeout(()=>{show('reading');startAmbient();$('openSound').play().catch(()=>{})},850)};
$('mute').onclick=()=>{muted=!muted;$('ambient').muted=muted;$('sealSound').muted=muted;$('openSound').muted=muted;$('mute').textContent=muted?'🔇':'🔊'};$('print').onclick=()=>window.print();$('fullscreen').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.();
$('share').onclick=()=>{$('shareTo').textContent=state.recipient||'Someone special';$('shareFrom').textContent=state.sender||'Someone who cares';$('shareUrl').value=location.href;$('shareModal').classList.remove('hidden')};$('closeShare').onclick=()=>$('shareModal').classList.add('hidden');$('copy').onclick=async()=>{try{await navigator.clipboard.writeText(location.href);$('copy').textContent='✓ Copied'}catch{const e=$('shareUrl');e.select();document.execCommand('copy')}};$('native').onclick=async()=>{if(navigator.share)try{await navigator.share({title:'A WhisperPost letter 💌',text:'Someone made a letter for you.',url:location.href})}catch{}};$('wa').onclick=()=>window.open('https://wa.me/?text='+encodeURIComponent('A WhisperPost letter 💌 '+location.href),'_blank');$('mail').onclick=()=>location.href='mailto:?subject='+encodeURIComponent('A letter for you 💌')+'&body='+encodeURIComponent('Open your WhisperPost letter: '+location.href);
(async()=>{
try{
  const params=new URLSearchParams(location.search);
  const q=params.get('l');
  if(!q)throw new Error('Generate the viewer link from Creator Studio first.');
  state=unpack(await decode(q));
  /* Critical envelope choices are also carried as explicit query values. They override only
     when present, preventing a stale/partial payload from losing the selected stamp or palette. */
  if(params.has('ep')) state.envelope=params.get('ep')||state.envelope;
  if(params.has('st')) state.stamp=params.get('st')||state.stamp;
  if(params.has('ws')) state.waxSeal=params.get('ws')||state.waxSeal;
  if(params.has('wc')) state.waxColor=params.get('wc')||state.waxColor;
  apply();
  show('welcome');
}catch(e){console.error(e);fail(e.message||'Generate a fresh viewer link from Creator Studio.')}
})();
})();
