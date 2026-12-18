(() => {
'use strict';
const label=$('page'), opener=document.createElement('button'), box=document.createElement('dialog');
opener.id='markOpen';opener.type='button';opener.title='しおり・閲覧履歴';
opener.setAttribute('aria-label',opener.title);
opener.innerHTML='<svg viewBox="0 0 20 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 2H17V21L10 16L3 21Z"/></svg>';
$('next').after(opener);
label.tabIndex=0;label.setAttribute('role','button');label.title='ページ番号を指定して移動';
box.id='marks';box.setAttribute('aria-labelledby','markTitle');
box.innerHTML=`
<div class="row"><h2 id="markTitle">しおり</h2><button id="markBack">↶ 戻る</button><button id="markClose">閉じる</button></div>
<form id="markJump"><input aria-label="移動先ページ" id="markNumber" inputmode="numeric" required><span id="markCount"></span><button class="primary">移動</button></form>
<form id="markEdit">
<input id="markName" aria-label="しおり名" placeholder="例　1階 電灯設備" maxlength="100" required>
<input id="markFolder" aria-label="分類" placeholder="分類（任意）" maxlength="40" list="markGroups"><datalist id="markGroups"></datalist>
<button id="markSet" class="primary"></button><button id="markDelete" type="button">削除</button></form>
<small>次回も使うには、登録後に再編集用PDFを保存してください。</small>
<div class="row"><button data-mode="mine">しおり</button><button data-mode="outline">元PDFの目次</button><button data-mode="recent">履歴</button></div>
<div class="row"><input id="markSearch" type="search" aria-label="しおり検索" placeholder="名称・分類・ページ検索"><select id="markFilter" aria-label="分類で絞り込み"></select></div>
<div role="status" id="markInfo"></div><div id="markRows"></div>`;
document.body.append(box);
const rows=$('markRows'),info=$('markInfo'),search=$('markSearch'),filter=$('markFilter'),num=$('markNumber');
let session, trail=[], current, mode='mine', generation=0, origin, busy=false;
const cache=new WeakMap();
function mark(e){
 const m=e?.fieldBookmark;
 return typeof m?.name==='string'&&m.name.trim()?{name:m.name.slice(0,100),folder:typeof m.folder==='string'?m.folder.slice(0,40):''}:null;
}
function track(){
 if(session!==sources){session=sources;trail=[];current=undefined}
 const entry=pageEntries[page-1];
 if(!entry)return;
 if(current!==undefined&&current!==entry.id){trail.push(current);if(trail.length>100)trail.shift()}
 current=entry.id;opener.classList.toggle('active',!!mark(entry));
}
new MutationObserver(track).observe(label,{childList:true,subtree:true,characterData:true});
const locked=()=>!doc||pageBusy||rendering||window.__surveyPdfLoading||start||working||busy;
const valid=()=>!locked()&&sources===session&&origin===pageEntries[page-1]?.id;
function past(){
 const byId=new Map(pageEntries.map((e,i)=>[e.id,i+1]));
 return [...new Set([...trail].reverse())].filter(id=>id!==current&&byId.has(id)).map(id=>byId.get(id));
}
async function jump(n,back=false){
 if(!valid()){info.textContent='処理中です。閉じてから再度お試しください。';return}
 if(!Number.isInteger(n)||n<1||n>pageEntries.length){info.textContent='1～'+pageEntries.length+' のページ番号を入力してください。';return}
 const oldTrail=trail.slice(),id=pageEntries[n-1].id;
 busy=true;
 try{
  if(window.jumpSurveyPage){
   if(!await window.jumpSurveyPage(n))throw Error();
  }else if(n!==page){
   page=n;selected=-1;selectIndices([]);await render();
   $('paper').scrollIntoView({block:'start',behavior:'instant'});
  }
  track();
  if(back)trail=oldTrail.slice(0,oldTrail.lastIndexOf(id));
  box.close();
 }catch{info.textContent='ページへ移動できませんでした。再度お試しください。'}
 finally{busy=false}
}
async function readOutline(pdf,token){
 if(cache.has(pdf))return cache.get(pdf);
 const stack=[...(await pdf.getOutline()||[])].reverse(),out=[];
 while(stack.length){
  if(token!==generation||!box.open)return [];
  const item=stack.pop();
  if(item.items?.length)for(let i=item.items.length-1;i>=0;i--)stack.push(item.items[i]);
  if(!item.dest||item.url||item.unsafeUrl)continue;
  try{
   const dest=typeof item.dest==='string'?await pdf.getDestination(item.dest):item.dest;
   if(!Array.isArray(dest)||dest[0]==null)continue;
   const index=Number.isInteger(dest[0])?dest[0]:await pdf.getPageIndex(dest[0]);
   if(index>=0&&index<pdf.numPages)out.push({index:index+1,name:String(item.title||'無題').slice(0,200)});
  }catch{/* Ignore an invalid destination, keep the remaining entries. */}
 }
 cache.set(pdf,out);return out;
}
const norm=s=>s.normalize('NFKC').toLowerCase();
async function listRows(){
 const token=++generation;
 rows.replaceChildren();filter.hidden=mode!=='mine';
 for(const b of box.querySelectorAll('[data-mode]'))b.setAttribute('aria-pressed',String(b.dataset.mode===mode));
 const data=[];let failed=false;
 if(mode==='outline'){
  info.textContent='目次を確認中…';
  const lookup=new Map();
  pageEntries.forEach((e,i)=>{const k=e.source+'/'+e.index;if(!lookup.has(k))lookup.set(k,i+1)});
  for(const [i,s] of session.entries()){
   try{
    const outline=await readOutline(s.doc,token);
    if(token!==generation||!box.open)return;
    for(const o of outline){
     const n=lookup.get(i+'/'+o.index);
     if(n)data.push({...o,n,folder:session.length>1?'PDF '+(i+1):''});
    }
   }catch{failed=true}
  }
 }else{
  const order=mode==='recent'?past():pageEntries.map((_,i)=>i+1);
  for(const n of order){
   const m=mark(pageEntries[n-1]);
   if(mode==='mine'&&(!m||(filter.value&&m.folder!==filter.value)))continue;
   data.push({n,...(m||{name:'ページ '+n,folder:''})});
  }
 }
 if(token!==generation)return;
 const q=norm(search.value.trim());
 const result=data.filter(o=>norm(o.folder+' '+o.name+' '+o.n).includes(q));
 info.textContent=(result.length?result.length+'件':q?'該当なし':mode==='mine'?'上の欄から現在のページを登録できます。':mode==='recent'?'閲覧履歴はありません。':'移動できる目次はありません。')+(failed?' 一部の目次を取得できませんでした。':'');
 function batch(offset){
  for(const {n,name,folder} of result.slice(offset,offset+60)){
   const b=document.createElement('button'),no=document.createElement('b');
   no.textContent='P.'+n;b.append(no,document.createTextNode(folder?folder+' ／ '+name:name));
   b.setAttribute('aria-current',String(n===page));b.onclick=()=>jump(n);rows.append(b);
  }
  if(offset+60<result.length){
   const more=document.createElement('button');more.textContent='さらに表示';more.onclick=()=>{more.remove();batch(offset+60)};rows.append(more);
  }
 }
 batch(0);rows.scrollTop=0;
}
function refresh(){
 track();origin=current;
 const m=mark(pageEntries[page-1]);
 $('markTitle').textContent='しおり　P.'+page;
 $('markName').value=m?.name||'';$('markFolder').value=m?.folder||'';
 $('markSet').textContent=m?'しおりを更新':'このページに登録';
 $('markDelete').hidden=!m;$('markBack').disabled=!past().length;
 num.value=page;$('markCount').textContent='/ '+pageEntries.length;
 filter.replaceChildren(new Option('すべての分類',''));$('markGroups').replaceChildren();
 for(const f of new Set(pageEntries.map(e=>mark(e)?.folder).filter(Boolean))){
  filter.add(new Option(f,f));$('markGroups').append(new Option(f,f));
 }
 search.value='';mode='mine';listRows();
}
function openPanel(direct){
 if(locked()){say(doc?'処理が終わってからお試しください。':'先にPDFを開いてください。');return}
 refresh();box.showModal();
 if(direct){num.focus();num.select()}else $('markClose').focus();
}
function update(remove){
 if(!valid()){info.textContent='閉じてから再度お試しください。';return}
 const name=$('markName').value.trim(),folder=$('markFolder').value.trim();
 if(!remove&&!name){info.textContent='しおり名を入力してください。';return}
 const entry=pageEntries[page-1];
 if(remove&&!confirm('このページのしおりを削除しますか？'))return;
 snapshot();
 if(remove)delete entry.fieldBookmark;else entry.fieldBookmark={name,folder};
 refresh();info.textContent=remove?'しおりを削除しました。':'登録しました。PDFを保存すると次回も使えます。';
}
opener.onclick=()=>openPanel(false);label.onclick=()=>openPanel(true);
label.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();openPanel(true)}};
box.onclose=()=>{generation++};box.onkeydown=e=>e.stopPropagation();
$('markClose').onclick=()=>box.close();
$('markBack').onclick=()=>jump(past()[0],true);
$('markJump').onsubmit=e=>{e.preventDefault();const v=norm(num.value.trim());jump(/^\d+$/.test(v)?Number(v):0)};
$('markEdit').onsubmit=e=>{e.preventDefault();update(false)};
$('markDelete').onclick=()=>update(true);
for(const b of box.querySelectorAll('[data-mode]'))b.onclick=()=>{mode=b.dataset.mode;search.value='';listRows()};
search.oninput=listRows;filter.onchange=listRows;
})();
