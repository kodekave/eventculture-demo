/* ===== Admin: culture card library (view and edit) =====
   Edits live in the browser only (S.cardEdits), like the rest of the demo state. */
S.cardEdits=S.cardEdits||{};
const CARD_ORIG=clone(CULTURES);
function cardsApply(){
  Object.keys(CULTURES).forEach(id=>{CULTURES[id]=Object.assign(clone(CARD_ORIG[id]),S.cardEdits[id]||{})});
}
cardsApply();
const _resetDemo=ACT.reset;
ACT.reset=()=>{_resetDemo();S.cardEdits={};cardsApply();save()};

function cultureOptions(sel){
  const o=c=>'<option value="'+c.id+'" '+(sel===c.id?'selected':'')+'>'+c.name+'</option>',all=Object.values(CULTURES);
  return '<optgroup label="Festivals and observances">'+all.filter(c=>c.kind==='festival').map(o).join('')+'</optgroup><optgroup label="Life events and family gatherings">'+all.filter(c=>c.kind==='occasion').map(o).join('')+'</optgroup>';
}

const cardStatus=c=>c.status==='reviewed'?'reviewed':'draft';
function cardListHtml(){
  const q=(S.cardQ||'').trim().toLowerCase(),sel=S.cardSel||'diwali';
  const l=Object.values(CULTURES).filter(c=>!q||(c.name+' '+(c.tag||'')).toLowerCase().includes(q));
  if(!l.length)return '<div class="small muted" style="padding:8px">No card matches that search.</div>';
  return l.map(c=>'<button class="ci'+(c.id===sel?' on':'')+'" data-act="cardpick" data-id="'+c.id+'"><span class="cn">'+esc(c.name)+'</span><span class="cb"><span class="badge '+(cardStatus(c)==='reviewed'?'ok':'draft')+'">'+(cardStatus(c)==='reviewed'?'Reviewed':'Draft')+'</span>'+(c.kind==='custom'?'<span class="badge warn">New</span>':'')+(S.cardEdits[c.id]?'<span class="badge">Edited</span>':'')+'</span></button>').join('');
}
function cardEditorHtml(c){
  const lines=a=>esc((a||[]).join('\n')),items=Object.keys(c.items||{}).map(k=>k+': '+c.items[k]).join('\n');
  const sw=(c.palette||[]).map(h=>'<span class="psw" style="background:'+esc(h)+'" title="'+esc(h)+'"></span>').join('');
  return '<div class="card" id="cardeditor"><div style="display:flex;justify-content:space-between;align-items:start;gap:10px;flex-wrap:wrap"><div><div class="mono">'+(c.kind==='custom'?'New category asked for by customers ('+S.events.filter(e=>e.type===c.id).length+' event'+(S.events.filter(e=>e.type===c.id).length===1?'':'s')+')':c.kind==='occasion'?'Life event or family gathering':'Festival or observance')+'</div><h3 style="margin:.15em 0 0">'+esc(c.name)+'</h3></div><div class="pal">'+sw+'</div></div>'+
  '<div class="row" style="margin-top:14px"><div class="fld"><label for="cc-tag">Tagline</label><input id="cc-tag" value="'+esc(c.tag)+'"></div><div class="fld"><label for="cc-ver">Card version</label><input id="cc-ver" value="'+esc(c.card)+'"></div></div>'+
  '<div class="row"><div class="fld"><label for="cc-st">Status</label><select id="cc-st"><option value="draft" '+(cardStatus(c)==='draft'?'selected':'')+'>Draft card</option><option value="reviewed" '+(cardStatus(c)==='reviewed'?'selected':'')+'>Reviewed by an expert</option></select></div><div class="fld"><label for="cc-rev">Expert reviewer (needed when reviewed)</label><input id="cc-rev" value="'+esc(c.reviewer||'')+'" placeholder="Name and role"></div></div>'+
  '<div class="fld"><label for="cc-pal">Palette (four hex colours, comma separated)</label><input id="cc-pal" value="'+esc((c.palette||[]).join(', '))+'"></div>'+
  '<div class="fld"><label for="cc-must">Must include (one per line)</label><textarea id="cc-must" rows="5">'+lines(c.must)+'</textarea></div>'+
  '<div class="fld"><label for="cc-avoid">Must avoid (one per line)</label><textarea id="cc-avoid" rows="4">'+lines(c.avoid)+'</textarea></div>'+
  '<div class="fld"><label for="cc-place">Placement rules (one per line)</label><textarea id="cc-place" rows="4">'+lines(c.place)+'</textarea></div>'+
  '<div class="fld"><label for="cc-items">Decor items to vendor categories (one per line, as item: category)</label><textarea id="cc-items" rows="5">'+esc(items)+'</textarea><div class="small muted">Categories: '+CATS.join(', ')+'</div></div>'+
  '<div class="fld"><label for="cc-prompt">Guidance sent to the image model</label><textarea id="cc-prompt" rows="4">'+esc(c.prompt||'')+'</textarea></div>'+
  '<div class="err" id="cc-err"></div><div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn p" data-act="cardsave" data-id="'+c.id+'">Save card</button><button class="btn" data-act="cardreset" data-id="'+c.id+'">Reset this card</button></div>'+
  '<p class="small muted" style="margin:12px 0 0">Saved changes apply to new designs and the vendor checks. In this demo they are kept in this browser only.</p></div>';
}
function cardsAdmin(){
  const all=Object.values(CULTURES),own=all.filter(c=>c.kind!=='custom'),nc=all.length-own.length,n=own.length,rev=own.filter(c=>cardStatus(c)==='reviewed').length,sel=CULTURES[S.cardSel]?S.cardSel:'diwali';
  S.cardSel=sel;
  return '<h3>Culture cards</h3><p class="muted small" style="max-width:640px">'+n+' cards, '+rev+' reviewed by an expert and '+(n-rev)+' still draft.'+(nc?' '+nc+' new categor'+(nc===1?'y':'ies')+' typed in by customers (marked New).':'')+' Open a card to read its rules, then edit and save it. The image check and the vendor matching read from these cards.</p>'+
  '<div class="cardsadm"><div class="card" style="padding:12px"><input type="search" data-csearch placeholder="Search '+n+' cards" aria-label="Search culture cards" value="'+esc(S.cardQ||'')+'" style="width:100%;margin-bottom:10px"><div class="clist" id="cardlist">'+cardListHtml()+'</div></div>'+cardEditorHtml(CULTURES[sel])+'</div>';
}

ACT.cardpick=el=>{S.cardSel=el.dataset.id;save();render()};
ACT.cardreset=el=>{const id=el.dataset.id;delete S.cardEdits[id];cardsApply();save();toast('Card reset to its original text');render()};
ACT.cardsave=el=>{
  const id=el.dataset.id,v=k=>$('#cc-'+k).value,err=m=>{$('#cc-err').textContent=m;return false};
  const list=k=>v(k).split('\n').map(x=>x.trim()).filter(Boolean);
  const pal=v('pal').split(',').map(x=>x.trim().toUpperCase()).filter(Boolean);
  if(pal.length!==4||!pal.every(h=>/^#[0-9A-F]{6}$/.test(h)))return err('Enter exactly four colours as six-digit hex codes, for example #F2A71B.');
  const must=list('must');if(!must.length)return err('Add at least one must-include item.');
  if(!list('avoid').length)return err('Add at least one must-avoid item.');
  if(v('st')==='reviewed'&&!v('rev').trim())return err('Add the expert reviewer before marking the card as reviewed.');
  const items={};
  for(const ln of list('items')){
    const i=ln.lastIndexOf(':');const k=ln.slice(0,i).trim(),c=ln.slice(i+1).trim();
    if(i<1||!CATS.includes(c))return err('Each line in the vendor-category box must read "item: category", using one of the listed categories.');
    items[k]=c;
  }
  S.cardEdits[id]={tag:v('tag').trim(),card:v('ver').trim()||'v0.1',status:v('st'),reviewer:v('rev').trim(),palette:pal,must,avoid:list('avoid'),place:list('place'),items,prompt:v('prompt').trim()};
  Object.keys(GCACHE).forEach(k=>delete GCACHE[k]);
  cardsApply();save();toast('Card saved');render();
};
