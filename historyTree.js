const vscode = require('vscode');
const {t}=require('./i18n');
module.exports=class HistoryTree {
  constructor(Client,executable){
    this.Client=Client;this.executable=executable;this.items=[];this.selected=new Set();this.failedIds=new Set();this.operationNotice='';this.scope='project';this.filter='all';this.busy=false;this.disposed=false;
    this.emitter=new vscode.EventEmitter();this.onDidChangeTreeData=this.emitter.event;
    this.view={visible:false,description:'',message:''};
    this.disposables=[this.emitter,vscode.workspace.onDidChangeWorkspaceFolders(()=>this.refresh()),vscode.window.onDidChangeActiveTextEditor(()=>{if(this.project()?.uri.toString()!==this.folder?.uri.toString())this.refresh();})];
    this.timer=setInterval(()=>{if(!this.disposed&&!this.busy&&this.active())this.refresh();},3000);
  }
  project(){return vscode.workspace.getWorkspaceFolder(vscode.window.activeTextEditor?.document.uri||vscode.Uri.parse('untitled:'))||vscode.workspace.workspaceFolders?.[0];}
  active(){return !!vscode.extensions.getExtension('openai.chatgpt')?.isActive;}
  visibleItems(){return this.items.filter(x=>this.filter==='all'||x.archived===(this.filter==='archived'));}
  getChildren(){return [...this.visibleItems(),{syncHint:true}];}
  getTreeItem(item){if(item.syncHint){const row=new vscode.TreeItem(t('syncHint'));row.id='codexHistory.syncHint';row.tooltip=t('syncHint');row.iconPath=new vscode.ThemeIcon('info');return row;}const row=new vscode.TreeItem(item.title);row.id=item.id;row.checkboxState=this.selected.has(item.id)?vscode.TreeItemCheckboxState.Checked:vscode.TreeItemCheckboxState.Unchecked;row.description=t(item.archived?'archived':'unarchived');row.tooltip=item.title+'\n'+row.description+' · '+new Date(item.updatedAt*1000).toLocaleString();return row;}
  update(){this.view.description=t(this.scope==='all'?'allHistory':'currentProject')+' \u00b7 '+t(this.filter==='all'?'all':this.filter==='archived'?'archive':'unarchived')+' · '+t('selected')+this.selected.size+'/'+this.visibleItems().length;this.emitter.fire();}
  async connect(folder){const cwd=folder?.uri.fsPath||require('node:os').homedir();if(this.clientFolder!==cwd){this.client?.dispose();this.client=undefined;}if(!this.client){this.client=new this.Client(this.executable(),cwd);this.clientFolder=cwd;try{await this.client.initialize();}catch(e){this.client.dispose();this.client=undefined;throw e;}}return this.client;}
  async load(){
    const folder=this.project();if(!folder&&this.scope==='project'){this.folder=undefined;this.items=[];this.selected.clear();this.view.message='';return;}
    if(folder&&folder.uri.scheme!=='file')throw new Error(t('host'));
    if(this.folder?.uri.toString()!==folder?.uri.toString()){this.items=[];this.selected.clear();this.failedIds.clear();this.operationNotice='';}this.folder=folder;
    const client=await this.connect(folder),result=new Map();
    try{for(const archived of [false,true]){let cursor;const seen=new Set();do{const page=await client.request('thread/list',{...(this.scope==='project'?{cwd:folder.uri.fsPath}:{sourceKinds:['cli','vscode','exec','appServer','unknown']}),archived,cursor,limit:100,modelProviders:[],sortKey:'updated_at'});for(const x of page.data)result.set(x.id,{id:x.id,title:(x.name||x.preview||t('untitled')).replace(/[\r\n]+/g,' '),updatedAt:x.updatedAt,archived,status:x.status});cursor=page.nextCursor;if(cursor&&seen.has(cursor))throw new Error(t('duplicate'));seen.add(cursor);}while(cursor);}}
    catch(e){client.dispose();this.client=undefined;throw e;}
    if(this.project()?.uri.toString()!==folder?.uri.toString()){this.pending=true;this.items=[];this.selected.clear();return;}
    const locked=await require('./writerLocks')([...result.keys()]);
    this.hiddenCount=[...result.values()].filter(x=>(locked.has(x.id)||x.status?.type==='active')&&!this.failedIds.has(x.id)).length;
    this.items=[...result.values()].filter(x=>(!locked.has(x.id)&&x.status?.type!=='active')||this.failedIds.has(x.id)).sort((a,b)=>b.updatedAt-a.updatedAt);this.selected=new Set([...this.selected].filter(id=>this.items.some(x=>x.id===id)));this.view.message=[this.hiddenCount?t('busyHidden',this.hiddenCount):(this.items.length?'':t(this.scope==='all'?'emptyAll':'empty')),this.restartNotice,this.operationNotice].filter(Boolean).join('\n');
  }
  async refresh(){if(this.disposed||!this.active())return;if(this.busy){this.pending=true;return;}this.busy=true;try{await this.load();}catch(e){this.view.message=t('failed')+e.message;}finally{this.busy=false;this.update();if(this.pending){this.pending=false;this.refresh();}}}
  async chooseScope(scope){if(this.busy||!['project','all'].includes(scope)||scope===this.scope)return;this.scope=scope;this.items=[];this.selected.clear();this.failedIds.clear();this.operationNotice='';await this.refresh();}
  setFilter(filter){if(this.busy||!['all','archived','active'].includes(filter))return;this.filter=filter;this.selected.clear();this.update();}
  async chooseFilter(){if(this.busy)return;const choice=await vscode.window.showQuickPick([{label:t('all'),value:'all'},{label:t('archive'),value:'archived'},{label:t('unarchived'),value:'active'}],{title:t('status'),placeHolder:t('status')});if(choice&&!this.busy){this.setFilter(choice.value);}}
  selectAll(){if(this.busy)return;const visible=this.visibleItems();const all=visible.length&&visible.every(x=>this.selected.has(x.id));this.selected=all?new Set():new Set(visible.map(x=>x.id));this.update();}
  async deleteSelected(){
    if(this.busy||!this.active())return;
    if(this.project()?.uri.toString()!==this.folder?.uri.toString()){await this.refresh();return;}
    const selected=this.visibleItems().filter(x=>this.selected.has(x.id));if(!selected.length)return;
    this.busy=true;this.operationNotice='';await vscode.commands.executeCommand('setContext','codexHistory.deleting',true);
    try{
      const accepted=await require('./confirmDeletion')(selected.length);
      if(!accepted)return;
      if(this.disposed||this.project()?.uri.toString()!==this.folder?.uri.toString())throw new Error(t('changedCancel'));
      let deleted=0;const errors=[];
      const client=await this.connect(this.folder);
      await vscode.window.withProgress({location:vscode.ProgressLocation.Notification,title:t('deleting'),cancellable:false},async progress=>{for(const item of selected){if(this.disposed)break;progress.report({message:t('progress',deleted+errors.length+1,selected.length),increment:100/selected.length});try{await client.request('thread/delete',{threadId:item.id});deleted++;this.items=this.items.filter(x=>x.id!==item.id);this.selected.delete(item.id);this.failedIds.delete(item.id);}catch(e){this.failedIds.add(item.id);errors.push({title:item.title,reason:e.message});}this.update();}});
      if(deleted)this.restartNotice=t('restart');
      const reasons=new Map();for(const error of errors){const reason=/already has an active writer/i.test(error.reason)?t('writerBusy'):error.reason;reasons.set(reason,(reasons.get(reason)||0)+1);}
      const failureDetail=errors.length?t('failedTitles')+'\n'+errors.map(x=>x.title).join('\n')+'\n\n'+t('failureReasons')+'\n'+[...reasons].map(([reason,count])=>t('reasonCount',reason,count)).join('\n'):'';
      this.operationNotice=[t('result',deleted,errors.length),failureDetail].filter(Boolean).join('\n');
      this.view.message=[this.operationNotice,this.restartNotice].filter(Boolean).join('\n');
      try{await this.load();}catch(error){this.view.message=this.operationNotice+'\n'+t('failed')+error.message;}
      if(errors.length)await vscode.window.showWarningMessage(t('deleteFailures',errors.length),{modal:true,detail:failureDetail},t('close'));
    }catch(e){this.view.message=t('failed')+e.message;}finally{this.busy=false;await vscode.commands.executeCommand('setContext','codexHistory.deleting',false);this.update();this.refresh();}
  }
  dispose(){this.disposed=true;clearInterval(this.timer);this.client?.dispose();for(const d of this.disposables)d.dispose();}
};
