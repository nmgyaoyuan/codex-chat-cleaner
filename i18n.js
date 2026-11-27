const vscode = require('vscode');
const zh = vscode.env.language.toLowerCase().startsWith('zh');
const messages = {
  syncHint:['删除记录后，需重启系统才能同步 Codex 插件显示的记录。','After deleting records, restart the system to sync the history displayed in Codex.'],
  history:['历史记录','History'], selected:['已选 ','Selected '], archived:['已归档','Archived'], unarchived:['未归档','Unarchived'],
  untitled:['无标题','Untitled'], duplicate:['重复分页游标','Repeated pagination cursor'], openProject:['请打开项目文件夹。','Open a project folder.'],
  host:['请在项目所在扩展宿主中运行。','Run in the extension host where the project is located.'], empty:['当前项目没有聊天历史。','No chat history for this project.'],
  changed:['项目已变化，正在刷新列表，请重新选择。','The project changed. Refreshing the list; select records again.'], busy:['另一个窗口正在删除会话，请稍后刷新。','Deletion is already in progress. Please wait.'],
  cancelled:['已取消删除。','Deletion cancelled.'], changedCancel:['项目已变化，已取消删除。','The project changed. Deletion cancelled.'], deleting:['正在删除...','Deleting...'],
  failed:['操作失败：','Operation failed: '], restart:['请重新启动 VS Code，Codex 插件中的历史记录才能同步更新。','Restart VS Code to sync the history shown in the Codex extension.'],
  confirm:['确认删除','Confirm deletion'], wait:['请稍候','Please wait'], cancel:['取消','Cancel'], permanent:['永久删除','Delete permanently'],
  status:['状态','Status'], all:['全部','All'], archive:['归档','Archived'], selectAll:['全选','Select all'], deleteSelected:['删除所选','Delete selected'],
  warning:['永久删除 {0} 条聊天记录？ 删除不可恢复!','Permanently delete {0} chats? Deletion cannot be undone!'],
  progress:['正在删除 {0}/{1}…','Deleting {0}/{1}…'], result:['已删除 {0} 条；失败或结果未知 {1} 条。','Deleted {0}; failed or unknown outcome: {1}.']
};
function t(key,...args){return messages[key][zh?0:1].replace(/\{(\d+)\}/g,(_,i)=>String(args[Number(i)]));}
module.exports={t,zh};
