(function(){
'use strict';
const $=id=>document.getElementById(id);
const sounds={rain:'rain.mp3',fireplace:'fireplace.mp3',piano:'piano.mp3',ocean:'ocean.mp3',cafe:'cafe.mp3',birds:'birds.mp3',thunder:'thunder.mp3',vinyl:'vinyl.mp3',celesta:'letter-celesta.wav',guitar:'gentle-guitar.wav',strings:'soft-strings.wav',lumenPiano:'lumen-piano.mp3',princessJewels:'princess-jewels.mp3',horror:'horror-theme.mp3',heroEntry:'hero-entry.mp3',medievalFestive:'medieval-festive.mp3',wizardMystery:'wizard-mystery.mp3',birthdaySparkle:'birthday-sparkle.mp3',christmasCelebration:'christmas-celebration.mp3',partyCelebration:'party-celebration.mp3'};
const seals={heart:'❤️',rose:'🌹',butterfly:'🦋',moon:'🌙',star:'⭐',crown:'👑',diamond:'💎',dove:'🕊️'};
const stamps={rose:'🌹',moon:'🌙',bird:'🕊️',butterfly:'🦋',star:'✦',crown:'♛',post:'✉',none:''};
const wax={ruby:'radial-gradient(circle at 30% 25%,#ff7d91,#b9103a 55%,#5b061b)',rose:'radial-gradient(circle at 30% 25%,#ffd0dd,#dc4e7b 55%,#841d45)',gold:'radial-gradient(circle at 30% 25%,#fff5bd,#d5a43c 55%,#775615)',amethyst:'radial-gradient(circle at 30% 25%,#ead8ff,#8c56d3 55%,#492379)',emerald:'radial-gradient(circle at 30% 25%,#c4f7da,#39a97a 55%,#155b43)',obsidian:'radial-gradient(circle at 30% 25%,#777,#25252b 55%,#08080b)'};
const palettes={aurora:{front:['#8c72ff','#1c1547'],back:['#2b205e','#765ed1']},moonlit:{front:['#3c66aa','#09182f'],back:['#182f5b','#587ebd']},rose:{front:['#f7abc4','#641f3e'],back:['#7b294d','#dc7da1']},sakura:{front:['#ffc6dc','#8e3765'],back:['#a84977','#f4bfd6']},champagne:{front:['#f6e5b9','#75501b'],back:['#795622','#d9b568']},amethyst:{front:['#c8b0ff','#3d2164'],back:['#4e2b78','#a581dd']},emerald:{front:['#55c89b','#103d35'],back:['#185344','#4aa884']},ruby:{front:['#ef6177','#45091f'],back:['#5d112d','#bd3d5d']},obsidian:{front:['#4a4857','#08080d'],back:['#15151c','#514c5e']},twilight:{front:['#6676c8','#181445'],back:['#262052','#6e75c4']}};
const effects={petals:'✿',sparkles:'✦',snow:'❄',hearts:'♡',dust:'·',fireflies:'•',constellation:'✧',aurora:'◌',embers:'•',moonmotes:'✦'};
const papers={ivory:['#fffdf8','#f0e0cf'],blush:['#fff6f9','#f1d2df'],moon:['#f6f9ff','#d8e3f4'],garden:['#f7fff8','#d6eadb'],midnight:['#17151b','#34291e'],parchment:['#f3e1b8','#caa36a'],lavender:['#fbf6ff','#ded1f0'],seafoam:['#f2fff9','#bfdfd4'],terracotta:['#fff5ee','#e7c1ad']};
const borders={gold:'2px solid #c89a4b',double:'6px double #b58a3d',rose:'4px solid #d58da4',vine:'4px solid #759b70',lace:'6px dotted #b38a72',silver:'2px solid #a7b5c8',inked:'2px solid #5e4138',none:'none'};
let state=null,muted=false,ambientStarted=false,openingInProgress=false;
function show(id){document.querySelectorAll('.screen').forEach(s=>s.classList.add('hidden-screen'));$(id).classList.remove('hidden-screen')}
const decode=window.WhisperPost.decodeLetter;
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
  state.envelopeDesign=window.WhisperPost.normalizeEnvelopeDesign(state.envelopeDesign);const design=state.envelopeDesign,ribbon=design==='ribbon';$('vdesignFront').className='vdesign motif-layer';$('vdesignBack').className='vdesign motif-layer';$('vdesignFront').innerHTML=window.WhisperPost.envelopeDesignSvg(design,'front');$('vdesignBack').innerHTML=window.WhisperPost.envelopeDesignSvg(design,'back');const ribbonColor=state.ribbonColor==='ruby'?'#a81432':'#eee9df';$('vdesignFront').style.setProperty('--ribbon-color',ribbonColor);$('vdesignBack').style.setProperty('--ribbon-color',ribbonColor);$('vornamentFront').className='vornament '+(state.ornament==='none'||state.ornament==='silkbow'?'':state.ornament);$('vornamentBack').className='vornament '+(state.ornament==='none'||state.ornament==='silkbow'?'':state.ornament);$('vornamentFront').innerHTML=state.ornament==='pearls'?window.WhisperPost.pearlGarlandSvg():state.ornament==='stars'?window.WhisperPost.starOrnamentSvg():'';$('vornamentBack').innerHTML=state.ornament==='pearls'?window.WhisperPost.pearlGarlandSvg():state.ornament==='stars'?window.WhisperPost.starOrnamentSvg():'';$('bowBack').innerHTML=(ribbon||state.ornament==='silkbow')?window.WhisperPost.ribbonBowSvg(state.ribbonColor):'';
  const stampKey=Object.prototype.hasOwnProperty.call(stamps,state.stamp)?state.stamp:'rose', stampMark=stamps[stampKey];
  $('vstamp').dataset.stamp=stampKey;
$('vstamp').textContent=stampMark||'';
$('vstamp').classList.toggle('empty',!stampMark);
$('vstamp').style.display=stampMark?'grid':'none';
$('vstamp').setAttribute('aria-label',stampMark?`Stamp ${stampKey}`:'No stamp');
  const sealKey=Object.prototype.hasOwnProperty.call(seals,state.waxSeal)?state.waxSeal:'heart', waxKey=Object.prototype.hasOwnProperty.call(wax,state.waxColor)?state.waxColor:'ruby';
  $('vwax').dataset.seal=sealKey; $('vwax').dataset.waxColor=waxKey; $('vwax').textContent=seals[sealKey]; $('vwax').style.background=wax[waxKey]; $('vwax').style.display=state.waxSeal==='none'?'none':'grid';
  window.WhisperPost.renderLetter($('letter'),state);
  $('ambientLabel').textContent=state.sound==='none'?'A quiet letter':`A quiet letter with ${state.sound} in the background`;
  window.WhisperPostCanvas.renderSurface(front,state,'envelope.front');
  window.WhisperPostCanvas.renderSurface(back,state,'envelope.back');
  window.WhisperPostCanvas.renderSurface($('letter'),state,'paper');
  renderFX();
}
function renderFX(){const l=$('fx');l.innerHTML='';l.dataset.effect=state.effect;const icon=effects[state.effect];if(!icon)return;for(let i=0,count=Math.min(24,Math.max(3,state.effectIntensity*4));i<count;i++){const p=document.createElement('span');p.className='particle';p.textContent=icon;p.style.left=Math.random()*100+'%';p.style.animationDuration=(5+Math.random()*8)+'s';p.style.animationDelay=(-Math.random()*10)+'s';p.style.fontSize=(11+Math.random()*15)+'px';l.appendChild(p)}}
function startAmbient(){if(state.sound==='none'||ambientStarted)return;const a=$('ambient');a.src=`../assets/audio/${sounds[state.sound]}`;window.WhisperPostAudio.setLevel(a,state.volume);a.muted=muted;const promise=a.play();if(promise&&promise.then)promise.then(()=>ambientStarted=true).catch(()=>{})}
function resetEnvelope(){openingInProgress=false;$('viewerEnvelope').classList.remove('flipped','opening','seal-releasing','flap-opening');$('reading').classList.remove('letter-arriving');$('greeting').classList.remove('ink-reveal');$('sender').classList.remove('ink-reveal');$('flip').disabled=false;$('openLetter').disabled=true;$('openLetter').classList.add('disabled');$('envelopeHint').textContent='Turn the envelope over to reveal the seal.'}
function revealLetter(reducedMotion){
  show('reading');startAmbient();$('openSound').play().catch(()=>{});
  if(reducedMotion)return;
  const reading=$('reading');
  reading.classList.remove('letter-arriving');$('greeting').classList.remove('ink-reveal');$('sender').classList.remove('ink-reveal');
  void reading.offsetWidth;
  reading.classList.add('letter-arriving');$('greeting').classList.add('ink-reveal');$('sender').classList.add('ink-reveal');
  setTimeout(()=>{reading.classList.remove('letter-arriving');$('greeting').classList.remove('ink-reveal');$('sender').classList.remove('ink-reveal')},1500);
}
function fail(msg){document.body.replaceChildren();const main=document.createElement('main');main.style.cssText='min-height:100vh;display:grid;place-items:center;background:radial-gradient(circle at 50% 30%,#2b1820,#0f0a0e 70%);color:#fff;font-family:system-ui;text-align:center;padding:24px';const box=document.createElement('div');box.innerHTML='<div style="font-size:58px">💌</div><h1>This letter could not be opened</h1>';const p=document.createElement('p');p.textContent=String(msg||'Generate a fresh viewer link from Creator Studio.');box.appendChild(p);main.appendChild(box);document.body.appendChild(main)}
function inlineCatalogImages(root){
  if(!root)return;
  root.querySelectorAll('img').forEach(image=>{const source=image.getAttribute('src')||'';const embedded=(window.WhisperPostInlineAssets&&window.WhisperPostInlineAssets.toDataUri(source))||(window.WhisperPostInlineStickerAssets&&window.WhisperPostInlineStickerAssets.toDataUri(source))||(window.WhisperPostGeneratedStickerAssets&&window.WhisperPostGeneratedStickerAssets.toDataUri(source));if(embedded)image.setAttribute('src',embedded)});
}
async function ensureStickerInlineAssets(){
  const sources=Array.from(document.querySelectorAll('#letter img,.vface img')).map(image=>image.getAttribute('src')||'');
  const needsUser=sources.some(source=>source.startsWith('../assets/stickers/user/'));
  const needsGenerated=sources.some(source=>source.startsWith('../assets/stickers/generated/'));
  async function load(scriptPath,globalName,errorText){
    if(window[globalName])return;
    await new Promise((resolve,reject)=>{const script=document.createElement('script');script.src=scriptPath;script.onload=resolve;script.onerror=()=>reject(new Error(errorText));document.head.appendChild(script)});
    if(!window[globalName])throw new Error(errorText);
  }
  if(needsUser)await load('../sticker-inline-data.js?v=34','WhisperPostInlineStickerAssets','Could not prepare the supplied sticker for download. Keep the WhisperPost project files together.');
  if(needsGenerated)await load('../generated-sticker-inline-data.js?v=36','WhisperPostGeneratedStickerAssets','Could not prepare the generated sticker for download. Keep the WhisperPost project files together.');
}async function downloadStyledLetter(){
  const button=$('downloadLetter'), originalLabel=button.textContent;button.disabled=true;button.textContent='Preparing…';
  try{
    await ensureStickerInlineAssets();
    if(!window.WhisperPostInlineFonts)await new Promise(resolve=>{const script=document.createElement('script');script.src='../font-inline-data.js?v=34';script.onload=resolve;script.onerror=resolve;document.head.appendChild(script)});
    const embeddedFonts=window.WhisperPostInlineFonts?.css||'';
    let css='';
    try{const sheet=Array.from(document.styleSheets).filter(item=>item.href&&(item.href.includes('viewer.css')||item.href.includes('shared-letter.css')));css=sheet.map(item=>Array.from(item.cssRules).map(rule=>rule.cssText).join('\n')).join('\n')}catch(error){}
    const letter=$('letter').cloneNode(true);
    inlineCatalogImages(letter);
    const envelopePreview=document.createElement('section'); envelopePreview.className='export-envelope-set';
    for(const [id,label] of [['viewerEnvelope','Envelope front and wax-seal side']]){
      const source=$(id); const faces=source.querySelectorAll('.vface');
      faces.forEach((face,index)=>{const copy=face.cloneNode(true);inlineCatalogImages(copy);copy.classList.add('export-face');if(!css)inlineLetterStyles(face,copy);const caption=document.createElement('h2');caption.textContent=index===0?'Envelope address side':'Envelope wax-seal side';envelopePreview.append(caption,copy)});
    }
    if(!css)inlineLetterStyles($('letter'),letter);
    const fallback=css?'':'.letter{position:relative;width:100%;min-height:78vh;overflow:hidden;border-radius:10px}.paper-content{position:relative;z-index:4;padding:48px 36px}.wm{position:absolute;inset:0;display:grid;place-items:center;font-size:clamp(120px,26vw,230px);opacity:.055;pointer-events:none}.corner-layer{position:absolute;inset:10px;z-index:2;pointer-events:none}.corner-layer.leaves:before,.corner-layer.leaves:after{content:"🌿";position:absolute;font-size:38px}.corner-layer.leaves:after{right:0;bottom:0;transform:rotate(180deg)}.corner-layer.ornate{inset:13px;border:1px solid currentColor;opacity:.32}.corner-layer.ornate:before,.corner-layer.ornate:after{content:"❦";position:absolute;font-size:31px;color:currentColor}.corner-layer.ornate:before{left:0;top:0}.corner-layer.ornate:after{right:0;bottom:0;transform:rotate(180deg)}.corner-layer.stars:before{content:"✦                 ✦";white-space:pre;position:absolute;left:7%;right:7%;top:1%;font-size:21px}';
    const title=`A letter for ${state.recipient||'you'}`;
    const html=`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(title)}</title><style>${embeddedFonts}\n${css||fallback}\nbody.export-body{height:auto;min-height:100vh;overflow:visible;display:block;background:#eee6db;padding:32px 16px}.export-body .export-wrap{width:min(880px,100%);margin:0 auto}.export-body .letter{min-height:90vh;width:100%;border-radius:8px;box-shadow:0 14px 40px rgba(0,0,0,.2)}.export-envelope-set{display:grid;justify-items:center;gap:10px;margin:0 auto 30px}.export-envelope-set h2{font:600 16px Georgia,serif;color:#59453d;margin:12px 0 0}.export-face{position:relative!important;display:block!important;inset:auto!important;width:min(620px,92vw)!important;aspect-ratio:1.6!important;height:auto!important;transform:none!important;backface-visibility:visible!important;overflow:hidden!important;border-radius:18px!important}.export-face>.canvas-custom-art{position:absolute;inset:0}.export-face+.export-face{margin-bottom:16px}@page{size:A4;margin:12mm}@media print{body.export-body{background:#fff;padding:0}.export-body .letter{min-height:270mm;box-shadow:none;break-inside:avoid;print-color-adjust:exact;-webkit-print-color-adjust:exact}.export-body .letter *{print-color-adjust:exact;-webkit-print-color-adjust:exact}.export-body .content{padding:18mm 16mm}}</style></head><body class="export-body"><main class="export-wrap">${envelopePreview.outerHTML}${letter.outerHTML}</main></body></html>`;
    const url=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'}));
    const link=document.createElement('a');link.href=url;link.download='WhisperPost-letter.html';link.style.display='none';document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
  }catch(error){console.error(error);toast(error.message||'The letter could not be downloaded.');}
  finally{button.disabled=false;button.textContent=originalLabel||'⬇ Download';}
}
function inlineLetterStyles(source,clone){
  const properties=['position','display','box-sizing','width','max-width','min-height','height','padding','margin','overflow','inset','top','right','bottom','left','border','border-radius','box-shadow','background','background-color','background-image','background-size','background-position','background-repeat','color','opacity','text-shadow','filter','z-index','font','font-family','font-size','font-style','font-weight','line-height','letter-spacing','text-align','white-space','overflow-wrap','word-break','transform'];
  const originals=[source,...source.querySelectorAll('*')],copies=[clone,...clone.querySelectorAll('*')];
  originals.forEach((element,index)=>{const computed=getComputedStyle(element),position=computed.getPropertyValue('position'),inset=computed.getPropertyValue('inset');for(const property of properties){if((property==='width'||property==='height')&&position==='absolute'&&inset!=='auto')continue;const value=computed.getPropertyValue(property);if(value)copies[index].style.setProperty(property,value)}});
}
function escapeHtml(value){return String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]))}
$('begin').onclick=()=>{startAmbient();if(state.protected){show('lock');setTimeout(()=>$('code').focus(),50)}else show('desk')};
$('unlock').onclick=()=>{if($('code').value===state.passcode){$('error').textContent='';startAmbient();show('desk')}else{$('error').textContent='That passcode is not correct.';$('code').select()}};
$('code').onkeydown=e=>{if(e.key==='Enter')$('unlock').click()};
$('pickup').onclick=()=>{resetEnvelope();show('envelopeScreen')};
$('flip').onclick=()=>{const flipped=$('viewerEnvelope').classList.toggle('flipped');$('openLetter').disabled=!flipped;$('openLetter').classList.toggle('disabled',!flipped);$('envelopeHint').textContent=flipped?'The seal is ready. Break it to open the letter.':'Turn the envelope over to reveal the seal.'};
$('openLetter').onclick=()=>{
  if($('openLetter').disabled||openingInProgress)return;
  openingInProgress=true;$('openLetter').disabled=true;$('flip').disabled=true;
  $('sealSound').muted=muted;$('openSound').muted=muted;$('sealSound').volume=1;$('openSound').volume=1;$('sealSound').currentTime=0;$('sealSound').play().catch(()=>{});
  const reducedMotion=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  if(reducedMotion){revealLetter(true);return}
  $('viewerEnvelope').classList.add('seal-releasing');
  setTimeout(()=>$('viewerEnvelope').classList.add('flap-opening'),320);
  setTimeout(()=>{revealLetter(false);$('viewerEnvelope').classList.remove('seal-releasing','flap-opening');openingInProgress=false},850);
};
$('mute').onclick=()=>{muted=!muted;$('ambient').muted=muted;$('sealSound').muted=muted;$('openSound').muted=muted;$('mute').textContent=muted?'🔇':'🔊'};$('print').onclick=()=>window.print();$('downloadLetter').onclick=downloadStyledLetter;$('fullscreen').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.();
$('share').onclick=()=>{$('shareTo').textContent=state.recipient||'Someone special';$('shareFrom').textContent=state.sender||'Someone who cares';$('shareUrl').value=location.href;$('shareModal').classList.remove('hidden')};$('closeShare').onclick=()=>$('shareModal').classList.add('hidden');$('copy').onclick=async()=>{try{await navigator.clipboard.writeText(location.href);$('copy').textContent='✓ Copied'}catch{const e=$('shareUrl');e.select();document.execCommand('copy')}};$('native').onclick=async()=>{if(navigator.share)try{await navigator.share({title:'A WhisperPost letter 💌',text:'Someone made a letter for you.',url:location.href})}catch{}};$('wa').onclick=()=>window.open('https://wa.me/?text='+encodeURIComponent('A WhisperPost letter 💌 '+location.href),'_blank');$('mail').onclick=()=>location.href='mailto:?subject='+encodeURIComponent('A letter for you 💌')+'&body='+encodeURIComponent('Open your WhisperPost letter: '+location.href);
async function loadLetterFromInput(value){
  const raw=String(value||'').trim();
  if(!raw)throw new Error('Paste the complete WhisperPost link first.');
  let payload=null;
  try{
    const candidate=new URL(raw,location.href);
    payload=window.WhisperPostCanvas.readSharePayload(candidate.search,candidate.hash);
  }catch{}
  if(!payload){
    const params=new URLSearchParams(raw.startsWith('?')||raw.startsWith('#')?raw.slice(1):raw);
    payload=params.get('l');
  }
  if(!payload && !/^[a-zA-Z0-9_~-]+$/.test(raw))throw new Error('That does not look like a valid WhisperPost link. Paste the complete link from the sender.');
  payload=payload||raw;
  state=await decode(payload);
  apply();
  show('welcome');
}
$('openLink').onclick=async()=>{
  const button=$('openLink'), error=$('linkError');
  button.disabled=true;error.textContent='';
  try{await loadLetterFromInput($('letterLink').value)}
  catch(e){error.textContent=e.message||'This letter link could not be opened.'}
  finally{button.disabled=false}
};
$('letterLink').onkeydown=e=>{if(e.key==='Enter')$('openLink').click()};
(async()=>{
try{
  const q=window.WhisperPostCanvas.readSharePayload(location.search,location.hash);
  if(q){
    state=await decode(q);
    apply();
    show('welcome');
  }else{
    show('linkPrompt');
  }
}catch(e){
  console.error(e);
  show('linkPrompt');
  $('linkError').textContent='This link could not be read. Paste a complete WhisperPost link below.';
}
})();
})();


