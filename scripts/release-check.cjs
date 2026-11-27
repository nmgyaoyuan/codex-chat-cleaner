const fs=require('node:fs');
const m=JSON.parse(fs.readFileSync('package.json','utf8'));
const issues=[];
if(!m.publisher||m.publisher==='local-tools')issues.push('Confirm and set the real Marketplace publisher ID.');
if(!m.author)issues.push('Set the confirmed author.');
if(!m.license||!fs.existsSync('LICENSE'))issues.push('Confirm the license and add LICENSE.');
if(!m.icon||!fs.existsSync(m.icon))issues.push('Add the Marketplace PNG icon.');
if(issues.length){process.stderr.write(issues.map(x=>'- '+x).join('\n')+'\n');process.exitCode=1;}else console.log('Release metadata checks passed. Complete the manual checklist in RELEASE.md before publishing.');
