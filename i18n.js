const vscode = require('vscode');
const zh = vscode.env.language.toLowerCase().startsWith('zh');
const messages = {
  scope:['\u663e\u793a\u8303\u56f4','History scope'], currentProject:['\u5f53\u524d\u9879\u76ee','Current project'], allHistory:['\u6240\u6709\u9879\u76ee','All projects'], emptyAll:['\u6ca1\u6709 Codex \u804a\u5929\u5386\u53f2\u3002','No Codex chat history.'],
  refresh:['刷新记录和占用状态','Refresh history and busy status'],
  busyHidden:['{0} 条聊天记录仍被 Codex 占用，暂时隐藏；释放后自动显示。','{0} chats are still in use by Codex and temporarily hidden. They will appear automatically when released.'],
  failedTitles:['未删除的记录：','Records not deleted:'],
  failureReasons:['原因汇总：','Reason summary:'],
  writerBusy:['会话仍被 Codex 写入占用','The chat still has an active Codex writer'],
  reasonCount:['{0}（{1} 条）','{0} ({1} records)'],
  close:['关闭','Close'],
  deleteFailures:['{0} 条记录删除失败','Failed to delete {0} records'],
  syncHint:['删除记录后，可能需重启系统，Codex 插件才能同步显示。','After deleting records, a system restart may be needed for Codex to display the changes.'],
  history:['历史记录','History'], selected:['已选 ','Selected '], archived:['已归档','Archived'], unarchived:['未归档','Unarchived'],
  untitled:['无标题','Untitled'], duplicate:['重复分页游标','Repeated pagination cursor'], openProject:['请打开项目文件夹。','Open a project folder.'],
  host:['请在项目所在扩展宿主中运行。','Run in the extension host where the project is located.'], empty:['当前项目没有聊天历史。','No chat history for this project.'],
  changed:['项目已变化，正在刷新列表，请重新选择。','The project changed. Refreshing the list; select records again.'], busy:['另一个窗口正在删除会话，请稍后刷新。','Deletion is already in progress. Please wait.'],
  cancelled:['已取消删除。','Deletion cancelled.'], changedCancel:['项目已变化，已取消删除。','The project changed. Deletion cancelled.'], deleting:['正在删除...','Deleting...'],
  failed:['操作失败：','Operation failed: '], restart:['Codex 插件可能会稍后自动同步；如未同步，可尝试重启系统。','Codex may sync automatically after a delay. If it does not, try restarting the system.'],
  confirm:['确认删除','Confirm deletion'], wait:['请稍候','Please wait'], cancel:['取消','Cancel'], permanent:['永久删除','Delete permanently'],
  status:['状态','Status'], all:['全部','All'], archive:['归档','Archived'], selectAll:['全选','Select all'], deleteSelected:['删除所选','Delete selected'],
  warning:['永久删除 {0} 条聊天记录？ 删除不可恢复!','Permanently delete {0} chats? Deletion cannot be undone!'],
  progress:['正在删除 {0}/{1}…','Deleting {0}/{1}…'], result:['已删除 {0} 条；失败或结果未知 {1} 条。','Deleted {0}; failed or unknown outcome: {1}.']
};
function t(key,...args){return messages[key][zh?0:1].replace(/\{(\d+)\}/g,(_,i)=>String(args[Number(i)]));}
module.exports={t,zh};
