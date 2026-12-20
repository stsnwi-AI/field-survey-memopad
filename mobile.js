/* Mobile layer for the verified 3.4.10 editor; source PDFs and project schema are unchanged. */
const mobileWorkspace=document.querySelector('.workspace');
const mobileMedia=window.matchMedia('(max-width:1024px), (pointer:coarse)');
window.multiSelectTouch=false;
let touchMode='browse',preparedMobileFile=null,deferredInstall=null,pendingTouchDelete=null;
window.mobileFitMode=mobileMedia.matches;
window.setPDFZoom=value=>{const z=Math.round(Math.max(.15,Math.min(5,value))*1000)/1000;let option=[...$('zoom').options].find(o=>Number(o.value)===z);if(!option){option=document.createElement('option');option.value=String(z);option.textContent=Math.round(z*100)+'%';option.dataset.touchZoom='true';for(const old of [...$('zoom').options])if(old.dataset.touchZoom)$('zoom').removeChild(old);$('zoom').append(option)}$('zoom').value=option.value;return z};
function setTouchMode(mode,announce=true){touchMode=mode;const expanded=mode==='edit';document.body.classList.toggle('mobile-tools-open',expanded);$('editTouch').setAttribute('aria-expanded',String(expanded));if(mode==='browse'&&doc){window.multiSelectTouch=false;selectIndices([]);draw()}document.body.dataset.touchMode=mode;for(const [id,active]of [['browseTouch',mode==='browse'],['editTouch',mode==='edit']]){$(id).classList.toggle('active',active);$(id).setAttribute('aria-pressed',String(active))}window.updateTouchSelection?.();if(announce)say(mode==='browse'?'1本指で表示を移動、2本指で拡大縮小できます。':'ツールを選び、PDF上をタッチして書き込んでください。2本指は拡大縮小です。')}
$('browseTouch').onclick=()=>setTouchMode('browse');$('editTouch').onclick=()=>{if(touchMode==='edit'){setTouchMode('browse');return}selected=-1;working=start=dragHandle=null;setTool('select');setTouchMode('edit')};
$('fitPage').onclick=async()=>{if(rendering||pageBusy)return;window.mobileFitMode=true;await render()};
$('zoom').addEventListener('change',()=>{window.mobileFitMode=false});
const desktopSetTool=setTool;setTool=function(t,announce=true){desktopSetTool(t,announce);if(mobileMedia.matches)setTouchMode('edit',false)};
// A canvas touch is handled by pointer events. Do not let its compatibility
// click activate a control that moved under the finger when the editor opened.
let canvasTouchClick=false;
document.addEventListener('pointerdown',e=>{canvasTouchClick=e.pointerType==='touch'&&e.target===canvas},true);
document.addEventListener('click',e=>{if(canvasTouchClick&&e.detail>0){canvasTouchClick=false;e.preventDefault();e.stopImmediatePropagation()}},true);
// Larger touch targets and explicit object actions replace right-click on mobile.
window.updateTouchSelection=()=>{if(start)return;const o=doc?list()[selected]:null;const active=Boolean(o);
const canPaste=Boolean(doc&&!pageBusy&&!rendering&&readObjectClipboard());
// An empty destination page must still display Paste and its parent panel.
$('touchObjectActions').hidden=!mobileMedia.matches||(!active&&!canPaste);
$('editor').hidden=!active&&!canPaste;
for(const id of ['touchMultiSelect','touchEditText','touchCut','touchCopy','touchDuplicate'])$(id).hidden=!active;
$('touchPaste').hidden=!canPaste&&!active;$('delete').hidden=!active||!mobileMedia.matches;$('editTextRow').hidden=o?.type!=='text'||selectionIndices().length!==1;$('editLineRow').hidden=!selectedObjects().some(o=>['pen','rect','ellipse','arrow'].includes(o.type));$('touchSelectionLabel').textContent=active?(o.type==='image'?'画像を選択中':o.type==='text'?'文字を選択中':'書き込みを選択中'):'書き込みを選ぶと修正できます';for(const id of ['touchCopy','touchDuplicate'])$(id).disabled=!active; $('touchCut').disabled=!active||selectedObjects().some(item=>Boolean(item.surveyId));$('touchEditText').hidden=o?.type!=='text'||selectionIndices().length!==1;$('touchMultiSelect').setAttribute('aria-pressed',String(window.multiSelectTouch));$('touchMultiSelect').textContent=window.multiSelectTouch?'複数選択 ON':'複数選択 OFF';if(selectionIndices().length>1)$('touchSelectionLabel').textContent=selectionIndices().length+'件を選択中';$('touchPaste').disabled=!canPaste;$('prepareShare').disabled=!doc||pageBusy;const deletable=active&&(!mobileMedia.matches||touchMode==='edit')&&tool==='select'&&!pageBusy&&!rendering&&!pendingTouchDelete;$('delete').disabled=!deletable;$('delete').classList.remove('delete-ready');$('delete').querySelector('span').textContent='削除';if(!active)$('touchSelectionLabel').textContent=canPaste?'切り取り・コピーした書き込みをこのページへ貼り付けできます':'対象を選択してください';};
$('touchMultiSelect').onclick=()=>{window.multiSelectTouch=!window.multiSelectTouch;window.updateTouchSelection()};
function finishTouchClipboardAction(){
 if(!window.multiSelectTouch)setTouchMode('browse',false);
 window.updateTouchSelection();
}
$('touchCut').onclick=()=>{
 if(selectedObjects().some(o=>o.surveyId)){say('調査番号は写真・メモとの紐付けを守るため、この切り取り操作では移動できません。通常の線・図形・文字を選んでください。');return;}
 if(!selectionIndices().length)return;
 // The standard PDF editor's clipboard/undo path is reused for page-spanning moves.
 copySelectedObject(true);
 finishTouchClipboardAction();
};
$('touchCopy').onclick=()=>{copySelectedObject();finishTouchClipboardAction()};$('touchDuplicate').onclick=()=>{pasteCopiedObject(null,true);finishTouchClipboardAction()};$('touchPaste').onclick=()=>{if(!doc)return;const e=pageEntries[page-1];pasteCopiedObject(unturnPoint({x:Math.min(e.rotation%180?e.h:e.w,150),y:Math.min(e.rotation%180?e.w:e.h,150)},e));finishTouchClipboardAction()};$('touchEditText').onclick=()=>{if(selectionIndices().length!==1||list()[selected]?.type!=='text')return;setTouchMode('edit',false);syncEditor();$('editText').focus();$('editText').scrollIntoView({block:'center',behavior:'smooth'})};
if(objectClipboardChannel){const baseReceive=objectClipboardChannel.onmessage;objectClipboardChannel.onmessage=e=>{baseReceive?.(e);window.updateTouchSelection()}};
// Two-finger gestures roll back an in-progress single-finger edit before zooming.
const originalTouchHandlers={down:canvas.onpointerdown,move:canvas.onpointermove,up:canvas.onpointerup,cancel:canvas.onpointercancel};
// Field survey stylus workflow: fingers pan/zoom; recognized pen pointers annotate.
window.fieldStylusMode=false; // Default to manual finger operation until a pen is detected or selected.
const touchPointers=new Map();let gesture=null,touchCheckpoint=null,touchConsumed=false,selectionTouchStart=null;
function restoreTouchCheckpoint(){if(touchCheckpoint){items=touchCheckpoint.items;history.length=touchCheckpoint.historyLength;redoStack=touchCheckpoint.redo;dirty=touchCheckpoint.dirty;selectIndices(touchCheckpoint.indices);touchCheckpoint=null}working=start=dragHandle=dragGroup=null;draw()}
function beginPinch(){const ps=[...touchPointers.values()];if(ps.length<2)return;restoreTouchCheckpoint();const center={x:(ps[0].x+ps[1].x)/2,y:(ps[0].y+ps[1].y)/2};const paper=canvas.getBoundingClientRect();gesture={origin:center,distance:Math.max(1,Math.hypot(ps[1].x-ps[0].x,ps[1].y-ps[0].y)),scale,center,anchorX:(center.x-paper.left)/scale,anchorY:(center.y-paper.top)/scale};touchConsumed=true}
let queuedZoom=null,zoomLoopRunning=false;
async function requestTouchZoom(z,anchor){queuedZoom={z,anchor};if(zoomLoopRunning)return;zoomLoopRunning=true;try{while(queuedZoom){const req=queuedZoom;queuedZoom=null;if(pageBusy)continue;if(rendering){queuedZoom=req;await new Promise(r=>setTimeout(r,20));continue}if(Math.abs(req.z-scale)>.0005){
 window.mobileFitMode=false;window.setPDFZoom(req.z);await render();window.resizeTouchPages?.();
}
if(req.anchor){const paper=canvas.getBoundingClientRect();mobileWorkspace.scrollLeft+=paper.left+req.anchor.anchorX*scale-req.anchor.center.x;mobileWorkspace.scrollTop+=paper.top+req.anchor.anchorY*scale-req.anchor.center.y}}}catch(e){say('表示倍率を変更できませんでした：'+e.message)}finally{zoomLoopRunning=false}}
// Edge gestures: vertical up / horizontal left advances, down / right goes back.
// Diagonal gestures qualify when they actually overscroll an outer edge.
// Central drawing gestures stay panning; only browsing mode enters this route.
function edgeTurnDirection(g,dx,dy){
 const absX=Math.abs(dx),absY=Math.abs(dy);
 const maxTop=Math.max(0,mobileWorkspace.scrollHeight-mobileWorkspace.clientHeight);
 const maxLeft=Math.max(0,mobileWorkspace.scrollWidth-mobileWorkspace.clientWidth);
 const overscrollY=dy<0?g.top-dy-maxTop:-g.top+dy;
 const overscrollX=dx<0?g.left-dx-maxLeft:-g.left+dx;
 const vertical=absY>=65&&absY>=absX*.35&&
   (maxTop<=12||overscrollY>=45);
 const horizontal=absX>=65&&absX>=absY*.35&&
   (maxLeft>12?overscrollX>=45:
    (dx<0?g.startNearRight:g.startNearLeft));
 if(!vertical&&!horizontal)return 0;
 if(vertical&&horizontal){
   // At corners, favor the more intentional swipe component. Avoid
   // random page turns when two axes indicate opposite directions equally.
   const vWeight=absY*(maxTop<=12?1:Math.min(1,Math.max(0,overscrollY)/65));
   const hWeight=absX*(maxLeft<=12?1:Math.min(1,Math.max(0,overscrollX)/65));
   if(Math.sign(dy)!==Math.sign(dx)&&Math.abs(vWeight-hWeight)<=Math.max(vWeight,hWeight)*.25)return 0;
   if(vWeight>=hWeight)return dy<0?1:-1;
   return dx<0?1:-1;
 }
 return vertical?(dy<0?1:-1):(dx<0?1:-1);
}
function edgeSwipeStart(x,y){
 const r=mobileWorkspace.getBoundingClientRect();
 // Only begin a sideways page turn near the right or left viewport
 // boundary if the PDF fits fully and horizontal scrolling is impossible.
 return {x,y,left:mobileWorkspace.scrollLeft,top:mobileWorkspace.scrollTop,
   startNearLeft:x<=r.left+56,startNearRight:x>=r.right-56};
}
// A touch stroke is transient until finish(), so no document clone is needed.
let touchInkStart=null;
function touchInkMoved(px){
 return working && working===inkOwner?.stroke && inkOwner.kind==='touch' &&
  working.points.some(q=>Math.hypot(q.x-start.x,q.y-start.y)*scale>=px);
}
canvas.onpointerdown=e=>{
 if(e.pointerType==='touch'&&touchPointers.size===1&&touchInkStart &&
    touchPointers.has(touchInkStart.id)&&e.timeStamp-touchInkStart.time>=100&&touchInkMoved(6)){
  e.preventDefault();return;
 }
 if(working&&working===inkOwner?.stroke&&inkOwner.kind==='pen'&&e.pointerType!=='pen'){
  e.preventDefault();return;
 }
 if(e.pointerType==='pen'&&tool==='pen'&&e.button===0&&touchPointers.size){
  if(touchCheckpoint||touchInkStart)restoreTouchCheckpoint();touchInkStart=null;
  touchPointers.clear();gesture=null;touchConsumed=false;selectionTouchStart=null;
 }
 if(e.pointerType!=='touch'){if(e.pointerType==='pen'&&window.fieldStylusMode&&touchMode!=='edit')setTouchMode('edit',false);return originalTouchHandlers.down(e)}if(!doc||pageBusy||pendingTouchDelete)return;e.preventDefault();canvas.setPointerCapture(e.pointerId);touchPointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(touchPointers.size>=2){beginPinch();return}if(rendering){
 // A fresh drag during a slow redraw must not be discarded or edit the PDF.
 const r=canvas.getBoundingClientRect();
 gesture={distance:1,follow:true,scale,target:queuedZoom?.z??Number($('zoom').value),
 center:{x:e.clientX,y:e.clientY},anchorX:(e.clientX-r.left)/scale,anchorY:(e.clientY-r.top)/scale};
 touchConsumed=true;return
}touchConsumed=false;gesture=null;// In selection mode, drag ONLY an already-selected object to edit it.
 // Any other one-finger drag pans the drawing (including object backgrounds).
 // A single stationary tap selects an object and arms its edit mode.
 if(tool==='pen'&&!window.fieldStylusMode&&touchMode==='edit'){
  touchInkStart={id:e.pointerId,time:e.timeStamp};
  selectionTouchStart=null;touchCheckpoint=null;
  originalTouchHandlers.down(e);return;
 }
 const hitAtDown=topAnnotationAt(point(e));
 const selectedAtDown=selectionIndices();
 const selectedHandle=tool==='select'&&selectedAtDown.length===1&&selected>=0&&
   Boolean(hitHandle(list()[selected],point(e)));
 const dragSelected=tool==='select'&&
   ((hitAtDown>=0&&selectedAtDown.includes(hitAtDown))||selectedHandle);
 // A selected object must remain draggable even when a recognized pen has
 // switched the tablet into pen-first mode; blank drags still pan the page.
 if(((window.fieldStylusMode||touchMode==='browse')&&!dragSelected)||
    (tool==='select'&&!dragSelected&&!window.multiSelectTouch)){
   gesture={pan:true,...edgeSwipeStart(e.clientX,e.clientY)};return
 }
 selectionTouchStart=tool==='select'?{id:e.pointerId,x:e.clientX,y:e.clientY}:null;const at=point(e);if(tool!=='select'&&tool!=='pen'&&tool!=='highlight'&&tool!=='arrow'&&list().some(o=>hitAnnotation(o,at)))setTool('select',false);touchCheckpoint={items:JSON.parse(JSON.stringify(items)),historyLength:history.length,redo:redoStack.slice(),dirty,selected,indices:selectionIndices()};originalTouchHandlers.down(e)};
// Sample both pointer positions together so parallel movement preserves scale.
let pinchFrame=0;
function flushPinch(){
 cancelAnimationFrame(pinchFrame);pinchFrame=0;
 const g=gesture;
 if(!g?.distance||touchPointers.size<2)return;
 const [a,b]=touchPointers.values();
 g.center={x:(a.x+b.x)/2,y:(a.y+b.y)/2};
 const d=Math.hypot(a.x-b.x,a.y-b.y);
 // Measure translation and spread from the last accepted position.
 // Ignore accumulated drift while translating. A deliberate spread unlocks zoom.
 const origin=g.origin;
 const travel=Math.hypot(g.center.x-origin.x,g.center.y-origin.y);
 const spread=Math.abs(d-(g.lastDistance??g.distance));
 const tolerance=g.panning?18:10;
 if(travel>=4 && travel*1.6>=spread){
   g.panning=true;
   g.origin=g.center;g.lastDistance=d;
 }else if(spread>=tolerance && spread>travel*1.6){
   if(g.panning){
     g.scale=g.target??g.scale;
     g.distance=Math.max(1,g.lastDistance);
   }
   g.panning=false;g.origin=g.center;g.lastDistance=d;
   g.target=Math.round(Math.min(5,Math.max(.15,g.scale*d/g.distance))*1000)/1000;
 }
 requestTouchZoom(g.target??g.scale,g);
}
canvas.onpointermove=e=>{
 if(e.pointerType!=='touch')return originalTouchHandlers.move(e);
 if(!touchPointers.has(e.pointerId))return;
 e.preventDefault();
 const prev=touchPointers.get(e.pointerId);
 touchPointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(gesture?.distance){
   if(touchPointers.size>=2){
     if(!pinchFrame)pinchFrame=requestAnimationFrame(flushPinch);
   }else if(gesture.follow){
     gesture.center.x+=e.clientX-prev.x;
     gesture.center.y+=e.clientY-prev.y;
     requestTouchZoom(gesture.target??gesture.scale,gesture);
   }
   return;
 }
 if(touchConsumed)return;if(gesture?.pan){mobileWorkspace.scrollLeft=gesture.left+gesture.x-e.clientX;mobileWorkspace.scrollTop=gesture.top+gesture.y-e.clientY;return}originalTouchHandlers.move(e)};
function endTouch(e,cancelled){if(e.pointerType!=='touch')return (cancelled?originalTouchHandlers.cancel:originalTouchHandlers.up)(e);if(!touchPointers.has(e.pointerId))return;e.preventDefault();if(cancelled){
  if(!touchConsumed&&!gesture&&ownsInk(e)&&touchInkMoved(2))originalTouchHandlers.cancel(e);
  else restoreTouchCheckpoint();
 }
 if(touchInkStart?.id===e.pointerId)touchInkStart=null;
 if(!cancelled&&!touchConsumed&&gesture?.pan){
   // A stationary tap selects the object under this finger, while a drag pans
   // the PDF. Handle this BEFORE touchMode==='edit' to avoid stale selection.
   const last=touchPointers.get(e.pointerId);
   if(!(window.fieldStylusMode&&tool==='pen')&&touchPointers.size===1&&last&&
      Math.hypot(e.clientX-gesture.x,e.clientY-gesture.y)<10&&
      Math.hypot(last.x-gesture.x,last.y-gesture.y)<10){
     const hit=topAnnotationAt(point(e));
     if(tool!=='select')desktopSetTool('select',false);
     if(!window.multiSelectTouch){
       selectIndices(hit>=0?[hit]:[]);
     }else if(hit>=0){
       const next=new Set(selectionIndices());
       if(next.has(hit))next.delete(hit);else next.add(hit);
       selectIndices([...next]);
     }
     // Select on first tap; allow the *next* drag of this same object to
     // move/resize it. Blank taps restore the original finger pan behavior.
     if(!window.multiSelectTouch){
       if(hit>=0)setTouchMode('edit',false);
       else setTouchMode('browse',false);
     }
     syncEditor();draw();
   }
 }
 else if(!cancelled&&!touchConsumed&&touchMode==='edit'){
   const finishedMovingSelection=tool==='select'&&!window.multiSelectTouch&&
     selectionTouchStart?.id===e.pointerId&&
     Math.hypot(e.clientX-selectionTouchStart.x,e.clientY-selectionTouchStart.y)>12;
   originalTouchHandlers.up(e);
   // After dragging a selected object with a finger, return to panning.
   // A simple tap keeps the selection available for editing.
   if(finishedMovingSelection)setTouchMode('browse',false);
 }
// A deliberate vertical swipe beyond the page edge turns the page;
 // ordinary in-page vertical or horizontal movement remains panning.
 let turnPage=0;
 if(!document.body.classList.contains('continuous-mode')&&!cancelled&&!touchConsumed&&touchPointers.size===1&&gesture?.pan&&doc&&!rendering&&!pageBusy){
   turnPage=edgeTurnDirection(gesture,e.clientX-gesture.x,e.clientY-gesture.y);
   if(turnPage>0&&page>=doc.numPages)turnPage=0;
   if(turnPage<0&&page<=1)turnPage=0;
 }
 if(pinchFrame)flushPinch();
 touchPointers.delete(e.pointerId);
 if(gesture?.distance){
   if(touchPointers.size===1)gesture.follow=!cancelled;
   else if(touchPointers.size===2)beginPinch();
 }
 if(selectionTouchStart?.id===e.pointerId)selectionTouchStart=null;if(!touchPointers.size){touchCheckpoint=null;touchConsumed=false;gesture=null}else touchConsumed=true;window.updateTouchSelection();
 if(turnPage){const control=document.getElementById(turnPage>0?'next':'prev');queueMicrotask(()=>{if(control&&!control.disabled)control.click()})}
}
window.fieldTouchActive=()=>touchPointers.size>0||zoomLoopRunning;
canvas.addEventListener('lostpointercapture',e=>{
 if(touchPointers.has(e.pointerId)&&!canvas.hasPointerCapture(e.pointerId))endTouch(e,true);
});
canvas.onpointerup=e=>endTouch(e,false);canvas.onpointercancel=e=>endTouch(e,true);
// The PDF page may occupy less than the scroll viewport. A finger starting
// on the surrounding workspace (outside the overlay canvas) must also
// be able to turn pages. Only browse-mode touches use this route.
let backgroundSwipe=null;
mobileWorkspace.addEventListener('pointerdown',e=>{
 if(e.pointerType!=='touch'||e.target===canvas||canvas.contains(e.target)||!doc||rendering||pageBusy||touchMode!=='browse')return;
 // Never hijack buttons, selectors, file inputs or dialogs in the workspace.
 if(e.target.closest('button,input,select,textarea,a,label,summary,details,[contenteditable],.bar,#pagePanel'))return;
 backgroundSwipe={id:e.pointerId,...edgeSwipeStart(e.clientX,e.clientY)};
 mobileWorkspace.setPointerCapture(e.pointerId);
 e.preventDefault();
},{passive:false});
mobileWorkspace.addEventListener('pointermove',e=>{
 if(!backgroundSwipe||e.pointerId!==backgroundSwipe.id)return;
 e.preventDefault();
 mobileWorkspace.scrollTop=backgroundSwipe.top+backgroundSwipe.y-e.clientY;
 mobileWorkspace.scrollLeft=backgroundSwipe.left+backgroundSwipe.x-e.clientX;
},{passive:false});
function endBackgroundSwipe(e){
 if(!backgroundSwipe||e.pointerId!==backgroundSwipe.id)return;
 const g=backgroundSwipe;backgroundSwipe=null;
 if(e.type==='pointercancel'||!doc||pageBusy||rendering)return;
 const direction=document.body.classList.contains('continuous-mode')?0:edgeTurnDirection(g,e.clientX-g.x,e.clientY-g.y);
 const action=direction>0&&page<doc.numPages?'next':
   direction<0&&page>1?'prev':null;
 if(action)queueMicrotask(()=>{const button=document.getElementById(action);if(button&&!button.disabled)button.click()});
}
mobileWorkspace.addEventListener('pointerup',endBackgroundSwipe);
mobileWorkspace.addEventListener('pointercancel',endBackgroundSwipe);

window.addEventListener('resize',()=>{if(mobileMedia.matches&&window.mobileFitMode&&doc&&!rendering&&!pageBusy)render().catch(e=>say(e.message))});
// Build first, then share on a fresh explicit click (required by mobile browsers).
window.invalidateMobileShare=()=>{preparedMobileFile=null;$('sendShare').hidden=true;$('downloadShare').hidden=true};
function mobileExportName(name){return name.replace(/\.pdf$/i,'').replace(/[\\/:*?"<>|\x00-\x1f]/g,'_')+'_指示メモ.pdf'}
$('prepareShare').onclick=async()=>{if(!doc||pageBusy||rendering)return;pageBusy=true;$('prepareShare').disabled=true;say('共有用の指示メモPDFを作っています…');try{const data=await submissionPDF(pageEntries,saveProgress);const checkedPDF=await PDFLib.PDFDocument.load(data);if(checkedPDF.getPageCount()!==pageEntries.length)throw Error('共有PDFのページ数を検証できませんでした');preparedMobileFile=new File([data],mobileExportName($('filename').textContent),{type:'application/pdf'});const canShare=typeof navigator.share==='function'&&typeof navigator.canShare==='function'&&navigator.canShare({files:[preparedMobileFile]});$('sendShare').hidden=!canShare;$('downloadShare').hidden=false;say(canShare?'準備できました。「メール等へ共有」で送り先を選べます。':'準備できました。「共有用PDFを保存」後、メールに添付してください。')}catch(e){window.invalidateMobileShare();say('共有PDFを作れませんでした：'+e.message)}finally{$('surveyProgress').textContent='';pageBusy=false;window.updateTouchSelection()}};
$('sendShare').onclick=()=>{if(!preparedMobileFile||pageBusy)return;const file=preparedMobileFile;navigator.share({files:[file],title:'PDFの指示メモ'}).then(()=>say('共有画面の操作を終了しました。送信先で内容を確認してください。')).catch(e=>say(e.name==='AbortError'?'共有を取り消しました。': 'この端末では直接共有できません。「共有用PDFを保存」からメールに添付してください。'))};
$('downloadShare').onclick=()=>{if(!preparedMobileFile||pageBusy)return;const url=URL.createObjectURL(preparedMobileFile),a=document.createElement('a');a.href=url;a.download=preparedMobileFile.name;a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);say('共有用PDFを保存しました。メールの添付ファイルとして選んでください。')};
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredInstall=e;$('installPDFApp').hidden=false});$('installPDFApp').onclick=async()=>{if(!deferredInstall)return;await deferredInstall.prompt();await deferredInstall.userChoice;deferredInstall=null;$('installPDFApp').hidden=true};window.addEventListener('appinstalled',()=>{$('installPDFApp').hidden=true});
if('serviceWorker' in navigator&&window.location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(e=>console.warn('Offline setup unavailable',e));
setTouchMode('browse',false);window.updateTouchSelection();

// Mobile deletion is an explicit, confirmed, one-object action, never a drawing mode.
function requestTouchDelete(){if(!doc||pageBusy||rendering||pendingTouchDelete)return;const o=list()[selected];if(!o||touchMode!=='edit'||tool!=='select'){say('「選択・移動・削除」で対象を選ぶと、削除ボタンが有効になります。');return}pendingTouchDelete={id:pageEntries[page-1].id,objects:selectedObjects()};const typeName={text:'文字',image:'画像',pen:'手書き線',arrow:'矢印',rect:'四角',ellipse:'円',highlight:'マーカー'}[o.type]||'書き込み';$('touchDeleteDescription').textContent=pendingTouchDelete.objects.length>1?pendingTouchDelete.objects.length+'件をまとめて削除します。':o.type==='text'?typeName+'：「'+o.text.slice(0,60)+'」':typeName+'を1件削除します。';$('touchDeleteTitle').textContent=pendingTouchDelete.objects.length+'件を削除しますか？';$('touchDeleteDialog').showModal();$('cancelTouchDelete').focus();window.updateTouchSelection()}
function cancelTouchDelete(){pendingTouchDelete=null;$('touchDeleteDialog').close();window.updateTouchSelection()}
$('cancelTouchDelete').onclick=cancelTouchDelete;
$('touchDeleteDialog').addEventListener('cancel',e=>{e.preventDefault();cancelTouchDelete()});
$('confirmTouchDelete').onclick=()=>{const target=pendingTouchDelete;pendingTouchDelete=null;$('touchDeleteDialog').close();if(!target||pageBusy||rendering||pageEntries[page-1]?.id!==target.id){window.updateTouchSelection();return}const indices=target.objects.map(o=>list().indexOf(o));if(indices.some(i=>i<0)){say('選択が変わったため削除しませんでした。');window.updateTouchSelection();return}selectIndices(indices);removeSelectedObjects();working=start=dragHandle=dragGroup=null;setTouchMode('browse',false);draw();say(target.objects.length+'件を削除しました。削除はOFFです。「元に戻す」で復元できます。')};
const desktopDeleteObject=$('delete').onclick;$('delete').onclick=()=>mobileMedia.matches?requestTouchDelete():desktopDeleteObject();
const desktopContextDelete=$('removeObject').onclick;$('removeObject').onclick=()=>{if(mobileMedia.matches){hideObjectMenu();requestTouchDelete()}else desktopContextDelete()};
