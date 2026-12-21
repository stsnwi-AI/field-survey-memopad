(() => {
 'use strict';
 const button = $('directPrint');
 const panel = document.createElement('dialog');
 panel.style.cssText='max-width:min(86vw,380px);padding:20px;border:0;border-radius:14px;color:#17354a';
 panel.innerHTML='<strong>印刷</strong><p role="status"></p><a target="_blank" rel="noopener" style="color:#006555;text-decoration:underline">印刷用PDFを別タブで開く</a><button type="button" style="margin-left:16px">閉じる</button>';
 document.body.append(panel);
 const link = panel.querySelector('a'), message = panel.querySelector('p');
 const close = panel.querySelector('button');
 close.onclick = () => panel.close();
 let url, frame, preparing=false;
 panel.oncancel = event => { if(preparing) event.preventDefault(); };
 function release(){
   frame?.remove();
   frame=null;
   if(url) URL.revokeObjectURL(url);
   url=null;
   link.removeAttribute('href');
 }
 button.onclick = async () => {
   if(!doc || pageBusy || rendering || preparing){
     say(doc?'処理が終わってから印刷してください':'PDFを開いてください');
     return;
   }
   release();
   link.hidden=true;
   message.textContent='印刷の準備中…';
   panel.showModal();
   preparing=pageBusy=button.disabled=close.disabled=true;
   try {
     await document.fonts.ready;
     const data=await buildEditedPDF(pageEntries,false,label=>{
       message.textContent=label.replace('図面を作成中','印刷の準備中');
       return new Promise(resolve=>setTimeout(resolve,16));
     });
     url=URL.createObjectURL(new Blob([data],{type:'application/pdf'}));
     link.href=url;
     link.hidden=false;
     message.textContent=isIOSPDFSave?'PDFを開き、共有から「プリント」を選んでください。':'印刷画面が開かない場合は、下のPDFを開いて印刷してください。';
     if(isIOSPDFSave || navigator.pdfViewerEnabled===false) return;
     const target=document.createElement('iframe');
     frame=target;
     target.title='印刷専用PDF';
     target.style.cssText='position:fixed;left:-10000px;top:0;width:800px;height:600px;border:0';
     target.onload=()=>{
       if(frame!==target || !panel.open) return;
       try {
         try { target.contentWindow.addEventListener('afterprint',()=>{
           if(frame===target) panel.close();
         },{once:true}); } catch { /* PDF viewer may isolate print events. */ }
         target.contentWindow.print();
       } catch { message.textContent='印刷用PDFを開いて印刷してください。'; }
     };
     target.src=url;
     document.body.append(target);
   } catch(error){
     message.textContent='印刷用PDFを作成できませんでした。'+error.message;
   } finally {
     preparing=pageBusy=button.disabled=close.disabled=false;
   }
 };
})();
