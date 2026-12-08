(function(){
  const te=new TextEncoder(), td=new TextDecoder();

  function b64(bytes){
    let s="";
    for(let i=0;i<bytes.length;i+=0x8000)s+=String.fromCharCode(...bytes.subarray(i,i+0x8000));
    return btoa(s).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
  }
  function unb64(s){
    s=s.replace(/-/g,"+").replace(/_/g,"/");
    while(s.length%4)s+="=";
    const bin=atob(s),out=new Uint8Array(bin.length);
    for(let i=0;i<bin.length;i++)out[i]=bin.charCodeAt(i);
    return out;
  }
  async function encodeLetter(obj){
    const raw=te.encode(JSON.stringify(pack(obj)));
    if("CompressionStream" in globalThis){
      try{
        const cs=new CompressionStream("deflate-raw");
        const w=cs.writable.getWriter();
        w.write(raw);w.close();
        return "d."+b64(new Uint8Array(await new Response(cs.readable).arrayBuffer()));
      }catch(e){}
    }
    return "j."+b64(raw);
  }
  async function decodeLetter(value){
    if(value.startsWith("d.")){
      const cs=new DecompressionStream("deflate-raw");
      const w=cs.writable.getWriter();
      w.write(unb64(value.slice(2)));w.close();
      return unpack(JSON.parse(td.decode(await new Response(cs.readable).arrayBuffer())));
    }
    return unpack(JSON.parse(td.decode(unb64(value.replace(/^j\./,"")))));
  }
  function pack(s){
    const artwork=window.WhisperPostCanvas.normalizeArtwork(s.placements,s.layers);
    return {
      v:7,r:s.recipient,f:s.sender,g:s.greeting,sg:s.signature,m:s.message,
      ep:s.envelope,ed:s.envelopeDesign,ws:s.waxSeal,wc:s.waxColor,
      st:s.stamp,eo:s.ornament,pt:s.paper,bd:s.border,wm:s.watermark,
      tx:s.texture,cd:s.corner,bf:s.bodyFont,sf:s.signatureFont,ink:s.ink,
      snd:s.sound,vol:Number(s.volume??1.5),fx:s.effect,fi:s.effectIntensity,dt:s.createdDate||localDateKey(),
      lock:s.protected,pc:s.passcode,rbc:s.ribbonColor,spv:s.stampPositionMigrated?1:0,pl:artwork.placements,ly:artwork.layers
    };
  }
  function unpack(x){
    const stampPosition=window.WhisperPostCanvas.migrateLegacyCenteredStamp(x.pl,!!x.spv);
    return {
      recipient:x.r||"",sender:x.f||"",greeting:x.g||"Dear",signature:x.sg||"With love,",
      message:x.m||"",envelope:x.ep||"aurora",envelopeDesign:x.ed||"celestial",
waxSeal:x.ws||"heart",waxColor:x.wc||"ruby",
      stamp:x.st||"rose",ornament:x.eo||"none",paper:x.pt||"ivory",border:x.bd||"gold",
      watermark:x.wm||"heart",texture:x.tx||"paper",corner:x.cd||"none",
      bodyFont:x.bf||"'Playfair Display',serif",signatureFont:x.sf||"'Great Vibes',cursive",
      ink:x.ink||"#4f4038",sound:x.snd||"none",effect:x.fx||"none",createdDate:x.dt||localDateKey(),
      effectIntensity:Number(x.fi||3),volume:Math.min(2.5, Math.max(.15, Number(x.vol??1.5))),
      protected:!!x.lock,passcode:x.pc||"",ribbonColor:x.rbc||"ivory",
      stampPositionMigrated:stampPosition.migrated,
      ...window.WhisperPostCanvas.normalizeArtwork(stampPosition.placements,x.ly)
    };
  }
  const paperPalettes={plain:["#f8f6f0","#f1eee7"],ivory:["#f7ecd9","#dfc39a"],blush:["#f9e2ec","#dda3ba"],moon:["#e1eaf8","#a9bfdf"],garden:["#e3f1df","#a8c99d"],midnight:["#17151b","#34291e"],parchment:["#ead29b","#b48649"],lavender:["#eadcf5","#bba0d9"],seafoam:["#d7f0e6","#92c5b6"],terracotta:["#f0d1bc","#cf9072"]};
  const paperBorders={gold:"2px solid #c89a4b",double:"6px double #b58a3d",rose:"4px solid #d58da4",vine:"4px solid #759b70",lace:"6px dotted #b38a72",silver:"2px solid #a7b5c8",inked:"2px solid #5e4138",none:"none"};
  const paperTextures={
    paper:"repeating-linear-gradient(92deg,rgba(111,83,55,.11) 0 .6px,transparent .6px 27px),repeating-linear-gradient(7deg,transparent 0 20px,rgba(255,255,255,.24) 21px,transparent 22px 49px)",
    linen:"repeating-linear-gradient(0deg,rgba(92,66,47,.19) 0 1px,rgba(255,255,255,.22) 1px 3px,transparent 3px 7px),repeating-linear-gradient(90deg,rgba(92,66,47,.16) 0 1px,rgba(255,255,255,.18) 1px 3px,transparent 3px 7px)",
    grain:"radial-gradient(ellipse,rgba(92,59,33,.3) 0 1.2px,transparent 1.8px) 0 0/11px 13px,radial-gradient(ellipse,rgba(121,79,43,.22) 0 .8px,transparent 1.8px) 5px 7px/23px 19px,radial-gradient(ellipse,rgba(255,255,255,.34) 0 1px,transparent 1.7px) 3px 2px/31px 29px",
    silk:"repeating-linear-gradient(112deg,transparent 0 19px,rgba(255,255,255,.34) 24px,rgba(255,255,255,.07) 42px,transparent 62px),linear-gradient(122deg,rgba(120,84,112,.12),transparent 38%,rgba(255,255,255,.34) 56%,transparent 76%)",
    cotton:"repeating-linear-gradient(86deg,rgba(129,99,69,.15) 0 1px,transparent 1px 12px),repeating-linear-gradient(13deg,transparent 0 23px,rgba(255,255,255,.26) 24px,transparent 26px 42px),radial-gradient(ellipse at 25% 35%,rgba(255,255,255,.48),transparent 32%)",
    marble:"conic-gradient(from 24deg at 18% 35%,transparent 0 34deg,rgba(123,87,128,.3) 37deg,rgba(255,255,255,.32) 42deg,transparent 48deg 122deg,rgba(92,139,145,.28) 126deg,rgba(255,255,255,.3) 132deg,transparent 138deg),conic-gradient(from 202deg at 76% 72%,transparent 0 42deg,rgba(123,87,128,.2) 47deg,rgba(255,255,255,.28) 52deg,transparent 58deg 152deg,rgba(92,139,145,.22) 158deg,transparent 164deg)",none:""
  };
  function paperAppearance(paperKey,textureKey,borderKey){
    const p=paperPalettes[paperKey]||paperPalettes.ivory,texture=paperTextures[textureKey]||"";
    return {backgroundImage:texture?`${texture},linear-gradient(135deg,${p[0]},${p[1]})`:`linear-gradient(135deg,${p[0]},${p[1]})`,border:paperBorders[borderKey]||paperBorders.gold};
  }
  function localDateKey(date=new Date()){return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,"0")}-${String(date.getDate()).padStart(2,"0")}`;}
  function renderLetter(root,state){
    const appearance=paperAppearance(state.paper,state.texture,state.border);
    root.className=`letter letter-paper theme-${state.paper||"ivory"}`;
    root.style.backgroundImage=appearance.backgroundImage;root.style.border=appearance.border;
    root.style.setProperty("--ink",state.ink||"#4f4038");root.style.color=state.ink||"#4f4038";
    const part=name=>root.querySelector(`[data-letter-part="${name}"]`);
    const date=String(state.createdDate||localDateKey()).split("-").map(Number);
    const dateValue=date.length===3&&date.every(Number.isFinite)?new Date(date[0],date[1]-1,date[2]):new Date();
    part("date").textContent=dateValue.toLocaleDateString(undefined,{day:"numeric",month:"long",year:"numeric"});
    part("greeting").textContent=`${state.greeting||"Dear"} ${state.recipient||"Recipient"},`;
    part("message").textContent=state.message||"Your message will appear here...";
    part("signature").textContent=state.signature||"With love,";part("sender").textContent=state.sender||"Sender";
    part("greeting").style.fontFamily="'Dancing Script',cursive";
    part("message").style.fontFamily=state.bodyFont;part("signature").style.fontFamily=state.bodyFont;part("sender").style.fontFamily=state.signatureFont;
    const watermark=watermarkAppearance(state.watermark);part("watermark").textContent=watermark.glyph;
    part("watermark").style.setProperty("--watermark-color",watermark.color);part("watermark").style.setProperty("--watermark-glow",watermark.glow);
    part("corners").className=`paper-corners corner-layer ${state.corner==="none"?"":state.corner}`;
  }
  const watermarkGlyphs={none:"",heart:"♥",rose:"🌹",butterfly:"🦋",moon:"🌙",stars:"✦",cloud:"☁"};
  function watermarkGlyph(key){return Object.prototype.hasOwnProperty.call(watermarkGlyphs,key)?watermarkGlyphs[key]:watermarkGlyphs.heart;}
  const watermarkColors={none:["transparent","none"],heart:["#e85578","rgba(255,108,151,.68)"],rose:["#cf506d","rgba(249,116,144,.68)"],butterfly:["#8060c5","rgba(176,142,255,.68)"],moon:["#bd8a31","rgba(255,207,96,.72)"],stars:["#ae842a","rgba(255,218,116,.74)"],cloud:["#5793b6","rgba(142,209,255,.72)"]};
  function watermarkAppearance(key){const [color,glow]=watermarkColors[key]||watermarkColors.heart;return {glyph:watermarkGlyph(key),color,glow};}
  const envelopeDesignAliases={artdeco:"engraved",brocade:"damask",marbled:"agate",minimal:"embossed"};
  function normalizeEnvelopeDesign(key){return envelopeDesignAliases[key]||(["plain","botanical","celestial","royal","lace","ribbon","artnouveau","damask","agate","engraved","embossed"].includes(key)?key:"botanical");}
  function starOrnamentSvg(){const stars=[[88,92,15],[204,165,9],[869,116,13],[932,214,8],[795,538,12],[145,519,8]];return `<svg class="star-ornament-art" viewBox="0 0 1000 645" preserveAspectRatio="none" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><path d="M102 103Q220 44 303 151T485 204M886 131q-57 70-19 139t-5 149M162 536q98-95 190-41" fill="none" stroke="#f5dfa5" stroke-opacity=".42" stroke-width="2"/>${stars.map(([x,y,r])=>`<path d="M${x} ${y-r}Q${x+2} ${y-2} ${x+r} ${y}Q${x+2} ${y+2} ${x} ${y+r}Q${x-2} ${y+2} ${x-r} ${y}Q${x-2} ${y-2} ${x} ${y-r}Z" fill="#fff0bd" fill-opacity=".88" stroke="#d7bb78" stroke-width="1.5"/>`).join("")}<g fill="#fff8dd"><circle cx="292" cy="151" r="3"/><circle cx="867" cy="419" r="3"/><circle cx="351" cy="495" r="2.5"/></g></svg>`;}
  function envelopeDesignSvg(key,face="back"){
    key=normalizeEnvelopeDesign(key);
    if(key==="plain")return "";
    let art="";
    if(key==="ribbon") art=face==="back"?'<path d="M0 284h1000v77H0z" fill="url(#envelope-satin-back)"/><path d="M0 288h1000M0 357h1000" stroke="#fff" stroke-opacity=".48" stroke-width="4"/>':'';
    if(key==="botanical") art='<rect x="28" y="28" width="944" height="589" rx="30" fill="none" stroke="#e8dfb8" stroke-opacity=".62" stroke-width="3"/><path d="M42 220C77 165 103 113 161 55M958 425c-35 55-61 107-119 165M38 425c38 50 65 102 123 165M962 220c-38-55-65-107-123-165" fill="none" stroke="#d9e8ad" stroke-opacity=".82" stroke-width="5" stroke-linecap="round"/><g fill="#d9e8ad" fill-opacity=".78"><ellipse cx="82" cy="156" rx="11" ry="27" transform="rotate(38 82 156)"/><ellipse cx="112" cy="111" rx="10" ry="24" transform="rotate(-30 112 111)"/><ellipse cx="130" cy="87" rx="10" ry="24" transform="rotate(35 130 87)"/><ellipse cx="918" cy="489" rx="11" ry="27" transform="rotate(38 918 489)"/><ellipse cx="888" cy="534" rx="10" ry="24" transform="rotate(-30 888 534)"/><ellipse cx="870" cy="558" rx="10" ry="24" transform="rotate(35 870 558)"/><ellipse cx="82" cy="489" rx="11" ry="27" transform="rotate(-38 82 489)"/><ellipse cx="112" cy="534" rx="10" ry="24" transform="rotate(30 112 534)"/><ellipse cx="918" cy="156" rx="11" ry="27" transform="rotate(-38 918 156)"/><ellipse cx="888" cy="111" rx="10" ry="24" transform="rotate(30 888 111)"/></g><g fill="#f2cf87"><circle cx="158" cy="55" r="7"/><circle cx="842" cy="55" r="7"/><circle cx="158" cy="590" r="7"/><circle cx="842" cy="590" r="7"/></g>';
    if(key==="celestial") art='<g fill="none" stroke="#f5df9f" stroke-opacity=".82"><path d="M72 85h48M96 61v48M885 95h44M907 73v44M160 550h40M180 530v40M800 535h42M821 514v42" stroke-width="2"/><path d="M770 104a42 42 0 1 0 55 55 35 35 0 0 1-55-55Z" fill="#f5df9f" fill-opacity=".78" stroke="none"/><path d="M70 140H930M70 505H930" stroke-opacity=".22" stroke-width="1"/></g><g fill="#fff1c3"><circle cx="252" cy="89" r="2.5"/><circle cx="738" cy="560" r="2"/><circle cx="909" cy="340" r="2.5"/><circle cx="121" cy="365" r="2"/></g>';
    if(key==="royal") art='<rect x="31" y="31" width="938" height="583" rx="28" fill="none" stroke="#f1d58f" stroke-opacity=".72" stroke-width="4"/><path d="M52 145c38-2 55-21 58-61 3 40 22 59 60 61-38 3-57 22-60 60-3-38-20-57-58-60Zm720 0c38-2 55-21 58-61 3 40 22 59 60 61-38 3-57 22-60 60-3-38-20-57-58-60ZM52 500c38-2 55-21 58-61 3 40 22 59 60 61-38 3-57 22-60 60-3-38-20-57-58-60Zm720 0c38-2 55-21 58-61 3 40 22 59 60 61-38 3-57 22-60 60-3-38-20-57-58-60Z" fill="#f1d58f" fill-opacity=".72"/>';
    if(key==="lace") art='<rect x="24" y="24" width="952" height="597" rx="34" fill="none" stroke="#f8eee0" stroke-opacity=".82" stroke-width="12" stroke-dasharray="2 13" stroke-linecap="round"/><rect x="42" y="42" width="916" height="561" rx="26" fill="none" stroke="#f8eee0" stroke-opacity=".46" stroke-width="2"/><path d="M42 90q24-34 48 0t48 0t48 0M814 555q24-34 48 0t48 0t48 0" fill="none" stroke="#f8eee0" stroke-opacity=".7" stroke-width="5"/>';
    if(key==="artnouveau") art='<rect x="25" y="25" width="950" height="595" rx="30" fill="none" stroke="#dbc78e" stroke-opacity=".45" stroke-width="2"/><g fill="none" stroke="#d7dfaa" stroke-opacity=".78" stroke-width="4" stroke-linecap="round"><path d="M42 280C90 248 72 177 125 150s42-87 99-95M958 365c-48 32-30 103-83 130s-42 87-99 95M43 367c50 31 31 102 85 128s43 87 99 94M957 278c-48-32-30-103-83-130s-42-87-99-94"/><path d="M93 204c31-5 47-22 49-53 19 19 24 39 14 60m-63 166c31 5 47 22 49 53 19-19 24-39 14-60m751-166c-31-5-47-22-49-53-19 19-24 39-14 60m63 166c-31 5-47 22-49 53-19-19-24-39-14-60"/></g><g fill="#e6c983"><circle cx="225" cy="54" r="6"/><circle cx="775" cy="54" r="6"/><circle cx="225" cy="591" r="6"/><circle cx="775" cy="591" r="6"/></g>';
    if(key==="damask") art=`<defs><pattern id="damask-${face}" width="150" height="150" patternUnits="userSpaceOnUse"><path d="M75 12c10 24 28 30 42 38-18 10-28 22-24 38 19-7 30-2 39 12-21 5-31 17-28 38-16-14-29-14-45 0 3-21-7-33-28-38 9-14 20-19 39-12 4-16-6-28-24-38 14-8 32-14 42-38Z" fill="#f3dda8" fill-opacity=".34"/><circle cx="75" cy="75" r="4" fill="#fff0c5" fill-opacity=".55"/></pattern></defs><rect x="26" y="26" width="948" height="593" rx="28" fill="url(#damask-${face})"/><rect x="26" y="26" width="948" height="593" rx="28" fill="none" stroke="#efd69c" stroke-opacity=".68" stroke-width="3"/>`;
    if(key==="agate") art='<g fill="none" stroke-linecap="round"><path d="M0 138C165 30 199 245 389 145S671 29 1000 177M0 163C149 64 220 269 400 171s295-94 600 21M0 486C164 598 229 375 421 481s306 119 579-10M0 511C168 620 244 402 431 507s296 110 569 0" stroke="#f0d6c4" stroke-opacity=".58" stroke-width="7"/><path d="M0 150C165 45 205 258 394 158s289-95 606 28M0 499C165 610 237 389 426 494s301 115 574-4" stroke="#95aeb0" stroke-opacity=".52" stroke-width="2"/></g>';
    if(key==="engraved") art='<rect x="30" y="30" width="940" height="585" rx="24" fill="none" stroke="#f3dca9" stroke-opacity=".7" stroke-width="2"/><rect x="43" y="43" width="914" height="559" rx="19" fill="none" stroke="#f3dca9" stroke-opacity=".36" stroke-width="1"/><g fill="none" stroke="#f3dca9" stroke-opacity=".75" stroke-width="3"><path d="M55 156V55h101M844 55h101v101M55 489v101h101M844 590h101V489"/><path d="M65 131c33-10 57-34 67-67m803 67c-33-10-57-34-67-67M65 514c33 10 57 34 67 67m803-67c-33 10-57 34-67 67"/></g>';
    if(key==="embossed") art='<rect x="36" y="36" width="928" height="573" rx="20" fill="none" stroke="#fff" stroke-opacity=".34" stroke-width="2"/><rect x="44" y="44" width="912" height="557" rx="16" fill="none" stroke="#30211a" stroke-opacity=".16" stroke-width="1"/><path d="M50 115h48M50 115v48M950 115h-48M950 115v48M50 530h48M50 530v-48M950 530h-48M950 530v-48" fill="none" stroke="#fff" stroke-opacity=".32" stroke-width="3"/>';
    return `<svg class="envelope-art" viewBox="0 0 1000 645" preserveAspectRatio="none" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="envelope-satin-${face}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff" stop-opacity=".56"/><stop offset=".32" stop-color="var(--ribbon-color,#eee9df)"/><stop offset=".64" stop-color="var(--ribbon-color,#eee9df)"/><stop offset="1" stop-color="#24120f" stop-opacity=".34"/></linearGradient></defs>${art}</svg>`;
  }
  function pearlGarlandSvg(){
    const strands=[];
    for(const edge of ["top","bottom"]){
      const yAt=u=>edge==="top"?42+64*Math.sin(Math.PI*u):603-64*Math.sin(Math.PI*u);
      const points=Array.from({length:25},(_,i)=>{const u=.035+i*.93/24;return {x:35+930*u,y:yAt(u)}});
      const path=points.map((p,i)=>`${i?"L":"M"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
      strands.push(`<path d="${path}" fill="none" stroke="#bba47d" stroke-opacity=".82" stroke-width="2.2"/>`);
      for(const p of points){
        strands.push(`<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="9.2" fill="#dfd1b8" opacity=".75"/>`);
        strands.push(`<circle cx="${(p.x-.6).toFixed(1)}" cy="${(p.y-.8).toFixed(1)}" r="7.4" fill="#fffaf0" stroke="#c8b28a" stroke-width="1.1"/>`);
        strands.push(`<circle cx="${(p.x-2.2).toFixed(1)}" cy="${(p.y-3).toFixed(1)}" r="2.2" fill="#fff" opacity=".92"/>`);
      }
    }
    return `<svg class="pearl-garland" viewBox="0 0 1000 645" preserveAspectRatio="none" role="img" aria-label="Draped pearl garland" xmlns="http://www.w3.org/2000/svg">${strands.join("")}</svg>`;
  }
  function ribbonBowSvg(color){
    const palette=color==="ruby"
      ?{base:"#b8203d",light:"#ff8a96",shade:"#650b22",edge:"#8e142d"}
      :{base:"#eee9df",light:"#fffefa",shade:"#a6a093",edge:"#c9c2b5"};
    return `<svg class="bow-art" viewBox="0 0 320 190" role="img" aria-label="${color==="ruby"?"Red":"White"} satin bow" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="bow-satin" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${palette.light}"/><stop offset=".42" stop-color="${palette.base}"/><stop offset=".72" stop-color="${palette.light}"/><stop offset="1" stop-color="${palette.shade}"/></linearGradient><linearGradient id="bow-tail" x1="0" y1="0" x2="1" y2="0"><stop stop-color="${palette.shade}"/><stop offset=".48" stop-color="${palette.light}"/><stop offset="1" stop-color="${palette.base}"/></linearGradient><filter id="bow-shadow" x="-20%" y="-30%" width="140%" height="170%"><feDropShadow dx="0" dy="7" stdDeviation="5" flood-color="#24120f" flood-opacity=".38"/></filter></defs><g filter="url(#bow-shadow)" stroke="${palette.edge}" stroke-opacity=".42" stroke-width="2" stroke-linejoin="round"><path fill="url(#bow-tail)" d="M143 99c-22 12-43 38-61 76 30-16 52-15 82-2l9-61z"/><path fill="url(#bow-tail)" d="M177 100c25 13 48 39 66 75-30-16-53-15-83-2l-8-61z"/><path fill="url(#bow-satin)" d="M153 82C130 58 83 34 47 39c12 37 39 70 82 79 16 3 29-12 24-36z"/><path fill="url(#bow-satin)" d="M167 82c23-24 70-48 106-43-12 37-39 70-82 79-16 3-29-12-24-36z"/><path fill="url(#bow-tail)" d="M145 82c0-17 8-27 15-27s15 10 15 27l-3 24c-1 10-23 10-24 0z"/></g><path d="M59 47c30 2 62 22 81 42M261 47c-30 2-62 22-81 42M93 151c14-9 27-12 42-10M227 151c-14-9-27-12-42-10" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="5" stroke-linecap="round"/></svg>`;
  }
  window.WhisperPost={encodeLetter,decodeLetter,pack,unpack,ribbonBowSvg,watermarkGlyph,watermarkAppearance,pearlGarlandSvg,starOrnamentSvg,paperAppearance,renderLetter,envelopeDesignSvg,normalizeEnvelopeDesign};
})();

