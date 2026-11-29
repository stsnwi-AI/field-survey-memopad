/* Shared application build version for workspace, PDF editor and service worker.
   All future releases update this ONE object, then test all device views. */
(() => {
  'use strict';
  const version=Object.freeze({
    number:'1.4.85',
    label:'Ver.1.4.85-dev',
    date:'2026-11-29'
  });
  globalThis.FIELD_SURVEY_APP_VERSION=version;

  // The same script also loads in the service worker; no DOM there.
  if(typeof document==='undefined')return;

  function update(){
    const compact=version.label;
    const editorOutput=document.getElementById('surveyBuildVersion');
    if(editorOutput)editorOutput.textContent=compact+' / '+version.date;

    const editorHeading=document.querySelector('body > header .brand small');
    if(editorHeading)editorHeading.textContent=compact+' / '+version.date;

    const workspaceHeading=document.querySelector('body > header > div > small');
    if(workspaceHeading)workspaceHeading.textContent=' '+compact+' ／図面ごとに編集状態を保持';

    const workspace=Boolean(document.getElementById('tabs'));
    document.title='現場調査メモパッド｜'+compact+(workspace?'｜PDF一覧':'｜PDF編集');
    document.documentElement.dataset.appVersion=version.number;
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',update,{once:true});
  else update();
})();
