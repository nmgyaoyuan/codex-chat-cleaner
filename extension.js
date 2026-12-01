const { zh } = require('./i18n');
﻿const vscode = require('vscode');
const { spawn } = require('node:child_process');
const readline = require('node:readline');
const fs = require('node:fs');
const path = require('node:path');

class Client {
  constructor(executable, cwd) {
    this.pending = new Map(); this.sequence = 0;
    this.process = spawn(executable, ['app-server', '--stdio'], { cwd, windowsHide: true, stdio: ['pipe', 'pipe', 'pipe'] });
    this.process.stderr.on('data', () => {});
    const fail = error => { this.dead = error; for (const item of this.pending.values()) item.reject(error); this.pending.clear(); };
    this.process.on('error', fail);
    this.process.on('exit', code => fail(new Error(zh ? `Codex app-server 已退出 (${code})` : `Codex app-server exited (${code})`)));
    this.process.stdin.on('error', fail);
    readline.createInterface({ input: this.process.stdout }).on('line', line => {
      let message; try { message = JSON.parse(line); } catch { return; }
      if (message.method && message.id !== undefined) {
        this.process.stdin.write(JSON.stringify({ id: message.id, error: { code: -32601, message: 'Unsupported client request' } }) + '\n'); return;
      }
      const item = this.pending.get(message.id);
      if (!item) return;
      this.pending.delete(message.id);
      if (message.error) item.reject(new Error(message.error.message)); else item.resolve(message.result);
    });
  }
  request(method, params) {
    if (this.dead) return Promise.reject(this.dead);
    return new Promise((resolve, reject) => {
      const id = ++this.sequence;
      const timer = setTimeout(() => { this.pending.delete(id); reject(new Error(zh ? `${method} 超时；删除结果可能已生效，请等待列表自动更新后确认。` : `${method} timed out. Deletion may have succeeded; wait for the list to update before retrying.`)); }, 60000);
      this.pending.set(id, { resolve: value => { clearTimeout(timer); resolve(value); }, reject: error => { clearTimeout(timer); reject(error); } });
      this.process.stdin.write(JSON.stringify({ id, method, params }) + '\n');
    });
  }
  async initialize() {
    await this.request('initialize', { clientInfo: { name: 'codex_project_history_delete', version: '0.1.1' }, capabilities: { experimentalApi: true } });
    this.process.stdin.write(JSON.stringify({ method: 'initialized' }) + '\n');
  }
  dispose() { this.process.kill(); }
}
function executable() {
  const configured = vscode.workspace.getConfiguration('codexHistory').get('executablePath');
  if (configured) return configured;
  const extension = vscode.extensions.getExtension('openai.chatgpt');
  if (extension) {
    const platform = { win32: 'windows', darwin: 'darwin', linux: 'linux' }[process.platform];
    const arch = process.arch === 'x64' ? 'x86_64' : process.arch === 'arm64' ? 'aarch64' : process.arch;
    const candidate = path.join(extension.extensionPath, 'bin', `${platform}-${arch}`, process.platform === 'win32' ? 'codex.exe' : 'codex');
    if (fs.existsSync(candidate)) return candidate;
  }
  return 'codex';
}
exports.activate = context => {
  const HistoryTree = require('./historyTree');
  const provider = new HistoryTree(Client, executable);
  context.subscriptions.push(provider,
    vscode.window.registerWebviewViewProvider('codexHistory.nativeHistory',new (require('./historyPanel'))(provider),{webviewOptions:{retainContextWhenHidden:true}}),
    vscode.commands.registerCommand('codexHistory.delete',()=>vscode.commands.executeCommand('codexHistory.nativeHistory.focus')),
    vscode.commands.registerCommand('codexHistory.filter',()=>provider.chooseFilter()),
    vscode.commands.registerCommand('codexHistory.selectAll',()=>provider.selectAll()),
    vscode.commands.registerCommand('codexHistory.deleteSelected',()=>provider.deleteSelected()));
  let last;
  const sync=async()=>{const active=!!vscode.extensions.getExtension('openai.chatgpt')?.isActive;if(active===last)return;last=active;await vscode.commands.executeCommand('setContext','codexHistory.codexActive',active);if(active)provider.refresh();};
  sync();const timer=setInterval(sync,1000);
  context.subscriptions.push(vscode.extensions.onDidChange(sync),{dispose:()=>clearInterval(timer)});
};
