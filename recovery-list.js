(()=>{
 const box=document.createElement('dialog');
 box.className='safeDialog';box.setAttribute('aria-label','バックアップから復旧');
 box.innerHTML=`<h2>別タブに復旧</h2><small>信頼できる復旧ファイルを選んでください。復旧後は編集用PDFを別名で保存してください。</small>
 <button id="chooseRecovery">復旧用ファイルを開く</button><input hidden type="file" id="recoveryFile" accept=".fsbackup">
 <b>この端末の控え</b><p id="recoveryState" role="status"></p><section id="storedCopies"></section>
 <button id="recoveryClose">閉じる</button>`;
 document.body.append(box);
 const el=id=>document.getElementById(id),status=el('recoveryState'),rows=el('storedCopies');
 let busy=false,revision=0;
 async function openCopy(file){
  if(busy)return;busy=true;status.textContent='破損を確認中…';
  try{
   const project=await fieldRecovery.unpack(file);
   await window.queueRecovery({project,dirty:true});
   box.close();
  }catch(e){status.textContent='復旧できませんでした。'+e.message}
  finally{busy=false}
 }
 el('chooseRecovery').onclick=()=>el('recoveryFile').click();
 el('recoveryFile').onchange=e=>{const file=e.target.files[0];e.target.value='';if(file)void openCopy(file)};
 el('recoveryClose').onclick=()=>{if(!busy)box.close()};
 box.oncancel=e=>{if(busy)e.preventDefault()};
 window.openFieldRecovery=async()=>{
  if(!box.open)box.showModal();
  const seq=++revision;rows.replaceChildren();status.textContent='確認中…';
  try{
   const ids=await fieldRecovery.keys();
   if(!busy)status.textContent=ids.length?ids.length+' 件（新しい順）':'端末控えはありません。';
   for(const id of ids.reverse()){
    if(!box.open||seq!==revision)return;
    const record=await fieldRecovery.get(id);
    if(!record||seq!==revision)continue;
    const row=document.createElement('div'),open=document.createElement('button'),remove=document.createElement('button');
    open.textContent=record.name+'　'+new Date(record.at).toLocaleString('ja-JP');
    open.onclick=async()=>{try{await openCopy((await fieldRecovery.get(id)).blob)}catch{status.textContent='控えを取得できません。'}};
    remove.textContent='削除';remove.onclick=async()=>{
     if(busy||!confirm(open.textContent+' の端末控えだけを削除します。元に戻せません。よろしいですか？'))return;
     try{await fieldRecovery.remove(id);await window.openFieldRecovery()}catch{status.textContent='削除できませんでした。'}
    };
    row.append(open,remove);rows.append(row);
   }
  }catch{if(!busy)status.textContent='端末控えを取得できません。復旧用ファイルを選べます。'}
 };
 el('showRecovery').onclick=window.openFieldRecovery;
 if(new URLSearchParams(location.search).get('recovery')==='1')void window.openFieldRecovery();
})();
