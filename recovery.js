/* Local-only recovery files. The checksum detects damage, not authorship. */
window.fieldRecovery=(()=>{
 const max=180000000, magic='FieldSurvey-1\n', enc=new TextEncoder();
 async function digest(bytes){
  if(!globalThis.crypto?.subtle)throw Error('整合性の確認にはHTTPS接続が必要です。');
  return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),v=>v.toString(16).padStart(2,'0')).join('');
 }
 async function pack(project){
  const body=enc.encode(JSON.stringify(project));
  if(body.length>max)throw Error('復旧データが上限の180MBを超えました。');
  return new Blob([magic,await digest(body),'\n',body],{type:'application/octet-stream'});
 }
 async function unpack(file){
  const n=magic.length+65;
  if(file.size<=n||file.size>max+n)throw Error('復旧ファイルのサイズが不正です。');
  const head=await file.slice(0,n).text(),body=await file.slice(n).arrayBuffer();
  if(head!==magic+await digest(body)+'\n')throw Error('復旧ファイルが破損しているか、形式が異なります。別の控えを選んでください。');
  const p=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(body));
  if(p?.format!=='kantan-pdf-project'||p.schemaVersion!==2||!Array.isArray(p.sourcePDFs)||!Array.isArray(p.pageEntries)||typeof p.originalPdfName!=='string')throw Error('復旧データの形式が異なります。');
  return p;
 }
 function store(mode,action){
  return new Promise((resolve,reject)=>{
   const req=indexedDB.open('field-survey-recovery-v1',1);
   req.onupgradeneeded=()=>req.result.createObjectStore('copies',{autoIncrement:true});
   req.onerror=()=>reject(req.error);
   req.onblocked=()=>reject(Error('別のタブが保存領域を使用中です。'));
   req.onsuccess=()=>{
    const db=req.result;
    try{
     const tx=db.transaction('copies',mode),request=action(tx.objectStore('copies'));
     tx.oncomplete=()=>resolve(request.result);
     tx.onabort=()=>reject(tx.error||Error('端末保存に失敗しました。'));
    }catch(e){reject(e)}finally{db.close()}
   };
  });
 }
 const add=(name,blob)=>store('readwrite',s=>s.add({name,blob,at:Date.now()}));
 const keys=()=>store('readonly',s=>s.getAllKeys());
 const get=id=>store('readonly',s=>s.get(id));
 const remove=id=>store('readwrite',s=>s.delete(id));
 return {pack,unpack,add,keys,get,remove};
})();
