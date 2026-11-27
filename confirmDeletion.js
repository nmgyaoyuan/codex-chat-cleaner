const vscode=require('vscode');
const crypto=require('node:crypto');
const {t}=require('./i18n');
module.exports=function confirmDeletion(count){
  return new Promise(resolve=>{
    const panel=vscode.window.createWebviewPanel('codexHistory.confirm',t('confirm'),vscode.ViewColumn.Active,{enableScripts:true,retainContextWhenHidden:true,localResourceRoots:[]});
    const nonce=crypto.randomBytes(16).toString('hex');
    let settled=false;
    const finish=accepted=>{if(settled)return;settled=true;resolve(accepted);panel.dispose();};
    panel.onDidDispose(()=>finish(false));
    panel.webview.onDidReceiveMessage(message=>{if(message?.token===nonce&&message.type==='confirm')finish(message.accepted===true);});
    panel.webview.html=`<!doctype html><html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none';style-src 'nonce-${nonce}';script-src 'nonce-${nonce}'"><style nonce="${nonce}">
body{font-family:var(--vscode-font-family);font-size:var(--vscode-font-size);color:var(--vscode-foreground);background:var(--vscode-editor-background)}dialog{background:var(--vscode-editorWidget-background);color:var(--vscode-foreground);border:1px solid var(--vscode-widget-border,transparent);box-shadow:0 4px 20px var(--vscode-widget-shadow);padding:24px;max-width:calc(100vw - 80px)}dialog::backdrop{background:rgba(0,0,0,.35)}p{font-weight:700;color:var(--vscode-textLink-foreground,#3794ff);white-space:nowrap;overflow-x:auto;padding-bottom:6px}.actions{display:flex;justify-content:flex-end;gap:8px;margin-top:24px}button{font-family:inherit;font-size:calc(var(--vscode-font-size) - 1px);font-weight:400;line-height:18px;min-height:26px;padding:3px 10px;border:0;border-radius:0;box-shadow:none;background:var(--vscode-button-background);color:var(--vscode-button-foreground);cursor:pointer}button:hover{background:var(--vscode-button-hoverBackground)}#cancel{background:var(--vscode-button-secondaryBackground);color:var(--vscode-button-secondaryForeground)}#cancel:hover{background:var(--vscode-button-secondaryHoverBackground)}button:focus-visible{outline:1px solid var(--vscode-focusBorder);outline-offset:2px}
</style></head><body><dialog aria-label="${t('confirm')}"><p>${t('warning',count)}</p><div class="actions"><button id="cancel" autofocus>${t('cancel')}</button><button id="confirm">${t('permanent')}</button></div></dialog><script nonce="${nonce}">
const api=acquireVsCodeApi();let sent=false;function finish(accepted){if(sent)return;sent=true;document.querySelectorAll('button').forEach(b=>b.disabled=true);api.postMessage({type:'confirm',token:'${nonce}',accepted});}document.getElementById('cancel').onclick=()=>finish(false);document.getElementById('confirm').onclick=()=>finish(true);const dialog=document.querySelector('dialog');dialog.addEventListener('cancel',event=>{event.preventDefault();finish(false)});dialog.showModal();
</script></body></html>`;
  });
};
