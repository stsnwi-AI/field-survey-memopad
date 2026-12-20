/* Rebuild each sheet from visible pixels. Never copy the source page tree. */
async function submissionPDF(entries,progress){
 const out=await PDFLib.PDFDocument.create();
 for(const [i,e] of entries.entries()){
  if(progress)await progress('提出用を作成中　'+(i+1)+' / '+entries.length);
  const p=await sources[e.source].doc.getPage(e.index);
  const raw=p.getViewport({scale:1}),v=p.getViewport({scale:1,rotation:p.rotate+e.rotation});
  const w=v.width,h=v.height;
  if(!(w>0&&h>0&&Number.isFinite(w*h)))throw Error('図面の寸法が不正です。');
  const ratio=Math.min(3,Math.sqrt(12000000/(w*h)),7000/w,7000/h);
  const c=document.createElement('canvas');
  try{
   c.width=Math.max(1,Math.floor(w*ratio));c.height=Math.max(1,Math.floor(h*ratio));
   const g=c.getContext('2d',{alpha:false});
   if(!g)throw Error('画像作成用のメモリが不足しています。');
   const transform=[c.width/w,0,0,c.height/h,0,0];
   await p.render({canvasContext:g,viewport:v,transform,background:'white'}).promise;
   g.setTransform(...transform);applyPageTurn(g,{...e,w:raw.width,h:raw.height});
   for(const o of items[e.id]||[]){
    if(o.type==='image'){
     const im=imageFor(o.src);
     if(!im.complete)await im.decode();
     if(!im.naturalWidth)throw Error('貼り付け画像を読み込めません。');
    }
    paint(g,o);
   }
   const blob=await new Promise(resolve=>c.toBlob(resolve,'image/png'));
   if(!blob)throw Error('画像を作成できません。');
   const img=await out.embedPng(await blob.arrayBuffer());
   out.addPage([w,h]).drawImage(img,{x:0,y:0,width:w,height:h});
  }finally{c.width=c.height=1}
 }
 const data=await out.save({useObjectStreams:false});
 const check=pdfjsLib.getDocument({data:data.slice(),isEvalSupported:false});
 try{
  const pdf=await check.promise;
  if(pdf.numPages!==entries.length||Object.keys(await pdf.getAttachments()||{}).length)throw Error('提出用PDFのページ数または添付の確認に失敗しました。');
 }finally{await check.destroy()}
 return data;
}
(()=>{
 const box=document.createElement('dialog');
 box.className='safeDialog';box.setAttribute('aria-label','保存形式');
 box.innerHTML=`<h2>保存形式を選択</h2>
 <button id="keepEditing"><b>編集用 PDF</b><small>続きから編集。元図面・写真・メモ・しおりを含みます。社内用です。</small></button>
 <button id="submitDrawing"><b>提出用 PDF　｜　印刷・配布</b><small>全ページを画像化。再編集情報や添付は含みません。図面上の写真・文字・番号は残ります。細線を印刷前にご確認ください。文字検索はできません。</small></button>
 <button id="backupDrawing"><b>復旧用ファイル　.fsbackup</b><small>写真を含む全編集データを別に保管します。暗号化されません。</small></button>
 <label><input type="checkbox" id="localCopy"> 編集用PDFの作成時に、この端末にも自動で控えを残す</label>
 <small>このタブのみ。保存操作ごとに追加し、取り消した場合も控えが残ります。共有端末ではオフにしてください。ブラウザのデータ消去で失われます。</small>
 <p id="copyResult" role="status"></p><div><button id="restoreCopies">復旧を開く</button><button id="cancelSaveMode">閉じる</button></div>`;
 document.body.append(box);
 $('save').title='保存形式を選択（編集用・提出用・復旧用）';
 $('save').setAttribute('aria-label',$('save').title);
 $('save').onclick=()=>{
  if(doc&&!pageBusy&&!rendering&&!window.__surveyPdfLoading)box.showModal();
 };
 $('cancelSaveMode').onclick=()=>box.close();
 $('restoreCopies').onclick=()=>{
  box.close();
  if(parent!==window&&parent.openFieldRecovery)parent.openFieldRecovery();
  else window.open('workspace.html?recovery=1','_blank','noopener');
 };
 $('keepEditing').onclick=()=>{box.close();void saveDocument(false)};
 $('submitDrawing').onclick=()=>{box.close();void saveDocument(false,true)};
 $('backupDrawing').onclick=async()=>{
  box.close();if(pageBusy||!doc||rendering)return;
  pageBusy=true;
  try{
   await window.surveyPreparePDFSave?.();
   const blob=await fieldRecovery.pack(makeProject());
   const a=document.createElement('a'),u=URL.createObjectURL(blob);
   a.href=u;a.download=safeStem()+'_復旧用_'+saveStamp()+'.fsbackup';
   a.click();setTimeout(()=>URL.revokeObjectURL(u),60000);
   say('復旧用ファイルの保存先を確認してください。PDF一覧の「復旧」から開けます。');
  }catch(e){alert('復旧用ファイルを作成できませんでした。'+e.message)}
  finally{pageBusy=false}
 };
})();
function safeStem(){
 return $('filename').textContent.replace(/\.pdf$/i,'').replace(/_(編集用|提出用|編集済み|復旧用)(_[0-9-]+)?$/,'').slice(0,100)||'図面';
}
function saveStamp(){return new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().replace(/\D/g,'').slice(0,17)}
async function localRecovery(project){
 if(!$('localCopy').checked)return;
 try{
  const blob=await fieldRecovery.pack(project);
  await fieldRecovery.add(safeStem(),blob);
  $('copyResult').textContent='端末控えを作成しました　'+new Date().toLocaleTimeString('ja-JP');
 }catch(e){
  $('copyResult').textContent='端末控えの作成に失敗しました。';
  if(!confirm('端末控えを保存できません。空き容量やブラウザ設定を確認してください。編集用PDFだけを保存しますか？'))throw Error('保存を中止しました。');
 }
}
