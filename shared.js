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
    const raw=te.encode(JSON.stringify(obj));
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
      return JSON.parse(td.decode(await new Response(cs.readable).arrayBuffer()));
    }
    return JSON.parse(td.decode(unb64(value.replace(/^j\./,""))));
  }
  function pack(s){
    return {
      v:6,r:s.recipient,f:s.sender,g:s.greeting,sg:s.signature,m:s.message,
      ep:s.envelope,ed:s.envelopeDesign,ws:s.waxSeal,wc:s.waxColor,
      st:s.stamp,eo:s.ornament,pt:s.paper,bd:s.border,wm:s.watermark,
      tx:s.texture,cd:s.corner,bf:s.bodyFont,sf:s.signatureFont,ink:s.ink,
      snd:s.sound,vol:Number(s.volume??.95),fx:s.effect,fi:s.effectIntensity,
      lock:s.protected,pc:s.passcode
    };
  }
  function unpack(x){
    return {
      recipient:x.r||"",sender:x.f||"",greeting:x.g||"Dear",signature:x.sg||"With love,",
      message:x.m||"",envelope:x.ep||"aurora",envelopeDesign:x.ed||"celestial",
waxSeal:x.ws||"heart",waxColor:x.wc||"ruby",
      stamp:x.st||"rose",ornament:x.eo||"none",paper:x.pt||"ivory",border:x.bd||"gold",
      watermark:x.wm||"heart",texture:x.tx||"paper",corner:x.cd||"none",
      bodyFont:x.bf||"'Playfair Display',serif",signatureFont:x.sf||"'Great Vibes',cursive",
      ink:x.ink||"#4f4038",sound:x.snd||"none",effect:x.fx||"none",
      effectIntensity:Number(x.fi||3),volume:Math.min(1,Math.max(.15,Number(x.vol??.95))),
      protected:!!x.lock,passcode:x.pc||""
    };
  }
  window.WhisperPost={encodeLetter,decodeLetter,pack,unpack};
})();