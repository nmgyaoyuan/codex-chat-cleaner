const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
const {spawn}=require('node:child_process');
// Lock files persist after release: test the OS lock, never infer occupancy from existence.
module.exports=async function writerLocks(ids){
  if(process.platform!=='win32')return new Set();
  const root=path.join(process.env.CODEX_HOME||path.join(os.homedir(),'.codex'),'thread-writer-locks');
  const paths=ids.filter(id=>/^[a-f0-9-]{36}$/i.test(id)).map(id=>({id,path:path.join(root,id+'.lock')})).filter(x=>fs.existsSync(x.path));
  if(!paths.length)return new Set();
  const script=`$ErrorActionPreference='Stop';$items=[Console]::In.ReadToEnd()|ConvertFrom-Json;foreach($item in $items){$stream=$null;try{$stream=[System.IO.File]::Open($item.path,[System.IO.FileMode]::Open,[System.IO.FileAccess]::ReadWrite,[System.IO.FileShare]::ReadWrite);try{$stream.Lock(0,1);$stream.Unlock(0,1)}catch [System.IO.IOException]{if(($_.Exception.HResult -band 65535) -eq 33){[Console]::WriteLine($item.id)}else{throw}}}catch [System.IO.FileNotFoundException]{}finally{if($stream){$stream.Dispose()}}}`;
  return new Promise((resolve,reject)=>{const child=spawn('powershell.exe',['-NoProfile','-NonInteractive','-EncodedCommand',Buffer.from(script,'utf16le').toString('base64')],{windowsHide:true});let output='',error='';const timer=setTimeout(()=>{child.kill();reject(Error('Writer lock check timed out'));},10000);child.stdout.on('data',x=>output+=x);child.stderr.on('data',x=>error+=x);child.on('error',e=>{clearTimeout(timer);reject(e)});child.on('exit',code=>{clearTimeout(timer);if(code!==0)reject(Error(error.trim()||'Writer lock check failed'));else resolve(new Set(output.trim().split(/\s+/).filter(Boolean)))});child.stdin.on('error',()=>{});child.stdin.end(JSON.stringify(paths));});
};
