const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const sharedSource = fs.readFileSync(path.join(root, 'shared.js'), 'utf8');
const context = { window: {}, TextEncoder, TextDecoder, btoa, atob, CompressionStream, DecompressionStream, Response };
const stickerCatalogPath = path.join(root, 'sticker-catalog.js');
if (fs.existsSync(stickerCatalogPath)) vm.runInNewContext(fs.readFileSync(stickerCatalogPath, 'utf8'), context);
const frameCatalogPath = path.join(root, 'frame-catalog.js');
if (fs.existsSync(frameCatalogPath)) vm.runInNewContext(fs.readFileSync(frameCatalogPath, 'utf8'), context);
const inlineAssetsPath = path.join(root, 'asset-inline-data.js');
if (fs.existsSync(inlineAssetsPath)) vm.runInNewContext(fs.readFileSync(inlineAssetsPath, 'utf8'), context);
const stickerInlineAssetsPath = path.join(root, 'sticker-inline-data.js');
if (fs.existsSync(stickerInlineAssetsPath)) vm.runInNewContext(fs.readFileSync(stickerInlineAssetsPath, 'utf8'), context);
const inlineFontsPath = path.join(root, 'font-inline-data.js');
if (fs.existsSync(inlineFontsPath)) vm.runInNewContext(fs.readFileSync(inlineFontsPath, 'utf8'), context);
const canvasSourcePath = path.join(root, 'shared-canvas.js');
if (fs.existsSync(canvasSourcePath)) vm.runInNewContext(fs.readFileSync(canvasSourcePath, 'utf8'), context);
vm.runInNewContext(sharedSource, context);
const rendererSourcePath = path.join(root, 'canvas-renderer.js');
if (fs.existsSync(rendererSourcePath)) vm.runInNewContext(fs.readFileSync(rendererSourcePath, 'utf8'), context);
const editorSourcePath = path.join(root, 'canvas-editor.js');
if (fs.existsSync(editorSourcePath)) vm.runInNewContext(fs.readFileSync(editorSourcePath, 'utf8'), context);

function fakeElement(tagName = 'div') {
  const values = {};
  const element = {
    tagName: tagName.toUpperCase(), dataset: {}, children: [], attributes: {}, style: {
      setProperty(name, value, priority = '') { values[name] = { value: String(value), priority }; },
      removeProperty(name) { delete values[name]; },
      getPropertyValue(name) { return values[name]?.value || ''; },
      get values() { return values; }
    },
    classList: { values: new Set(), add(name) { this.values.add(name); } },
    appendChild(child) { this.children.push(child); return child; },
    replaceChildren(...children) { this.children = children; },
    setAttribute(name, value) { this.attributes[name] = String(value); },
    getAttribute(name) { return this.attributes[name] || null; }
  };
  element.ownerDocument = { createElement: name => fakeElement(name), createElementNS: (_ns, name) => fakeElement(name) };
  element.querySelectorAll = selector => selector === '[data-decoration-id]' ? (element.decorations || []) : [];
  element.querySelector = selector => {
    const match = selector.match(/data-artwork-surface="([^"]+)"/);
    return match ? (element.artworkHosts || {})[match[1]] || null : null;
  };
  return element;
}

test('shared letter codec keeps creator and recipient names paired with the same design state', async () => {
  const original = {
    recipient: 'Ari', sender: 'Nina', greeting: 'Hello', signature: 'Always,',
    message: 'For you', envelope: 'emerald', envelopeDesign: 'artnouveau', ornament: 'pearls', stamp: 'butterfly', waxSeal: 'moon',
    paper: 'parchment', texture: 'linen', bodyFont: "'Cinzel',serif", signatureFont: "'Allura',cursive", ink: '#163b2a', ribbonColor: 'ruby', createdDate: '2026-10-14'
  };
  const encoded = await context.window.WhisperPost.encodeLetter(original);
  const decoded = await context.window.WhisperPost.decodeLetter(encoded);
  assert.equal(decoded.recipient, 'Ari');
  assert.equal(decoded.sender, 'Nina');
  assert.equal(decoded.envelope, 'emerald');
  assert.equal(decoded.envelopeDesign, 'artnouveau');
  assert.equal(decoded.ornament, 'pearls');
  assert.equal(decoded.stamp, 'butterfly');
  assert.equal(decoded.paper, 'parchment');
  assert.equal(decoded.texture, 'linen');
  assert.equal(decoded.signatureFont, "'Allura',cursive");
  assert.equal(decoded.createdDate, '2026-10-14');
  assert.equal(decoded.ribbonColor, 'ruby');
});

test('shared URL preserves selected paper, texture, watermark, border, and typography', async () => {
  const original = {
    recipient: 'Rae', sender: 'Kai', paper: 'blush', texture: 'marble', watermark: 'moon', border: 'silver',
    bodyFont: "'Cinzel',serif", signatureFont: "'Allura',cursive", ink: '#26354a'
  };
  const decoded = await context.window.WhisperPost.decodeLetter(await context.window.WhisperPost.encodeLetter(original));
  for (const key of Object.keys(original)) assert.equal(decoded[key], original[key], `${key} survives the shared link`);
});

test('creator and viewer both use the shared letter codec without stale visual query overrides', () => {
  const creator = fs.readFileSync(path.join(root, 'creator', 'creator.js'), 'utf8');
  const creatorHtml = fs.readFileSync(path.join(root, 'creator', 'index.html'), 'utf8');
  const viewer = fs.readFileSync(path.join(root, 'viewer', 'viewer.js'), 'utf8');
  const viewerHtml = fs.readFileSync(path.join(root, 'viewer', 'view.html'), 'utf8');
  assert.match(creatorHtml, /shared\.js/);
  assert.match(viewerHtml, /shared\.js/);
  assert.match(creatorHtml, /\.\.\/shared-letter\.css\?v=\d+/);
  assert.match(viewerHtml, /\.\.\/shared-letter\.css\?v=\d+/);
  assert.match(creator, /WhisperPost\.encodeLetter/);
  assert.match(viewer, /WhisperPost\.decodeLetter/);
  assert.doesNotMatch(creator, /searchParams\.set\('(ep|st|ws|wc)'/);
});

test('viewer includes a styled letter download action and embedded export stylesheet', () => {
  const viewer = fs.readFileSync(path.join(root, 'viewer', 'viewer.js'), 'utf8');
  const html = fs.readFileSync(path.join(root, 'viewer', 'view.html'), 'utf8');
  assert.match(html, /id="downloadLetter"/);
  assert.match(viewer, /downloadLetter/);
  assert.match(viewer, /text\/html/);
  assert.match(viewer, /viewer\.css/);
  assert.match(viewer, /export-envelope-set/);
  assert.match(viewer, /Envelope wax-seal side/);
});

test('both envelope viewers keep the stamp face readable after a flip', () => {
  const css = fs.readFileSync(path.join(root, 'viewer', 'viewer.css'), 'utf8');
  assert.match(css, /\.viewer-envelope\.flipped\s*\{[^}]*rotateY\(180deg\)/);
  assert.match(css, /\.viewer-envelope\s+\.vface\.back\s*\{[^}]*rotateY\(180deg\)/);
  assert.match(css, /\.viewer-envelope\s+\.vface\.front\s*\{[^}]*rotateY\(0deg\)/);
});

test('creator and viewer apply the same paper theme and wrap unbroken message text', () => {
  const creator = fs.readFileSync(path.join(root, 'creator', 'creator.js'), 'utf8');
  const viewer = fs.readFileSync(path.join(root, 'viewer', 'viewer.js'), 'utf8');
  const creatorCss = fs.readFileSync(path.join(root, 'creator', 'creator.css'), 'utf8');
  const viewerCss = fs.readFileSync(path.join(root, 'viewer', 'viewer.css'), 'utf8');
  const sharedCss = fs.readFileSync(path.join(root, 'shared-letter.css'), 'utf8');
  assert.match(creator, /WhisperPost\.renderLetter\(paper,state\)/);
  assert.match(viewer, /WhisperPost\.renderLetter\(\$\('letter'\),state\)/);
  assert.match(creatorCss + viewerCss, /\.message\s*\{[^}]*overflow-wrap:\s*anywhere/);
  assert.match(sharedCss, /\.message\s*\{[^}]*overflow-wrap:\s*anywhere/);
  assert.match(sharedSource, /paperAppearance\(state\.paper,state\.texture,state\.border\)/);
  const appearance = context.window.WhisperPost.paperAppearance('midnight', 'linen', 'silver');
  assert.match(appearance.backgroundImage, /repeating-linear-gradient/);
  assert.match(appearance.backgroundImage, /#17151b/);
  assert.equal(appearance.border, '2px solid #a7b5c8');
});

test('creator and viewer use one shared renderer for letter appearance and copy', () => {
  const creator = fs.readFileSync(path.join(root, 'creator', 'creator.js'), 'utf8');
  const viewer = fs.readFileSync(path.join(root, 'viewer', 'viewer.js'), 'utf8');
  assert.match(creator, /WhisperPost\.renderLetter\(/);
  assert.match(viewer, /WhisperPost\.renderLetter\(/);
  assert.match(sharedSource, /function renderLetter\(/);
  assert.match(sharedSource, /createdDate/);
  assert.match(creator, /addEventListener\("storage"/);
  assert.match(creator, /Updated from another Creator tab/);
  const makeLetter = () => {
    const parts = Object.fromEntries(['date','greeting','message','signature','sender','watermark','corners'].map(name => [name, fakeElement()]));
    const letter = fakeElement();
    letter.querySelector = selector => parts[selector.match(/data-letter-part="([^"]+)"/)?.[1]] || null;
    return { letter, parts };
  };
  const state = { createdDate:'2026-10-14', recipient:'Ari', sender:'Nina', greeting:'Hello', signature:'Always,', message:'For you', paper:'parchment', texture:'linen', border:'silver', watermark:'moon', corner:'ornate', bodyFont:"'Cinzel',serif", signatureFont:"'Allura',cursive", ink:'#163b2a' };
  const creatorPreview = makeLetter(), viewerLetter = makeLetter();
  context.window.WhisperPost.renderLetter(creatorPreview.letter, state);
  context.window.WhisperPost.renderLetter(viewerLetter.letter, state);
  assert.equal(creatorPreview.letter.className, viewerLetter.letter.className);
  assert.deepEqual(creatorPreview.letter.style.values, viewerLetter.letter.style.values);
  for (const part of Object.keys(creatorPreview.parts)) {
    assert.equal(creatorPreview.parts[part].textContent, viewerLetter.parts[part].textContent);
  }
});

test('silk ribbon and bow decorations are confined to the wax-seal face', () => {
  const creator = fs.readFileSync(path.join(root, 'creator', 'creator.js'), 'utf8');
  const creatorHtml = fs.readFileSync(path.join(root, 'creator', 'index.html'), 'utf8');
  const viewer = fs.readFileSync(path.join(root, 'viewer', 'viewer.js'), 'utf8');
  const viewerHtml = fs.readFileSync(path.join(root, 'viewer', 'view.html'), 'utf8');
  assert.match(creator, /envelopeDesignSvg\(design,'front'\)/);
  assert.match(creator, /state\.ornament==='silkbow'/);
  assert.match(viewer, /envelopeDesignSvg\(design,'front'\)/);
  assert.match(viewer, /state\.ornament==='silkbow'/);
  assert.match(creatorHtml, /id="bowBack"/);
  assert.match(viewerHtml, /id="bowBack"/);
});

test('watermark glyphs come from one shared map and vine ornaments retain their frame', () => {
  const shared = context.window.WhisperPost;
  const creator = fs.readFileSync(path.join(root, 'creator', 'creator.js'), 'utf8');
  const viewer = fs.readFileSync(path.join(root, 'viewer', 'viewer.js'), 'utf8');
  const creatorCss = fs.readFileSync(path.join(root, 'creator', 'creator.css'), 'utf8');
  const viewerCss = fs.readFileSync(path.join(root, 'viewer', 'viewer.css'), 'utf8');
  for (const [key, glyph] of Object.entries({heart:'♥',rose:'🌹',butterfly:'🦋',moon:'🌙',stars:'✦',cloud:'☁'})) {
    assert.equal(shared.watermarkGlyph(key), glyph);
  }
  assert.match(sharedSource, /watermarkAppearance\(state\.watermark\)/);
  assert.match(creatorCss, /\.ornament\.vines[^}]*border:2px solid/);
  assert.match(viewerCss, /\.vornament\.vines[^}]*border:2px solid/);
  assert.match(viewerCss, /\.vface\.back>\.motif-layer\{[^}]*z-index:8/);
});

test('download can fall back to CSSOM and inline computed styles when file fetch is blocked', () => {
  const viewer = fs.readFileSync(path.join(root, 'viewer', 'viewer.js'), 'utf8');
  assert.match(viewer, /document\.styleSheets/);
  assert.match(viewer, /inlineLetterStyles\(\$\('letter'\),letter\)/);
  assert.match(viewer, /URL\.createObjectURL\(new Blob/);
  assert.match(viewer, /setTimeout\(\(\)=>URL\.revokeObjectURL\(url\),30000\)/);
});

test('download preserves inset positioning for letter corner decorations', () => {
  const viewer = fs.readFileSync(path.join(root, 'viewer', 'viewer.js'), 'utf8');
  const propertyList = viewer.match(/const properties=\[([^\]]+)\]/)?.[1] || '';
  for (const property of ['inset','top','right','bottom','left']) assert.ok(propertyList.includes(`'${property}'`), `${property} is copied into the standalone export`);
  assert.match(viewer, /position==='absolute'&&inset!=='auto'/);
});

test('standalone download fallback includes the selected ornate corner artwork', () => {
  const viewer = fs.readFileSync(path.join(root, 'viewer', 'viewer.js'), 'utf8');
  const css = fs.readFileSync(path.join(root, 'viewer', 'viewer.css'), 'utf8');
  const sharedCss = fs.readFileSync(path.join(root, 'shared-letter.css'), 'utf8');
  assert.match(viewer, /corner-layer\.ornate:before/);
  assert.match(viewer, /corner-layer\.ornate:after/);
  assert.match(viewer, /content:\\?"❦\\?"/);
  assert.match(css, /\.corner-layer\.ornate:before\{left:0;top:0\}/);
  assert.match(css, /\.corner-layer\.ornate:after\{right:0;bottom:0/);
  assert.match(sharedCss, /\.paper-corners\.ornate:before/);
  assert.match(sharedCss, /\.corner-layer\.ornate:before\{left:0;top:0\}/);
});

test('pearl ornament renders as paired draped strands in both creator and reader', () => {
  const shared = context.window.WhisperPost;
  const creator = fs.readFileSync(path.join(root, 'creator', 'creator.js'), 'utf8');
  const viewer = fs.readFileSync(path.join(root, 'viewer', 'viewer.js'), 'utf8');
  const pearls = shared.pearlGarlandSvg();
  assert.match(pearls, /class="pearl-garland"/);
  assert.equal((pearls.match(/<path /g) || []).length, 2);
  assert.equal((pearls.match(/<circle /g) || []).length, 150);
  assert.match(creator, /ornamentFront'\)\.innerHTML=state\.ornament==='pearls'\?window\.WhisperPost\.pearlGarlandSvg/);
  assert.match(viewer, /vornamentFront'\)\.innerHTML=state\.ornament==='pearls'\?window\.WhisperPost\.pearlGarlandSvg/);
});

test('creator and viewer stylesheets have balanced CSS blocks and functions', () => {
  for (const file of ['creator/creator.css', 'viewer/viewer.css']) {
    const css = fs.readFileSync(path.join(root, file), 'utf8');
    const stack = [];
    let quote = '';
    let comment = false;
    for (let i = 0; i < css.length; i++) {
      const char = css[i], next = css[i + 1];
      if (comment) { if (char === '*' && next === '/') { comment = false; i++; } continue; }
      if (quote) { if (char === '\\') i++; else if (char === quote) quote = ''; continue; }
      if (char === '/' && next === '*') { comment = true; i++; continue; }
      if (char === '"' || char === "'") { quote = char; continue; }
      if (char === '{' || char === '(') stack.push(char);
      if (char === '}' || char === ')') {
        const expected = char === '}' ? '{' : '(';
        assert.equal(stack.pop(), expected, `${file}: unmatched ${char} at ${i}`);
      }
    }
    assert.equal(stack.length, 0, `${file}: unclosed CSS block or function`);
    assert.equal(quote, '', `${file}: unclosed quoted value`);
    assert.equal(comment, false, `${file}: unclosed comment`);
  }
});

test('silk bow has one renderer so the ornament and envelope design cannot overlap', () => {
  const creator = fs.readFileSync(path.join(root, 'creator', 'creator.js'), 'utf8');
  const viewer = fs.readFileSync(path.join(root, 'viewer', 'viewer.js'), 'utf8');
  const creatorCss = fs.readFileSync(path.join(root, 'creator', 'creator.css'), 'utf8');
  const viewerCss = fs.readFileSync(path.join(root, 'viewer', 'viewer.css'), 'utf8');
  assert.match(creator, /state\.ornament==='none'\|\|state\.ornament==='silkbow'\?'':state\.ornament/);
  assert.match(viewer, /state\.ornament==='none'\|\|state\.ornament==='silkbow'\?'':state\.ornament/);
  assert.doesNotMatch(creatorCss + viewerCss, /(?:back-ornament|vornament)\.silkbow(?::before|:after)/);
});

test('envelope designs render from a shared in-bounds SVG system', () => {
  const creator = fs.readFileSync(path.join(root, 'creator', 'creator.js'), 'utf8');
  const viewer = fs.readFileSync(path.join(root, 'viewer', 'viewer.js'), 'utf8');
  const styles = fs.readFileSync(path.join(root, 'creator', 'creator.css'), 'utf8') + fs.readFileSync(path.join(root, 'viewer', 'viewer.css'), 'utf8');
  const shared = context.window.WhisperPost;
  for (const key of ['botanical','celestial','royal','lace','ribbon','artnouveau','damask','agate','engraved','embossed']) {
    const art = shared.envelopeDesignSvg(key);
    assert.match(art, /viewBox="0 0 1000 645"/);
    assert.match(art, /class="envelope-art"/);
  }
  assert.equal(shared.normalizeEnvelopeDesign('artdeco'),'engraved');
  assert.equal(shared.normalizeEnvelopeDesign('brocade'),'damask');
  assert.equal(shared.normalizeEnvelopeDesign('marbled'),'agate');
  assert.equal(shared.normalizeEnvelopeDesign('minimal'),'embossed');
  assert.match(shared.envelopeDesignSvg('ribbon','front'), /<svg[^>]*><defs/);
  assert.doesNotMatch(shared.envelopeDesignSvg('ribbon','front'), /<path d="M0 284/);
  assert.match(creator, /envelopeDesignSvg/);
  assert.match(viewer, /envelopeDesignSvg/);
  assert.match(styles, /\.envelope-art\s*\{/);
});

test('celestial star ornament uses a restrained shared constellation instead of repeated glyphs', () => {
  const shared = context.window.WhisperPost;
  const creator = fs.readFileSync(path.join(root, 'creator', 'creator.js'), 'utf8');
  const viewer = fs.readFileSync(path.join(root, 'viewer', 'viewer.js'), 'utf8');
  const creatorCss = fs.readFileSync(path.join(root, 'creator', 'creator.css'), 'utf8');
  const viewerCss = fs.readFileSync(path.join(root, 'viewer', 'viewer.css'), 'utf8');
  const art = shared.starOrnamentSvg();
  assert.equal((art.match(/<path /g) || []).length, 7);
  assert.match(creator, /starOrnamentSvg/);
  assert.match(viewer, /starOrnamentSvg/);
  assert.match(creatorCss + viewerCss, /\.star-ornament-art\s*\{/);
});

test('paper textures have distinct visual signatures', () => {
  const shared = context.window.WhisperPost;
  const keys = ['paper', 'linen', 'grain', 'silk', 'cotton', 'marble'];
  const textures = keys.map(key => shared.paperAppearance('ivory', key, 'none').backgroundImage);
  assert.equal(new Set(textures).size, keys.length);
  assert.notEqual(textures[keys.indexOf('linen')], textures[keys.indexOf('cotton')]);
  assert.notEqual(textures[keys.indexOf('silk')], textures[keys.indexOf('marble')]);
});

test('selected signature font styles the sender name and closing text uses body font', () => {
  const creator = fs.readFileSync(path.join(root, 'creator', 'creator.js'), 'utf8');
  const viewer = fs.readFileSync(path.join(root, 'viewer', 'viewer.js'), 'utf8');
  assert.match(sharedSource, /part\("sender"\)\.style\.fontFamily=state\.signatureFont/);
  assert.match(sharedSource, /part\("signature"\)\.style\.fontFamily=state\.bodyFont/);
});

test('weak envelope styles are replaced with distinct improved options', () => {
  const html = fs.readFileSync(path.join(root, 'creator', 'index.html'), 'utf8');
  for (const label of ['Art Deco', 'Woven Brocade', 'Hand Marbled', 'Quiet Minimal']) {
    assert.doesNotMatch(html, new RegExp(label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  }
  for (const label of ['Art Nouveau', 'Velvet Damask', 'Agate Veil', 'Embossed Ivory']) assert.match(html, new RegExp(label));
});

test('paper themes use richer color stops while retaining separate color families', () => {
  const shared = context.window.WhisperPost;
  const expected = {
    ivory: ['#f7ecd9','#dfc39a'], blush: ['#f9e2ec','#dda3ba'], moon: ['#e1eaf8','#a9bfdf'],
    garden: ['#e3f1df','#a8c99d'], parchment: ['#ead29b','#b48649'], lavender: ['#eadcf5','#bba0d9'],
    seafoam: ['#d7f0e6','#92c5b6'], terracotta: ['#f0d1bc','#cf9072']
  };
  for (const [theme, stops] of Object.entries(expected)) {
    const image = shared.paperAppearance(theme, 'none', 'none').backgroundImage;
    assert.ok(image.includes(stops[0]) && image.includes(stops[1]), `${theme} keeps its richer pair of colors`);
  }
});

test('watermarks use matching color and visible glow in creator, viewer, and shared styles', () => {
  const shared = context.window.WhisperPost;
  const creator = fs.readFileSync(path.join(root, 'creator', 'creator.js'), 'utf8');
  const viewer = fs.readFileSync(path.join(root, 'viewer', 'viewer.js'), 'utf8');
  const css = fs.readFileSync(path.join(root, 'shared-letter.css'), 'utf8');
  const look = shared.watermarkAppearance('heart');
  assert.equal(look.glyph, '♥');
  assert.match(look.color, /^#[0-9a-f]{6}$/i);
  assert.match(look.glow, /^rgba\(/);
  assert.match(sharedSource, /watermarkAppearance\(state\.watermark\)/);
  assert.match(css, /\.watermark[^}]*text-shadow:[^}]*var\(--watermark-glow/);
  assert.match(css, /\.watermark[^}]*opacity:\s*\.2/);
});

test('paper textures use visibly different macro patterns rather than similar fine noise', () => {
  const shared = context.window.WhisperPost;
  const texture = key => shared.paperAppearance('ivory', key, 'none').backgroundImage;
  const signatures = {
    paper: '92deg', linen: '90deg', grain: 'radial-gradient', silk: '112deg', cotton: '86deg', marble: 'conic-gradient'
  };
  for (const [key, signature] of Object.entries(signatures)) assert.ok(texture(key).includes(signature), `${key} has its own texture signature`);
  const values = Object.keys(signatures).map(texture);
  assert.equal(new Set(values).size, values.length);
});

test('texture and other native selects update on change without being reset during input', () => {
  const creator = fs.readFileSync(path.join(root, 'creator', 'creator.js'), 'utf8');
  const html = fs.readFileSync(path.join(root, 'creator', 'index.html'), 'utf8');
  assert.match(html, /<select id="texture">/);
  assert.match(creator, /const selectIds=\[.*"texture".*\]/);
  assert.match(creator, /selectIds\.forEach\(id=>\$\(id\)\.addEventListener\("change"/);
  assert.doesNotMatch(creator, /const inputIds=\[.*"texture".*\]/);
});

test('an open share panel refreshes its snapshot link after design edits', () => {
  const creator = fs.readFileSync(path.join(root, 'creator', 'creator.js'), 'utf8');
  assert.match(creator, /async function refreshShareUrl\(\)/);
  assert.match(creator, /if\(!\$\("shareModal"\)\.classList\.contains\("hidden"\)\)\s*refreshShareUrl\(\)/);
  assert.match(creator, /async function openShare\(\)\s*\{[^}]*refreshShareUrl\(\)/s);
});

test('share actions cannot send a previous letter while the latest link is encoding', () => {
  const creator = fs.readFileSync(path.join(root, 'creator', 'creator.js'), 'utf8');
  assert.match(creator, /function setSharePending\(\)/);
  assert.match(creator, /shareUrl"\)\.value\s*=\s*""/);
  assert.match(creator, /shareActionIds[\s\S]*disabled\s*=\s*true/);
  assert.match(creator, /async function refreshShareUrl\(\)[\s\S]*setSharePending\(\)[\s\S]*setShareReady\(\)/);
  assert.match(creator, /function requireShareReady\(\)\{if\(shareReady\)return true;toast\("Preparing the latest letter/);
  for (const id of ['copyBtn', 'nativeBtn', 'waBtn', 'tgBtn', 'mailBtn']) {
    assert.match(creator, new RegExp(`\\$\\("${id}"\\)\\.onclick=[^;]*requireShareReady\\(\\)`), `${id} waits for a fresh URL`);
  }
});

test('reader opening sequences the seal, flap, letter, and ink while honoring reduced motion', () => {
  const viewer = fs.readFileSync(path.join(root, 'viewer', 'viewer.js'), 'utf8');
  const css = fs.readFileSync(path.join(root, 'viewer', 'viewer.css'), 'utf8');
  assert.match(viewer, /seal-releasing/);
  assert.match(viewer, /flap-opening/);
  assert.match(viewer, /letter-arriving/);
  assert.match(viewer, /ink-reveal/);
  assert.match(viewer, /prefers-reduced-motion/);
  assert.match(css, /\.viewer-envelope\.seal-releasing\s+#vwax/);
  assert.match(css, /\.viewer-envelope\.flap-opening\s+\.back-flap/);
  assert.match(css, /\.reading\.letter-arriving/);
  assert.match(css, /\.ink-reveal/);
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
});

test('artwork normalizer clamps transforms and drops malformed records', () => {
  const canvas = context.window.WhisperPostCanvas;
  assert.ok(canvas, 'shared canvas model is available');
  const artwork = canvas.normalizeArtwork({
    'envelope.front.stamp': { x: .9, y: -.2, width: .5, height: .4, rotation: 540, z: 200 },
    'unknown.decoration': { x: .1, y: .1, width: .5, height: .5, rotation: 0, z: 1 }
  }, [
    { id: 'safe', surface: 'paper', kind: 'image', x: .2, y: .3, width: .4, height: .5, rotation: 0, z: 4, src: 'data:image/png;base64,AAAA' },
    { id: 'bad', surface: 'moon', kind: 'image', x: 0, y: 0, width: 1, height: 1, rotation: 0, z: 1, src: 'javascript:alert(1)' }
  ]);
  assert.equal(artwork.placements['envelope.front.stamp'].x, .5);
  assert.equal(artwork.placements['envelope.front.stamp'].y, 0);
  assert.equal(artwork.placements['envelope.front.stamp'].rotation, 180);
  assert.equal(artwork.placements['envelope.front.stamp'].z, 99);
  assert.deepEqual(JSON.parse(JSON.stringify(Object.keys(artwork.placements))), ['envelope.front.stamp']);
  assert.deepEqual(JSON.parse(JSON.stringify(artwork.layers.map(layer => layer.id))), ['safe']);
});

test('legacy centered stamp placement returns to the original top-right CSS default once', async () => {
  const migrate = context.window.WhisperPostCanvas.migrateLegacyCenteredStamp;
  assert.equal(typeof migrate, 'function');
  const centered = { 'envelope.front.stamp': { x: .4, y: .34, width: .2, height: .2, rotation: 0, z: 30 } };
  const migrated = migrate(centered, false);
  assert.equal(migrated.placements['envelope.front.stamp'], undefined, 'remove the obsolete center override so top/right CSS applies');
  assert.equal(migrated.migrated, true);
  const laterIntentionalMove = { 'envelope.front.stamp': { x: .4, y: .34, width: .2, height: .2, rotation: 0, z: 30 } };
  assert.ok(migrate(laterIntentionalMove, true).placements['envelope.front.stamp'], 'preserve future user-selected positions after one-time migration');
  const oldLink = await context.window.WhisperPost.decodeLetter(await context.window.WhisperPost.encodeLetter({ placements: centered, layers: [] }));
  assert.equal(oldLink.placements['envelope.front.stamp'], undefined, 'legacy share links open with the stamp at the CSS top-right position');
  const savedCustomLink = await context.window.WhisperPost.decodeLetter(await context.window.WhisperPost.encodeLetter({ placements: laterIntentionalMove, stampPositionMigrated: true, layers: [] }));
  assert.ok(savedCustomLink.placements['envelope.front.stamp'], 'newly customized stamp positions remain shareable');
});

test('sticker catalog resolves bundled ids and rejects unknown ids', () => {
  const catalog = context.window.WhisperPostStickers;
  assert.equal(typeof catalog?.resolve, 'function');
  const item = catalog.resolve('user-001');
  assert.equal(item.id, 'user-001');
  assert.match(item.src, /^\.\.\/assets\/stickers\/user\/[a-z0-9-]+\.webp$/);
  assert.equal(fs.existsSync(path.join(root, item.src.replace('../', ''))), true);
  assert.equal(catalog.resolve('../../creator/creator.js'), null);
});

test('sticker catalog filters originals and uploaded artwork without changing IDs', () => {
  const catalog = context.window.WhisperPostStickers;
  const originals = catalog.all(undefined, 'originals');
  const uploads = catalog.all(undefined, 'uploads');
  assert.equal(originals.length, 9);
  assert.equal(uploads.length, 97);
  assert.ok(originals.every(item => !item.id.startsWith('user-')));
  assert.ok(uploads.every(item => item.id.startsWith('user-')));
  assert.ok(catalog.all('Florals', 'uploads').every(item => item.category === 'Florals' && item.id.startsWith('user-')));
  assert.equal(catalog.resolve('fox-postal-art')?.id, 'fox-postal-art');
  assert.equal(catalog.resolve('user-001')?.id, 'user-001');
});

test('sticker library favorites and recent items persist safely outside letter state', async () => {
  const source = fs.readFileSync(path.join(root, 'sticker-library.js'), 'utf8');
  vm.runInNewContext(source, { window: context.window });
  const library = context.window.WhisperPostStickerLibrary;
  const data = new Map();
  const storage = { getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, String(value)) };
  const ids = Array.from(context.window.WhisperPostStickers.all(), item => item.id);
  assert.deepEqual(Array.from(library.toggleFavorite('user-001', storage)), ['user-001']);
  assert.deepEqual(Array.from(library.readFavorites(storage)), ['user-001']);
  assert.deepEqual(Array.from(library.toggleFavorite('not-a-sticker', storage)), ['user-001']);
  ids.slice(0, 13).forEach(id => library.recordRecent(id, storage));
  assert.deepEqual(Array.from(library.readRecent(storage)), ids.slice(1, 13).reverse());
  data.set('whisperpost.stickerFavorites.v1', JSON.stringify(['user-001', 'not-a-sticker']));
  assert.deepEqual(Array.from(library.readFavorites(storage)), ['user-001']);
  data.set('whisperpost.stickerFavorites.v1', '{bad json');
  assert.deepEqual(Array.from(library.readFavorites(storage)), []);
  const blocked = { getItem(){throw new Error('blocked')}, setItem(){throw new Error('blocked')} };
  library.toggleFavorite('user-002', blocked);
  assert.deepEqual(Array.from(library.readFavorites(blocked)), ['user-002']);
  const fallbackWindow = { WhisperPostStickers: context.window.WhisperPostStickers };
  vm.runInNewContext(source, { window: fallbackWindow });
  fallbackWindow.WhisperPostStickerLibrary.toggleFavorite('user-003');
  assert.deepEqual(Array.from(fallbackWindow.WhisperPostStickerLibrary.readFavorites()), ['user-003']);
  const decoded = await context.window.WhisperPost.decodeLetter(await context.window.WhisperPost.encodeLetter({ recipient: 'Ari', layers: [], favorites: ['bow-ruby'] }));
  assert.equal(Object.hasOwn(decoded, 'favorites'), false);
});

test('sticker library category counts reflect the filtered source set', () => {
  const source = fs.readFileSync(path.join(root, 'sticker-library.js'), 'utf8');
  vm.runInNewContext(source, { window: context.window });
  const library = context.window.WhisperPostStickerLibrary;
  const uploads = context.window.WhisperPostStickers.all(undefined, 'uploads');
  const counts = JSON.parse(JSON.stringify(library.categoryCounts(uploads)));
  assert.equal(Object.values(counts).reduce((sum, count) => sum + count, 0), 97);
  assert.ok(counts.Florals > 0);
  assert.equal(counts.Characters, uploads.filter(item => item.category === 'Characters').length);
});

test('all curated sticker and frame assets have safe relative paths and offline embeds', () => {
  const stickers = context.window.WhisperPostStickers.all();
  const frames = context.window.WhisperPostFrames.all().filter(frame => frame.src);
  assert.equal(stickers.length, 106);
  assert.equal(frames.length, 4);
  vm.runInNewContext(fs.readFileSync(path.join(root, 'generated-sticker-inline-data.js'), 'utf8'), { window: context.window });
  for (const asset of [...stickers, ...frames]) {
    assert.match(asset.src, /^\.\.\/assets\/(stickers|frames)\/[a-z0-9/-]+\.(svg|webp|png)$/);
    assert.equal(fs.existsSync(path.join(root, asset.src.replace('../', ''))), true);
    const embedded = asset.src.endsWith('.svg') ? context.window.WhisperPostInlineAssets.toDataUri(asset.src) : asset.src.includes('/generated/') ? context.window.WhisperPostGeneratedStickerAssets.toDataUri(asset.src) : context.window.WhisperPostInlineStickerAssets?.toDataUri(asset.src);
    assert.ok(embedded, `${asset.src} is embedded for export`);
  }
});

test('user supplied sticker pack is optimized, categorized, and keeps source filenames traceable', () => {
  const stickers = context.window.WhisperPostStickers.all().filter(item => item.id.startsWith('user-'));
  assert.equal(stickers.length, 97);
  assert.ok(stickers.every(item => item.category && /^\.\.\/assets\/stickers\/user\/[a-z0-9-]+\.webp$/.test(item.src)));
  assert.ok(stickers.every(item => fs.existsSync(path.join(root, item.src.replace('../', '')))));
  const notes = fs.readFileSync(path.join(root, 'docs', 'user-supplied-assets.md'), 'utf8');
  assert.match(notes, /stickers\.zip/);
  assert.match(notes, /license information was not included/i);
});

test('sticker layers round-trip through the share codec', async () => {
  const artwork = context.window.WhisperPostCanvas.normalizeArtwork({}, [{ id: 'sticker-rose-1', surface: 'paper', kind: 'sticker', stickerId: 'user-001', x: .2, y: .3, width: .18, height: .22, rotation: 7, z: 40, visible: false }]);
  assert.equal(artwork.layers.length, 1);
  assert.equal(artwork.layers[0].kind, 'sticker');
  assert.equal(artwork.layers[0].stickerId, 'user-001');
  assert.equal(artwork.layers[0].visible, false);
  const decoded = await context.window.WhisperPost.decodeLetter(await context.window.WhisperPost.encodeLetter({ ...artwork, message: 'A letter with a sticker' }));
  assert.equal(decoded.layers[0].stickerId, 'user-001');
  assert.equal(decoded.layers[0].rotation, 7);
  assert.equal(decoded.layers[0].visible, false);
});

test('legacy artwork without stickers remains readable and unknown sticker IDs are ignored', () => {
  const normalize = context.window.WhisperPostCanvas.normalizeArtwork;
  const old = normalize({}, [{ id: 'old-stroke', surface: 'paper', kind: 'stroke', x: 0, y: 0, width: 1, height: 1, rotation: 0, z: 3, points: [{ x: 0, y: 0 }, { x: 1, y: 1 }], color: '#123456' }]);
  assert.equal(old.layers[0].kind, 'stroke');
  assert.equal(normalize({}, [{ id: 'bad', surface: 'paper', kind: 'sticker', stickerId: '../nope.svg', x: .1, y: .1, width: .2, height: .2, rotation: 0, z: 1 }]).layers.length, 0);
});

test('shared codec round-trips placements and image/stroke layers', async () => {
  const original = {
    recipient: 'Ari', sender: 'Nina',
    placements: { 'paper.watermark': { x: .25, y: .2, width: .5, height: .4, rotation: 12, z: 3 } },
    layers: [
      { id: 'photo-1', surface: 'paper', kind: 'image', x: .2, y: .25, width: .3, height: .4, rotation: 3, z: 5, src: 'data:image/webp;base64,AAAA' },
      { id: 'stroke-1', surface: 'envelope.back', kind: 'stroke', x: .1, y: .2, width: .6, height: .5, rotation: 0, z: 6, points: [{ x: .1, y: .2 }, { x: .7, y: .8 }], color: '#aabbcc', strokeWidth: .006 }
    ]
  };
  const decoded = await context.window.WhisperPost.decodeLetter(await context.window.WhisperPost.encodeLetter(original));
  assert.deepEqual(JSON.parse(JSON.stringify(decoded.placements)), original.placements);
  original.layers[0].frameId = 'none';
  assert.deepEqual(JSON.parse(JSON.stringify(decoded.layers)), original.layers);
});

test('legacy share payloads without artwork decode with empty artwork', async () => {
  const oldPayload = { v: 6, r: 'Mia', f: 'Lee' };
  const legacyEncoded = `j.${Buffer.from(JSON.stringify(oldPayload)).toString('base64url')}`;
  const decoded = await context.window.WhisperPost.decodeLetter(legacyEncoded);
  assert.equal(decoded.recipient, 'Mia');
  assert.equal(decoded.sender, 'Lee');
  assert.deepEqual(JSON.parse(JSON.stringify(decoded.placements)), {});
  assert.deepEqual(JSON.parse(JSON.stringify(decoded.layers)), []);
});

test('share payload reader prefers fragment data and falls back to the legacy query', () => {
  const read = context.window.WhisperPostCanvas?.readSharePayload;
  assert.equal(typeof read, 'function');
  assert.equal(read('?l=oldPayload', '#l=newPayload'), 'newPayload');
  assert.equal(read('?l=oldPayload', ''), 'oldPayload');
  assert.equal(read('', '#other=1'), null);
});

test('shared renderer applies built-in placement and visibility to its face', () => {
  const renderSurface = context.window.WhisperPostCanvas.renderSurface;
  assert.equal(typeof renderSurface, 'function');
  const stamp = fakeElement(); stamp.dataset.decorationId = 'envelope.front.stamp';
  const wax = fakeElement(); wax.dataset.decorationId = 'envelope.back.wax';
  const front = fakeElement(); front.decorations = [stamp]; front.artworkHosts = {};
  const back = fakeElement(); back.decorations = [wax]; back.artworkHosts = {};
  const state = { placements: { 'envelope.front.stamp': { x: .5, y: .2, width: .2, height: .2, rotation: 8, z: 30 }, 'envelope.back.wax': { x: .2, y: .2, width: .2, height: .2, rotation: 0, z: 2, visible: false } }, layers: [] };
  renderSurface(front, state, 'envelope.front');
  assert.equal(stamp.style.getPropertyValue('left'), '50%');
  assert.equal(stamp.style.getPropertyValue('width'), '20%');
  assert.equal(stamp.style.getPropertyValue('z-index'), '30');
  assert.equal(wax.style.getPropertyValue('display'), '');
  renderSurface(back, state, 'envelope.back');
  assert.equal(wax.style.getPropertyValue('visibility'), 'hidden');
  renderSurface(back, state, 'envelope.back', { interactive: true });
  assert.equal(wax.style.getPropertyValue('pointer-events'), 'auto');
  renderSurface(front, state, 'envelope.front', { interactive: true });
  assert.equal(front.children.at(-1).style.getPropertyValue('pointer-events'), 'none', 'empty artwork host must not block pointer selection of the built-in stamp');
  assert.equal(stamp.style.getPropertyValue('pointer-events'), 'auto', 'the stamp remains a direct pointer target while editing');
  renderSurface(back, state, 'envelope.back');
  assert.equal(wax.style.getPropertyValue('pointer-events'), '');
});

test('stamp editing opens on the front envelope surface', () => {
  const html = fs.readFileSync(path.join(root, 'creator', 'index.html'), 'utf8');
  const editor = fs.readFileSync(path.join(root, 'canvas-editor.js'), 'utf8');
  assert.match(html, /id="canvasSurface"><option value="envelope\.front"/);
  assert.match(editor, /let surface = "envelope\.front"/);
});

test('dragging the built-in stamp commits its new position', () => {
  const stamp = fakeElement();
  stamp.dataset.decorationId = 'envelope.front.stamp';
  stamp.closest = selector => selector === '[data-layer-id],[data-decoration-id]' ? stamp : null;
  const root = fakeElement();
  root.decorations = [stamp];
  root.artworkHosts = {};
  root.classList.toggle = function (name, value) { if (value) this.values.add(name); else this.values.delete(name); };
  root.listeners = {};
  root.addEventListener = (name, handler) => { root.listeners[name] = handler; };
  root.getBoundingClientRect = () => ({ left: 0, top: 0, width: 100, height: 100 });
  root.setPointerCapture = () => {};
  root.focus = () => {};
  root.removeAttribute = () => {};
  const layers = fakeElement();
  const document = { getElementById: id => id === 'canvasLayers' ? layers : null, addEventListener() {}, removeEventListener() {}, createElement: tag => { const node = fakeElement(tag); node.append = (...children) => children.forEach(child => node.appendChild(child)); return node; } };
  context.window.document = document;
  let state = { placements: {}, layers: [] };
  const editor = context.window.WhisperPostCanvasEditor.mount({ roots: { 'envelope.front': root }, readState: () => state, commitState: next => { state = next; } });
  editor.setEnabled(true);
  const dispatch = (name, x, y) => root.listeners[name]({ button: 0, pointerId: 7, clientX: x, clientY: y, target: stamp, preventDefault() {} });
  dispatch('pointerdown', 30, 30);
  dispatch('pointermove', 50, 60);
  dispatch('pointerup', 50, 60);
  assert.equal(state.placements['envelope.front.stamp'].x, .42);
  assert.equal(state.placements['envelope.front.stamp'].y, .52);
  editor.destroy();
  delete context.window.document;
});

test('shared renderer draws embedded image and vector stroke on their selected surface', () => {
  const renderSurface = context.window.WhisperPostCanvas.renderSurface;
  assert.equal(typeof renderSurface, 'function');
  const host = fakeElement();
  const root = fakeElement(); root.artworkHosts = { paper: host }; root.decorations = [];
  const state = { placements: {}, layers: [
    { id: 'photo', surface: 'paper', kind: 'image', x: .1, y: .2, width: .3, height: .4, rotation: 0, z: 4, src: 'data:image/webp;base64,AAAA' },
    { id: 'ink', surface: 'envelope.back', kind: 'stroke', x: 0, y: 0, width: 1, height: 1, rotation: 0, z: 5, points: [{ x: 0, y: 0 }, { x: 1, y: 1 }], color: '#123456', strokeWidth: .006 }
  ] };
  renderSurface(root, state, 'paper');
  assert.equal(host.children.length, 1);
  assert.equal(host.children[0].dataset.layerId, 'photo');
  assert.equal(host.children[0].children[0].tagName, 'IMG');
  assert.equal(host.children[0].children[0].src, 'data:image/webp;base64,AAAA');
});

test('shared renderer draws a catalog sticker as a relative project asset', () => {
  const host = fakeElement(), root = fakeElement(); root.artworkHosts = { paper: host }; root.decorations = [];
  context.window.WhisperPostCanvas.renderSurface(root, { placements: {}, layers: [{ id: 'sticker-one', surface: 'paper', kind: 'sticker', stickerId: 'user-001', x: .2, y: .3, width: .2, height: .2, rotation: 0, z: 40 }] }, 'paper');
  assert.equal(host.children.length, 1);
  assert.equal(host.children[0].dataset.layerKind, 'sticker');
  assert.equal(host.children[0].children[0].src, '../assets/stickers/user/user-001.webp');
});

test('creator and viewer load shared renderer with stable envelope and paper decoration ids', () => {
  const creatorHtml = fs.readFileSync(path.join(root, 'creator', 'index.html'), 'utf8');
  const viewerHtml = fs.readFileSync(path.join(root, 'viewer', 'view.html'), 'utf8');
  assert.match(creatorHtml, /canvas-renderer\.js/);
  assert.match(viewerHtml, /canvas-renderer\.js/);
  assert.match(creatorHtml, /\.\.\/sticker-catalog\.js\?v=37/);
  assert.match(viewerHtml, /\.\.\/sticker-catalog\.js\?v=37/);
  assert.match(creatorHtml, /\.\.\/frame-catalog\.js\?v=35/);
  assert.match(viewerHtml, /\.\.\/frame-catalog\.js\?v=35/);
  for (const id of ['envelope.front.stamp', 'envelope.back.wax', 'envelope.back.bow', 'paper.watermark', 'paper.corners']) {
    assert.ok(creatorHtml.includes(`data-decoration-id="${id}"`), `Creator exposes ${id}`);
    assert.ok(viewerHtml.includes(`data-decoration-id="${id}"`), `Viewer exposes ${id}`);
  }
  const creatorScript = fs.readFileSync(path.join(root, 'creator', 'creator.js'), 'utf8');
  assert.match(creatorScript, /if\(canvasEditor\)canvasEditor\.refresh\(\)/);
});

test('canvas editor commits normalized move and rotation transforms', () => {
  assert.equal(typeof context.window.WhisperPostCanvasEditor?.normalizeMove, 'function');
  const editorMove = context.window.WhisperPostCanvasEditor.normalizeMove;
  const moved = editorMove({ x: .2, y: .2, width: .2, height: .2, rotation: 0, z: 2 }, .15, -.1, 10);
  assert.deepEqual(JSON.parse(JSON.stringify(moved)), { x: .35, y: .1, width: .2, height: .2, rotation: 10, z: 2 });
  const hidden = editorMove({ x: .2, y: .2, width: .2, height: .2, rotation: 0, z: 2, visible: false }, .01, 0);
  assert.equal(hidden.visible, false);
  const fit = context.window.WhisperPostCanvasEditor.fitImage(1600, 900, 1.55);
  assert.ok(Math.abs(fit.width * 1.55 / fit.height - 1600 / 900) < .0001);
});

test('canvas undo and redo restore artwork snapshots', () => {
  const history = context.window.WhisperPostCanvasEditor?.createHistory;
  assert.equal(typeof history, 'function');
  const h = history({ placements: {}, layers: [] }, 3);
  h.commit({ placements: { 'paper.watermark': { x: 0, y: 0, width: .2, height: .2 } }, layers: [] });
  assert.deepEqual(JSON.parse(JSON.stringify(h.undo())), { placements: {}, layers: [] });
  assert.equal(h.redo().placements['paper.watermark'].width, .2);
});

test('canvas editor ignores keyboard shortcuts in form fields', () => {
  const ignores = context.window.WhisperPostCanvasEditor?.isFormTarget;
  assert.equal(typeof ignores, 'function');
  assert.equal(ignores({ tagName: 'TEXTAREA' }), true);
  assert.equal(ignores({ tagName: 'INPUT' }), true);
  assert.equal(ignores({ tagName: 'DIV', isContentEditable: true }), true);
  assert.equal(ignores({ tagName: 'DIV' }), false);
});

test('image layer validation accepts safe embedded raster data only', () => {
  const normalize = context.window.WhisperPostCanvas.normalizeArtwork;
  assert.equal(normalize({}, [{ id: 'ok', surface: 'paper', kind: 'image', x: 0, y: 0, width: .2, height: .2, src: 'data:image/png;base64,AAAA' }]).layers.length, 1);
  assert.equal(normalize({}, [{ id: 'bad', surface: 'paper', kind: 'image', x: 0, y: 0, width: .2, height: .2, src: 'data:image/svg+xml,<svg/>' }]).layers.length, 0);
});

test('image budget rejects payloads above 512 KiB without mutating the draft', () => {
  const layers = [{ id: 'existing', surface: 'paper', kind: 'image', src: 'data:image/png;base64,' + 'A'.repeat(650000) }];
  const before = JSON.stringify(layers);
  const editor = context.window.WhisperPostCanvasEditor;
  assert.equal(editor.canAddImage(layers, 40 * 1024), false);
  assert.equal(editor.canAddImage(layers, 8 * 1024), true);
  assert.equal(JSON.stringify(layers), before);
});

test('stroke sampling caps stored points at 1200', () => {
  const points = context.window.WhisperPostCanvas.sampleStroke(Array.from({ length: 2500 }, (_, i) => ({ x: i / 2500, y: .5 })));
  assert.equal(points.length, 1200);
  assert.equal(points[0].x, 0);
  assert.equal(points.at(-1).x, .9996);
});

test('editor assets remain relative and Creator/Viewer cache versions match', () => {
  const creator = fs.readFileSync(path.join(root, 'creator', 'index.html'), 'utf8');
  const viewer = fs.readFileSync(path.join(root, 'viewer', 'view.html'), 'utf8');
  assert.match(creator, /\.\.\/canvas-editor\.js\?v=\d+/);
  const version = creator.match(/\.\.\/shared-letter\.css\?v=(\d+)/)?.[1];
  assert.ok(version);
  assert.match(viewer, new RegExp(`shared-letter\\.css\\?v=${version}`));
  assert.match(viewer, new RegExp(`canvas-renderer\\.js\\?v=${version}`));
  assert.doesNotMatch(creator + viewer, /(?:src|href)="\/(?!\/)/);
});

test('none and plain options persist and render without optional decoration', async () => {
  const html = fs.readFileSync(path.join(root, 'creator', 'index.html'), 'utf8');
  const creator = fs.readFileSync(path.join(root, 'creator', 'creator.js'), 'utf8');
  const viewer = fs.readFileSync(path.join(root, 'viewer', 'viewer.js'), 'utf8');
  for (const [id, value] of [['envelopeDesign', 'plain'], ['waxSeal', 'none'], ['paperTheme', 'plain'], ['watermark', 'none'], ['texture', 'none']]) {
    assert.match(html, new RegExp(`<select id="${id}"[\\s\\S]*?<option value="${value}">`), `${id} has an explicit ${value} choice`);
  }
  assert.equal(context.window.WhisperPost.normalizeEnvelopeDesign('plain'), 'plain');
  assert.equal(context.window.WhisperPost.envelopeDesignSvg('plain', 'back'), '');
  assert.equal(context.window.WhisperPost.watermarkAppearance('none').glyph, '');
  const plain = context.window.WhisperPost.paperAppearance('plain', 'none', 'none');
  assert.equal(plain.border, 'none');
  assert.doesNotMatch(plain.backgroundImage, /repeating-linear-gradient|radial-gradient|conic-gradient/);
  assert.match(creator, /state\.waxSeal\s*===\s*['"]none['"]/);
});

test('hidden image layer has a Show action and can be shown after rerender', () => {
  const editor = context.window.WhisperPostCanvasEditor;
  assert.equal(typeof editor?.layerIsVisible, 'function');
  assert.equal(typeof editor?.visibilityLabel, 'function');
  assert.equal(typeof editor?.toggleLayerVisibility, 'function');
  const photo = { id: 'photo', visible: false };
  assert.equal(editor.visibilityLabel(editor.layerIsVisible(photo)), 'Show');
  assert.equal(editor.toggleLayerVisibility(photo), true);
  assert.equal(editor.visibilityLabel(editor.layerIsVisible(photo)), 'Hide');
  assert.equal(editor.toggleLayerVisibility(photo), false);
  assert.equal(editor.visibilityLabel(editor.layerIsVisible(photo)), 'Show');
  const source = fs.readFileSync(path.join(root, 'canvas-editor.js'), 'utf8');
  assert.match(source, /addRow\(layer\.id,[^;]*layerIsVisible\(layer\)/);
  assert.match(source, /toggleLayerVisibility\(item\)/);
});

test('Creator offers bundled stickers and image uploads but no drawing tool', () => {
  const html = fs.readFileSync(path.join(root, 'creator', 'index.html'), 'utf8');
  const creator = fs.readFileSync(path.join(root, 'creator', 'creator.js'), 'utf8');
  const editor = fs.readFileSync(path.join(root, 'canvas-editor.js'), 'utf8');
  assert.match(html, /id="stickerTray"/);
  assert.match(html, /id="canvasImage"/);
  assert.doesNotMatch(html, /id="drawColor"|id="canvasTool"/);
  assert.doesNotMatch(creator + editor, /tool\s*===\s*["']draw["']|drawColor|canvasTool/);
  assert.match(creator, /WhisperPostStickers\.all\(/);
  assert.match(editor, /getElementById\("stickerTray"\)/);
  assert.match(fs.readFileSync(path.join(root, 'canvas-renderer.js'), 'utf8'), /layer\.kind === "stroke"/);
});

test('adding a sticker creates a centered catalog-backed layer on the active surface', () => {
  const editor = context.window.WhisperPostCanvasEditor;
  assert.equal(typeof editor?.createStickerLayer, 'function');
  const layer = editor.createStickerLayer('user-001', 'envelope.back', 'fixed-id');
  assert.deepEqual(JSON.parse(JSON.stringify(layer)), { id: 'sticker-fixed-id', surface: 'envelope.back', kind: 'sticker', stickerId: 'user-001', x: .35, y: .35, width: .3, height: .3, rotation: 0, z: 40 });
  assert.equal(editor.createStickerLayer('../other.svg', 'paper', 'bad'), null);
  const source = fs.readFileSync(path.join(root, 'canvas-editor.js'), 'utf8');
  assert.match(source, /createStickerLayer\(button\.dataset\.stickerId,\s*surface\)/);
});

test('legacy stroke layers still render without exposing a drawing tool', () => {
  const artwork = context.window.WhisperPostCanvas.normalizeArtwork({}, [{ id: 'old-sketch', surface: 'paper', kind: 'stroke', x: 0, y: 0, width: 1, height: 1, rotation: 0, z: 4, color: '#123456', points: [{ x: 0, y: 0 }, { x: 1, y: 1 }] }]);
  assert.equal(artwork.layers[0].kind, 'stroke');
  const creator = fs.readFileSync(path.join(root, 'creator', 'creator.js'), 'utf8');
  assert.doesNotMatch(creator, /canvasEditor\.setTool/);
});

test('photo frame catalog validates bundled frame ids and supplies none', () => {
  const catalog = context.window.WhisperPostFrames;
  assert.equal(typeof catalog?.resolve, 'function');
  assert.equal(catalog.resolve('none').src, null);
  for (const id of ['instant-photo', 'oval', 'ornate', 'botanical']) {
    const item = catalog.resolve(id);
    assert.equal(item.id, id);
    assert.match(item.src, /^\.\.\/assets\/frames\/[a-z0-9-]+\.svg$/);
    assert.equal(fs.existsSync(path.join(root, 'assets', 'frames', path.basename(item.src))), true);
  }
  assert.equal(catalog.resolve('../outside.svg'), null);
});

test('photo frame stays attached through image normalization, visibility, and share round-trip', async () => {
  const image = { id: 'photo', surface: 'paper', kind: 'image', src: 'data:image/png;base64,AAAA', frameId: 'botanical', x: .1, y: .2, width: .3, height: .25, rotation: 0, z: 5, visible: false };
  const normalized = context.window.WhisperPostCanvas.normalizeArtwork({}, [image]);
  assert.equal(normalized.layers[0].frameId, 'botanical');
  const unknown = context.window.WhisperPostCanvas.normalizeArtwork({}, [{ ...image, frameId: '../bad.svg' }]);
  assert.equal(unknown.layers[0].frameId, 'none');
  const decoded = await context.window.WhisperPost.decodeLetter(await context.window.WhisperPost.encodeLetter({ ...normalized, message: 'framed' }));
  assert.equal(decoded.layers[0].frameId, 'botanical');
  assert.equal(decoded.layers[0].visible, false);
});

test('none frame renders photo alone and selected frame is one combined canvas layer', () => {
  const renderSurface = context.window.WhisperPostCanvas.renderSurface;
  const root = fakeElement(), host = fakeElement(); root.artworkHosts = { paper: host }; root.decorations = [];
  const imageState = frameId => ({ placements: {}, layers: [{ id: 'photo', surface: 'paper', kind: 'image', src: 'data:image/png;base64,AAAA', frameId, x: .1, y: .2, width: .3, height: .3, rotation: 0, z: 5 }] });
  renderSurface(root, imageState('none'), 'paper');
  assert.equal(host.children[0].children.length, 1);
  renderSurface(root, imageState('instant-photo'), 'paper');
  assert.equal(host.children.length, 1);
  assert.equal(host.children[0].dataset.layerId, 'photo');
  assert.equal(host.children[0].children.length, 2);
  assert.equal(host.children[0].children[1].className, 'canvas-frame-overlay');
});

test('changing frame on an image layer preserves its identity and transform', () => {
  const editor = context.window.WhisperPostCanvasEditor;
  assert.equal(typeof editor?.setImageFrame, 'function');
  const image = { id: 'photo', kind: 'image', frameId: 'none', x: .12, y: .2, width: .25, height: .35, rotation: 4 };
  assert.equal(editor.setImageFrame(image, 'oval'), true);
  assert.equal(image.frameId, 'oval');
  assert.equal(image.id, 'photo');
  assert.equal(image.width, .25);
  assert.equal(editor.setImageFrame(image, '../unknown'), false);
  assert.equal(image.frameId, 'oval');
});

test('Creator removes one-click theme packs but keeps general sticker browsing', () => {
  const html = fs.readFileSync(path.join(root, 'creator', 'index.html'), 'utf8');
  const creator = fs.readFileSync(path.join(root, 'creator', 'creator.js'), 'utf8');
  assert.doesNotMatch(html, /Theme Packs|themePreset|applyTheme|Enchanted Library|Web Hero|Cosmic Heroes|Storybook Garden|theme-presets\.js/);
  assert.doesNotMatch(creator, /themePreset|applyTheme|WhisperPostThemes/);
  assert.equal(fs.existsSync(path.join(root, 'theme-presets.js')), false);
  assert.match(html, /id="stickerCategories"/);
  assert.match(creator, /addCategory\(category,category,counts\[category\]\)/);
  for (const category of ['Decorative', 'Florals', 'Characters', 'Ribbons', 'Seals']) assert.ok(context.window.WhisperPostStickers.all().some(item => item.category === category));
});

test('music menu references every bundled track and documents its source', () => {
  const html = fs.readFileSync(path.join(root, 'creator', 'index.html'), 'utf8');
  const creator = fs.readFileSync(path.join(root, 'creator', 'creator.js'), 'utf8');
  const viewer = fs.readFileSync(path.join(root, 'viewer', 'viewer.js'), 'utf8');
  assert.doesNotMatch(html, /Theme Packs|themePreset|applyTheme/);
  assert.doesNotMatch(html, /draw directly on the paper/i);
  const attribution = fs.readFileSync(path.join(root, 'assets', 'audio', 'ATTRIBUTION.md'), 'utf8');
  for (const [id, file] of [['celesta', 'letter-celesta.wav'], ['guitar', 'gentle-guitar.wav'], ['strings', 'soft-strings.wav']]) {
    assert.match(creator, new RegExp(`${id}:["']${file}`));
    assert.match(viewer, new RegExp(`${id}:["']${file}`));
    assert.equal(fs.existsSync(path.join(root, 'assets', 'audio', file)), true);
    assert.match(attribution, new RegExp(file));
  }
  for (const [id, file] of [['lumenPiano', 'lumen-piano.mp3'], ['princessJewels', 'princess-jewels.mp3'], ['horror', 'horror-theme.mp3'], ['heroEntry', 'hero-entry.mp3'], ['medievalFestive', 'medieval-festive.mp3'], ['wizardMystery', 'wizard-mystery.mp3']]) {
    assert.match(creator, new RegExp(`${id}:`));
    assert.match(viewer, new RegExp(`${id}:`));
    assert.match(creator + viewer, new RegExp(file));
    assert.equal(fs.existsSync(path.join(root, 'assets', 'audio', file)), true);
    assert.match(attribution, new RegExp(file));
    assert.match(html, new RegExp(`value="${id}"`));
  }
  for (const [id, file] of [['birthdaySparkle', 'birthday-sparkle.mp3'], ['christmasCelebration', 'christmas-celebration.mp3'], ['partyCelebration', 'party-celebration.mp3']]) {
    assert.match(creator, new RegExp(`${id}:`));
    assert.match(viewer, new RegExp(`${id}:`));
    assert.match(creator + viewer, new RegExp(file));
    assert.equal(fs.existsSync(path.join(root, 'assets', 'audio', file)), true);
    assert.match(attribution, new RegExp(file));
    assert.match(html, new RegExp(`value="${id}"`));
  }
});

test('Creator and Viewer support boosted ambient volume while keeping old links readable', async () => {
  const html = fs.readFileSync(path.join(root, 'creator', 'index.html'), 'utf8');
  const creator = fs.readFileSync(path.join(root, 'creator', 'creator.js'), 'utf8');
  const viewer = fs.readFileSync(path.join(root, 'viewer', 'viewer.js'), 'utf8');
  const shared = fs.readFileSync(path.join(root, 'shared.js'), 'utf8');
  assert.match(html, /ambientVolume"[^>]*max="2\.5"/);
  assert.match(html, /audio-volume\.js\?v=35/);
  assert.ok(creator.includes('WhisperPostAudio.setLevel(audio,state.volume)'));
  assert.ok(viewer.includes('WhisperPostAudio.setLevel(a,state.volume)'));
  assert.ok(shared.includes('Math.min(2.5, Math.max(.15, Number(x.vol??1.5)))'));
  assert.match(fs.readFileSync(path.join(root, 'viewer', 'view.html'), 'utf8'), /audio-volume\.js\?v=35/);
  const gains = [];
  let contextCount = 0;
  class FakeAudioContext {
    constructor() { contextCount++; this.destination = {}; }
    createMediaElementSource(media) { return { media, connect() {} }; }
    createGain() { const node = { gain: { value: 1 }, connect() {} }; gains.push(node); return node; }
    resume() { return Promise.resolve(); }
  }
  const audioWindow = { AudioContext: FakeAudioContext };
  vm.runInNewContext(fs.readFileSync(path.join(root, 'audio-volume.js'), 'utf8'), { window: audioWindow });
  const media = { volume: .2 };
  assert.equal(audioWindow.WhisperPostAudio.setLevel(media, 2), 2);
  assert.equal(media.volume, 1);
  assert.equal(gains[0].gain.value, 2);
  assert.equal(audioWindow.WhisperPostAudio.normalizeLevel(9), 2.5);
  const localWindow = { AudioContext: FakeAudioContext, location: { protocol: 'file:' } };
  vm.runInNewContext(fs.readFileSync(path.join(root, 'audio-volume.js'), 'utf8'), { window: localWindow });
  const localMedia = { volume: 0 };
  assert.equal(localWindow.WhisperPostAudio.setLevel(localMedia, 2), 2);
  assert.equal(localMedia.volume, 1, 'file URLs use direct media playback at the browser maximum');
  assert.equal(contextCount, 1, 'file URLs must not route audio through Web Audio');
  const oldPayload = { v: 6, r: 'Mia', f: 'Lee' };
  const decoded = await context.window.WhisperPost.decodeLetter(`j.${Buffer.from(JSON.stringify(oldPayload)).toString('base64url')}`);
  assert.equal(decoded.volume, 1.5);
  const boosted = await context.window.WhisperPost.decodeLetter(await context.window.WhisperPost.encodeLetter({ volume: 2.2 }));
  assert.equal(boosted.volume, 2.2);
});

test('standalone download embeds bundled sticker and frame artwork as data images', () => {
  const viewer = fs.readFileSync(path.join(root, 'viewer', 'viewer.js'), 'utf8');
  const html = fs.readFileSync(path.join(root, 'viewer', 'view.html'), 'utf8');
  const inlineAssets = context.window.WhisperPostInlineAssets;
  assert.match(html, /asset-inline-data\.js/);
  assert.match(viewer, /inlineCatalogImages\(/);
  assert.match(viewer, /WhisperPostInlineAssets\.toDataUri/);
  assert.equal(inlineAssets.toDataUri('../assets/stickers/flower-rose.svg'), null, 'removed hand-drawn sticker art is no longer bundled as a sticker asset');
  for (const source of ['../assets/frames/instant-photo.svg']) {
    const data = inlineAssets.toDataUri(source);
    assert.match(data, /^data:image\/svg\+xml;charset=utf-8,/);
    const svg = decodeURIComponent(data.split(',')[1]);
    assert.match(svg, /<svg/);
    assert.match(svg, /fill-rule="evenodd"/);
    assert.match(svg, /M59 59H941V787H59Z/, 'Instant Photo frame keeps a transparent window for the selected image');
  }
  assert.equal(inlineAssets.toDataUri('https://example.com/external.svg'), null);
});

test('standalone download lazy-loads raster sticker embeds only when preparing export', () => {
  const viewer = fs.readFileSync(path.join(root, 'viewer', 'viewer.js'), 'utf8');
  assert.match(viewer, /async function ensureStickerInlineAssets\(/);
  assert.match(viewer, /sticker-inline-data\.js\?v=34/);
  assert.match(viewer, /await ensureStickerInlineAssets\(\)/);
  const data = context.window.WhisperPostInlineStickerAssets;
  assert.ok(data?.toDataUri('../assets/stickers/user/user-001.webp')?.startsWith('data:image/webp;base64,'));
});

test('Creator and Viewer use the same relative catalogs and cache versions', () => {
  const creator = fs.readFileSync(path.join(root, 'creator', 'index.html'), 'utf8');
  const viewer = fs.readFileSync(path.join(root, 'viewer', 'view.html'), 'utf8');
  for (const file of ['sticker-catalog.js', 'frame-catalog.js', 'shared-canvas.js', 'canvas-renderer.js']) {
    const c = creator.match(new RegExp(`\\.\\./${file.replaceAll('.', '\\.') }\\?v=(\\d+)`))?.[1];
    const v = viewer.match(new RegExp(`\\.\\./${file.replaceAll('.', '\\.') }\\?v=(\\d+)`))?.[1];
    assert.ok(c, `Creator loads relative ${file}`);
    assert.equal(v, c, `${file} versions match`);
  }
  assert.doesNotMatch(creator + viewer, /(?:src|href)="\/(?!\/)/);
});

test('previous v6 and current v7 links remain readable with artwork metadata', async () => {
  const old = { v: 6, r: 'Mia', f: 'Lee', ly: [{ id: 'old-photo', surface: 'paper', kind: 'image', src: 'data:image/png;base64,AAAA', x: .1, y: .1, width: .3, height: .3, rotation: 0, z: 2 }] };
  const oldLink = `j.${Buffer.from(JSON.stringify(old)).toString('base64url')}`;
  const legacy = await context.window.WhisperPost.decodeLetter(oldLink);
  assert.equal(legacy.recipient, 'Mia');
  assert.equal(legacy.layers[0].frameId, 'none');
  const newer = await context.window.WhisperPost.decodeLetter(await context.window.WhisperPost.encodeLetter({ recipient: 'Rae', layers: [{ id: 'framed', surface: 'paper', kind: 'image', src: 'data:image/png;base64,AAAA', frameId: 'oval', x: .1, y: .1, width: .3, height: .3, rotation: 0, z: 2 }] }));
  assert.equal(newer.layers[0].frameId, 'oval');
});

test('standalone download embeds the letter fonts without loading them on the viewer page', () => {
  const viewer = fs.readFileSync(path.join(root, 'viewer', 'viewer.js'), 'utf8');
  const html = fs.readFileSync(path.join(root, 'viewer', 'view.html'), 'utf8');
  const fontCss = context.window.WhisperPostInlineFonts?.css || '';
  for (const family of ['Allura', 'Cinzel', 'Dancing Script', 'Great Vibes', 'Parisienne', 'Playfair Display']) assert.match(fontCss, new RegExp(`font-family:"${family}"`));
  assert.match(fontCss, /data:font\/ttf;base64,/);
  assert.match(viewer, /font-inline-data\.js\?v=34/);
  assert.match(viewer, /\$\{embeddedFonts\}/);
  assert.doesNotMatch(html, /font-inline-data\.js/);
});

test('viewer ambient effects stay within the reading scene and below the action bar', () => {
  const html = fs.readFileSync(path.join(root, 'viewer', 'view.html'), 'utf8');
  const css = fs.readFileSync(path.join(root, 'viewer', 'viewer.css'), 'utf8');
  const readingStart = html.indexOf('id="reading"');
  const effectStart = html.indexOf('id="fx"');
  assert.ok(readingStart >= 0 && effectStart > readingStart, 'effects are owned by the reading screen');
  const effectRule = css.match(/#fx\s*\{([^}]+)\}/)?.[1] || '';
  const particleStart = css.lastIndexOf('.particle{');
  const particleRule = particleStart < 0 ? '' : css.slice(particleStart).match(/\.particle\s*\{([^}]+)\}/)?.[1] || '';
  const stageStart = css.lastIndexOf('.reading-stage{');
  const stageRule = stageStart < 0 ? '' : css.slice(stageStart).match(/\.reading-stage\s*\{([^}]+)\}/)?.[1] || '';
  assert.match(effectRule, /position:\s*absolute/);
  assert.match(effectRule, /overflow:\s*hidden/);
  assert.match(particleRule, /position:\s*absolute/);
  assert.doesNotMatch(particleRule, /z-index:\s*40/);
  assert.match(stageRule, /position:\s*relative/);
  assert.match(stageRule, /z-index:\s*2/);
});

test('sticker picker has a name search alongside its category filter', () => {
  const html = fs.readFileSync(path.join(root, 'creator', 'index.html'), 'utf8');
  const creator = fs.readFileSync(path.join(root, 'creator', 'creator.js'), 'utf8');
  assert.match(html, /id="canvasStickerSearch"/);
  assert.match(html, /id="stickerCategories"/);
  assert.match(creator, /function renderStickerTray\(category,\s*query\)/);
  assert.match(creator, /canvasStickerSearch/);
});

test('sticker library exposes curated views, source filters, category counts, and transparent previews', () => {
  const html = fs.readFileSync(path.join(root, 'creator', 'index.html'), 'utf8');
  const creator = fs.readFileSync(path.join(root, 'creator', 'creator.js'), 'utf8');
  const css = fs.readFileSync(path.join(root, 'creator', 'creator.css'), 'utf8');
  for (const id of ['stickerViewTabs', 'canvasStickerSource', 'stickerCategories', 'stickerCounts', 'canvasStickerSearch']) assert.match(html, new RegExp(`id="${id}"`));
  for (const view of ['featured', 'all', 'favorites', 'recent']) assert.match(html, new RegExp(`data-sticker-view="${view}"`));
  assert.match(html, /value="originals"/);
  assert.match(html, /value="uploads"/);
  assert.ok(html.indexOf('sticker-catalog.js') < html.indexOf('sticker-library.js'));
  assert.ok(html.indexOf('sticker-library.js') < html.indexOf('./creator.js'));
  assert.match(creator, /function renderStickerLibrary\(/);
  assert.match(creator, /data-favorite-id/);
  assert.match(css, /\.sticker-preview[^}]*repeating-linear-gradient|\.sticker-preview\s*\{[^}]*linear-gradient/);
});

test('successful sticker insertion publishes an event for the Recent view', () => {
  const editor = fs.readFileSync(path.join(root, 'canvas-editor.js'), 'utf8');
  const creator = fs.readFileSync(path.join(root, 'creator', 'creator.js'), 'utf8');
  assert.match(editor, /selected\s*=\s*layer\.id;\s*commit\(next\);\s*global\.dispatchEvent/);
  assert.match(editor, /whisperpost:sticker-added/);
  assert.match(creator, /addEventListener\("whisperpost:sticker-added"/);
  assert.match(creator, /recordRecent\(id\)/);
});



test('home page does not claim direct-file testing support', () => {
  const home = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  assert.doesNotMatch(home, /works even when opened directly from a file/i);
});

test('viewer prompts for a share link when opened without a letter payload', () => {
  const html = fs.readFileSync(path.join(root, 'viewer', 'view.html'), 'utf8');
  const viewer = fs.readFileSync(path.join(root, 'viewer', 'viewer.js'), 'utf8');
  assert.match(html, /id="linkPrompt"/);
  assert.match(html, /id="letterLink"/);
  assert.match(html, /id="openLink"/);
  assert.match(viewer, /show\('linkPrompt'\)/);
  assert.match(viewer, /loadLetterFromInput/);
  assert.match(viewer, /readSharePayload\(candidate\.search,candidate\.hash\)/);
});
