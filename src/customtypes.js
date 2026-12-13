/* ===== Event type: type any event, with suggestions as you type =====
   An event with no matching culture card is noted as a new category and still gets designs
   (general decor rules, neutral palette). Admins see these under Admin > Culture cards. */
S.customTypes=S.customTypes||{};
const CT_PALETTES=[['#C8A24A','#7A4A2A','#F3E6C4','#3E5C4B'],['#B5446E','#F2B8C6','#5B2A44','#FFF1F4'],['#2F6F8F','#9CC9DE','#173F57','#F1F8FB'],['#6B8E4E','#D9C27A','#3C5230','#F7F3E3'],['#7B5EA7','#D6C6EE','#40295F','#F6F1FC'],['#D9822B','#F4C98F','#7A3E12','#FFF4E6']];
const CT_FEAT=['diwali','eid','lny','holi','christmas','hanukkah','hinduwedding','muslim-birthday'];
const ctNorm=s=>String(s||'').toLowerCase().replace(/[’']/g,"'").replace(/\s+/g,' ').trim();
const cardCount=()=>Object.values(CULTURES).filter(c=>c.kind!=='custom').length;
function ctClean(s){return String(s||'').replace(/[<>&"`]/g,'').replace(/'/g,'’').replace(/\s+/g,' ').trim().slice(0,60)}
function ctHash(s){let h=0;for(const ch of s)h=(h*31+ch.charCodeAt(0))>>>0;return h}
function ctSlug(n){const s=n.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,40);return 'custom-'+(s||ctHash(n).toString(36))}
function ctBuild(id,name){
  return{id,name,tag:'New category',kind:'custom',generic:1,card:'v0.0',status:'draft',reviewer:'',
    palette:CT_PALETTES[ctHash(name)%CT_PALETTES.length],
    must:['Colours that suit your theme','Warm, flattering lighting','A welcoming entrance','Clear seating and guest flow','A centrepiece for the main tables'],
    avoid:['Anything that blocks exits or walkways','Open flames near fabric or drapes','Religious or cultural symbols you have not asked for'],
    place:['Keep walkways and exits clear.','Keep candles and open flames away from fabric.'],
    items:{'Floral arrangements':'Florists','String lights and glow':'Lighting','Backdrop and drapes':'Draping and stages','Entrance decor':'Decorators','Table centrepieces':'Decorators'},
    prompt:'Style the room for "'+name+'" in the colours and mood the customer describes. Keep decor general and respectful, and add no religious or cultural symbols unless the customer asks for them.'};
}
function ctRegister(id,name){const c=ctBuild(id,name);CARD_ORIG[id]=clone(c);CULTURES[id]=Object.assign(clone(c),S.cardEdits[id]||{})}
Object.keys(S.customTypes).forEach(id=>ctRegister(id,S.customTypes[id].name));

function ctFind(text){const t=ctNorm(text);return t?Object.values(CULTURES).find(c=>ctNorm(c.name)===t):null}
function ctResolve(text){
  const t=ctClean(text);if(!t)return null;
  const hit=ctFind(t);if(hit)return hit.id;
  const id=ctSlug(t);
  if(!CULTURES[id]){S.customTypes[id]={name:t,added:Date.now()};ctRegister(id,t)}
  return id;
}
function ctValue(){const d=S.draft;return d.typeText!=null?d.typeText:(cult(d.type)?cult(d.type).name:'')}
function ctHintHtml(){
  const t=ctClean(ctValue());
  if(!t)return 'Pick from the list or type your own event.';
  const hit=ctFind(t);
  if(hit)return hit.kind==='custom'?'&ldquo;'+esc(hit.name)+'&rdquo; is a new category. General decor rules apply.':'Using the '+esc(hit.name)+' card ('+hit.card+', '+cardStatus(hit)+').';
  const q=ctNorm(t);
  if(Object.values(CULTURES).some(c=>ctRank(c,q)>=0))return 'Pick a suggestion, or keep &ldquo;'+esc(t)+'&rdquo; to add it as a new category. It still gets designs, using general decor rules.';
  return 'No card for &ldquo;'+esc(t)+'&rdquo; yet. We note it as a new category and still design it, using general decor rules.';
}
function ctCardNote(id){const c=cult(id);return c.kind==='custom'?'No culture card for '+c.name+' yet, so general decor rules apply.':'The '+c.name+' culture card is applied automatically.'}

let CT_IDX=-1,CT_N=0;
function ctRank(c,q){
  const n=ctNorm(c.name);
  if(n.startsWith(q))return 0;if(n.split(/[^a-z0-9']+/).some(w=>w.startsWith(q)))return 1;if(n.includes(q))return 2;if(ctNorm(c.tag).includes(q))return 3;return -1;
}
function ctRender(v){
  const list=$('#ctlist'),inp=$('#ctin');if(!list||!inp)return;
  const q=ctNorm(v);
  const items=q?Object.values(CULTURES).map(c=>[ctRank(c,q),c]).filter(x=>x[0]>=0).sort((a,b)=>a[0]-b[0]||a[1].name.localeCompare(b[1].name)).slice(0,8).map(x=>x[1]):CT_FEAT.map(id=>CULTURES[id]).filter(Boolean);
  const kind=c=>c.kind==='custom'?'New category':c.kind==='occasion'?'Life event':'Festival';
  const rows=items.map((c,i)=>'<button type="button" role="option" class="ctopt'+(i===CT_IDX?' on':'')+'" id="ctopt'+i+'" data-act="ctpick" data-id="'+c.id+'"><span>'+esc(c.name)+'</span><small>'+kind(c)+'</small></button>');
  if(q&&!ctFind(v)){
    if(!items.length)rows.unshift('<div class="small muted ctnone">No card matches &ldquo;'+esc(ctClean(v))+'&rdquo;.</div>');
    rows.push('<button type="button" role="option" class="ctopt new'+(items.length===CT_IDX?' on':'')+'" id="ctopt'+items.length+'" data-act="ctcustom"><span>Use &ldquo;'+esc(ctClean(v))+'&rdquo; as a new event type</span><small>New category</small></button>');
  }
  CT_N=rows.filter(r=>r.indexOf('role="option"')>0).length;
  list.innerHTML=rows.join('');list.hidden=!rows.length;inp.setAttribute('aria-expanded',rows.length?'true':'false');
}
function ctClose(){const l=$('#ctlist'),i=$('#ctin');CT_IDX=-1;if(l){l.hidden=true;l.innerHTML=''}if(i)i.setAttribute('aria-expanded','false')}
function ctHint(){const h=$('#cthint');if(h)h.innerHTML=ctHintHtml()}
function ctInput(v){S.draft.typeText=v;save();CT_IDX=-1;ctRender(v);ctHint()}

ACT.ctpick=el=>{const c=CULTURES[el.dataset.id];if(!c)return;S.draft.type=c.id;S.draft.typeText=c.name;save();const i=$('#ctin');if(i)i.value=c.name;ctClose();ctHint()};
ACT.ctcustom=()=>{const i=$('#ctin'),t=ctClean(i?i.value:'');S.draft.typeText=t;save();if(i)i.value=t;ctClose();ctHint()};

document.addEventListener('focusin',e=>{if(e.target.dataset&&e.target.dataset.ctype!==undefined)ctRender(e.target.value)});
document.addEventListener('click',e=>{if(!e.target.closest('.ctbox'))ctClose()});
document.addEventListener('keydown',e=>{
  const t=e.target;if(!t.dataset||t.dataset.ctype===undefined)return;
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(!CT_N)ctRender(t.value);if(!CT_N)return;CT_IDX=e.key==='ArrowDown'?(CT_IDX+1)%CT_N:(CT_IDX<=0?CT_N-1:CT_IDX-1);ctRender(t.value);const o=$('#ctopt'+CT_IDX);if(o)o.scrollIntoView({block:'nearest'});}
  else if(e.key==='Enter'){e.preventDefault();const o=CT_IDX>=0?$('#ctopt'+CT_IDX):null;if(o){o.click();return}const hit=ctFind(t.value);if(hit)ACT.ctpick({dataset:{id:hit.id}});else if(ctClean(t.value))ACT.ctcustom()}
  else if(e.key==='Escape')ctClose();
});

const _resetCT=ACT.reset;
ACT.reset=()=>{
  _resetCT();
  Object.keys(CULTURES).filter(k=>CULTURES[k].kind==='custom').forEach(k=>{delete CULTURES[k];delete CARD_ORIG[k]});
  S.customTypes={};save();
};
