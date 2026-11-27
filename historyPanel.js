const vscode=require('vscode');
const crypto=require('node:crypto');
const {t,zh}=require('./i18n');
module.exports=class HistoryPanel {
  constructor(tree){this.tree=tree;}
  resolveWebviewView(host){
    this.host=host;const webview=host.webview;webview.options={enableScripts:true,localResourceRoots:[]};
    const nonce=crypto.randomBytes(16).toString('hex');
    const labels={filter:t('status'),selectAll:t('selectAll'),remove:t('deleteSelected'),hint:t('syncHint')};
    const icon=paths=>'<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+paths+'</svg>';
    const icons={filter:icon('<path d="M2 3h12L9 8v5l-2-1V8Z"/>'),all:icon('<path d="m1 8 3 3 6-7M7 10l2 2 6-7"/>'),remove:icon('<path d="M3 4h10M6 4V2h4v2M4 4l1 10h6l1-10M7 6v5M9 6v5"/>')};
    webview.html=`<!doctype html><html lang="${zh?'zh-CN':'en'}"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none';style-src 'nonce-${nonce}';script-src 'nonce-${nonce}'"><style nonce="${nonce}">
*{box-sizing:border-box}html,body{height:100%;overflow:hidden}body{display:flex;flex-direction:column;margin:0;padding:12px;font-family:var(--vscode-font-family);font-size:var(--vscode-font-size);color:var(--vscode-foreground);background:var(--vscode-sideBar-background)}header{display:flex;justify-content:flex-end;gap:4px;flex-shrink:0;padding:4px 0 12px;background:var(--vscode-sideBar-background);z-index:1}button{display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;padding:4px;border:1px solid transparent;border-radius:4px;background:transparent;color:var(--vscode-icon-foreground,var(--vscode-foreground));cursor:pointer}button:hover{background:var(--vscode-toolbar-hoverBackground)}button:active{background:var(--vscode-toolbar-activeBackground)}button:disabled{opacity:.5;cursor:default}button:focus-visible,input:focus-visible{outline:1px solid var(--vscode-focusBorder);outline-offset:2px}#status,#message,footer{color:var(--vscode-descriptionForeground);line-height:1.5;white-space:pre-wrap;overflow-wrap:anywhere}#status{margin:0 0 8px}article{margin:6px 0;border-radius:4px}article:hover{background:var(--vscode-list-hoverBackground);color:var(--vscode-list-hoverForeground)}article label{display:flex;align-items:center;gap:16px;padding:14px 12px;cursor:pointer;min-width:0}.text{flex:1;min-width:0}.title{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.6}small{display:block;color:var(--vscode-descriptionForeground);margin-top:5px;font-size:inherit;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}input[type=checkbox]{appearance:none;flex:0 0 16px;width:16px;height:16px;margin:0;border-radius:3px;background:var(--vscode-checkbox-background);color:var(--vscode-checkbox-foreground);border:1px solid var(--vscode-checkbox-border,transparent);display:grid;place-content:center}input:checked::after{content:'✓';font-size:13px}input:disabled{opacity:.5}main{flex:1;min-height:0;overflow-y:auto}#status,#message{flex-shrink:0}#message:empty{display:none}footer{flex-shrink:0;margin-top:12px;padding:12px 0 0;border-top:1px solid var(--vscode-panel-border);color:var(--vscode-textLink-foreground,#3794ff);font-size:calc(var(--vscode-font-size) + 1px)}
</style></head><body><header><button id="filter" title="${labels.filter}" aria-label="${labels.filter}">${icons.filter}</button><button id="all" title="${labels.selectAll}" aria-label="${labels.selectAll}">${icons.all}</button><button id="remove" title="${labels.remove}" aria-label="${labels.remove}">${icons.remove}</button></header><p id="status"></p><p id="message" role="status"></p><main id="list"></main><footer>${labels.hint}</footer><script nonce="${nonce}">
const api=acquireVsCodeApi(),el=id=>document.getElementById(id);let busy=false;el('filter').onclick=()=>api.postMessage({type:'filter'});el('all').onclick=()=>api.postMessage({type:'all'});el('remove').onclick=()=>api.postMessage({type:'delete'});
window.addEventListener('message',({data})=>{busy=data.busy;el('status').textContent=data.status;el('message').textContent=data.message||'';el('filter').disabled=busy;el('all').disabled=busy;el('remove').disabled=busy||!data.selected;const fragment=document.createDocumentFragment();for(const item of data.items){const row=document.createElement('article'),label=document.createElement('label'),text=document.createElement('span'),title=document.createElement('span'),check=document.createElement('input');text.className='text';title.className='title';title.textContent=item.title;title.title=item.title;check.type='checkbox';check.checked=item.checked;check.disabled=busy;check.setAttribute('aria-label',item.title);check.onchange=()=>api.postMessage({type:'check',id:item.id,checked:check.checked});text.append(title);label.append(text,check);row.append(label);fragment.append(row);}el('list').replaceChildren(fragment);});api.postMessage({type:'ready'});
</script></body></html>`;
    const send=()=>{const tree=this.tree;webview.postMessage({busy:tree.busy,selected:tree.selected.size,status:tree.view.description||'',message:(tree.view.message||'').replace(tree.restartNotice||'','').trim(),items:tree.visibleItems().map(x=>({id:x.id,title:x.title,checked:tree.selected.has(x.id)}))});};
    const listener=this.tree.onDidChangeTreeData(send);
    const visibility=host.onDidChangeVisibility(()=>{this.tree.view.visible=host.visible;if(host.visible)this.tree.refresh();});
    webview.onDidReceiveMessage(async message=>{
      if(message.type==='ready'){this.tree.view.visible=host.visible;await this.tree.refresh();send();return;}
      if(this.tree.busy)return;
      if(message.type==='filter')await this.tree.chooseFilter();
      else if(message.type==='all')this.tree.selectAll();
      else if(message.type==='delete'){const task=this.tree.deleteSelected();send();await task;}
      else if(message.type==='check'&&this.tree.visibleItems().some(x=>x.id===message.id)){if(message.checked===true)this.tree.selected.add(message.id);else this.tree.selected.delete(message.id);this.tree.update();}
      send();
    });
    host.onDidDispose(()=>{listener.dispose();visibility.dispose();this.tree.view.visible=false;});
  }
};
