'use strict';
// MBOA FLIX • Étape 01. Uniquement les modules de Node.js et le Git local.
const fs = require('node:fs');
const path = require('node:path');
const cp = require('node:child_process');
const crypto = require('node:crypto');
const readline = require('node:readline/promises');
const branch = 'develop/v2-integration';
const action = process.argv[2];
const sha = data => crypto.createHash('sha256').update(data).digest('hex');
const lf = b => b.toString('utf8').replace(/\r\n/g, '\n');
function check(cond, reason) { if (!cond) throw new Error(reason); }
function git(cwd, ...args) {
  const r = cp.spawnSync('git', ['--literal-pathspecs', ...args], {cwd, encoding:'utf8', windowsHide:true});
  if (r.error) throw new Error('Git introuvable ou dossier inaccessible. Vérifiez Git et le chemin du projet.');
  check(r.status === 0, r.stderr.trim() || 'Impossible de lire le dépôt Git.');
  return r.stdout.trim();
}
function detect(dir) {
  let p = path.resolve(dir);
  for (;;) {
    if (fs.existsSync(path.join(p,'.git'))) return fs.existsSync(path.join(p,'artifacts','mobile','app.json')) ? p : null;
    if (path.dirname(p) === p) return null;
    p = path.dirname(p);
  }
}
async function project() {
  let dir = process.argv[3] || detect(__dirname);
  if (!dir) {
    const input = readline.createInterface({input:process.stdin,output:process.stdout});
    try { dir = await input.question('Collez le chemin du dossier MBOAFLIXMOBILE puis appuyez sur Entrée\n> '); }
    finally { input.close(); }
  }
  dir = dir.trim().replace(/^"|"$/g,'');
  check(dir && fs.existsSync(dir), 'Dossier du projet introuvable.');
  return fs.realpathSync(git(path.resolve(dir),'rev-parse','--show-toplevel'));
}
function verifyBranch(root) {
  const active = git(root,'branch','--show-current');
  check(active === branch,'Branche actuelle '+(active || '(HEAD détachée)')+'. Ouvrez la branche '+branch+' du dépôt mobile.');
}
function regular(file) {
  const st = fs.lstatSync(file);
  check(st.isFile() && !st.isSymbolicLink() && st.nlink===1, 'Fichier non pris en charge '+file);
  return st;
}
function target(root, relative) {
  let cursor=root;
  for (const part of relative.split('/').slice(0,-1)) {
    cursor=path.join(cursor,part);
    const s=fs.lstatSync(cursor);
    check(s.isDirectory() && !s.isSymbolicLink(), 'Dossier inattendu '+cursor);
  }
  const file = path.join(root,relative);
  regular(file);
  return file;
}
function replace(file, expected, next) {
  const mode = regular(file).mode & 0o777;
  const tmp = path.join(path.dirname(file),'.mboa01-'+crypto.randomUUID()+'.tmp');
  try {
    fs.writeFileSync(tmp,next,{flag:'wx',mode});
    check(fs.readFileSync(tmp).equals(next), 'Copie incomplète '+file);
    check(fs.readFileSync(file).equals(expected), 'Modification simultanée détectée dans '+file);
    fs.renameSync(tmp,file);
  } finally { if(fs.existsSync(tmp)) fs.unlinkSync(tmp); }
}
function prepare(root, spec) {
  const list=[], conflicts=[];
  for (const obj of spec) {
    const file=target(root,obj.file);
    const old=fs.readFileSync(file);
    const src=lf(old);
    if (sha(src) === obj.fixed) continue;
    if (sha(src)!==obj.original || (/\r\n/.test(old.toString()) && /(^|[^\r])\n/.test(old.toString()))) {
      conflicts.push(obj.file); continue;
    }
    const lines=src.split('\n');
    for(const [i,n,values] of obj.edits) lines.splice(i,n,...values);
    check(sha(lines.join('\n'))===obj.fixed,'Données incorrectes pour '+obj.file);
    const next=Buffer.from(lines.join(old.includes('\r\n')?'\r\n':'\n'));
    list.push({relative:obj.file,file,old,next});
  }
  check(!conflicts.length, 'Version différente ou fichier déjà modifié. Aucun remplacement.\n'+conflicts.join('\n'));
  return list;
}
function indexEntries(root,list) {
  return git(root,'ls-files','--stage','--',...list.map(x=>x.relative));
}
function save(root, base, list) {
  const id = 'lot-'+Date.now()+'-'+crypto.randomUUID();
  const dir = path.join(base,id);
  fs.mkdirSync(dir);
  const items = list.map(({relative,old,next},i)=>{
    const name=path.join(dir,i+'.bak');
    fs.writeFileSync(name,old,{flag:'wx'});
    check(fs.readFileSync(name).equals(old),'Sauvegarde incomplète '+relative);
    return {relative,before:sha(old),after:sha(next)};
  });
  const data={items,index:indexEntries(root,list)};
  fs.writeFileSync(path.join(dir,'etat.json'),JSON.stringify(data,null,2),{flag:'wx'});
  const tmp=path.join(base,id+'.tmp');
  fs.writeFileSync(tmp,id,{flag:'wx'});
  fs.renameSync(tmp,path.join(base,'dernier.txt'));
  console.log('Sauvegarde locale vérifiée dans '+dir);
}
function restorePlan(root,base,spec) {
  const marker=path.join(base,'dernier.txt');
  check(fs.existsSync(marker),'Aucune installation sauvegardée par cette étape dans ce dépôt.');
  const id=fs.readFileSync(marker,'utf8');
  check(/^lot-\d+-[0-9a-f-]{36}$/.test(id),'Identifiant de sauvegarde incorrect.');
  const dir=path.join(base,id);
  const {items,index}=JSON.parse(fs.readFileSync(path.join(dir,'etat.json'),'utf8'));
  check(Array.isArray(items) && items.length>0 && items.length<=spec.length, 'Liste de sauvegarde invalide.');
  const out=[];
  for(const [i,info] of items.entries()) {
    const {relative,before,after}=info;
    const rule=spec.find(s=>s.file===relative);
    check(rule,'Chemin de sauvegarde inconnu.');
    const file=target(root,relative);
    const old=fs.readFileSync(file);
    const next=fs.readFileSync(path.join(dir,i+'.bak'));
    check(sha(next)===before && sha(lf(next))===rule.original,'Sauvegarde invalide '+relative);
    if(old.equals(next))continue;
    check(sha(old)===after && sha(lf(old))===rule.fixed,'Modifications ultérieures détectées. Restauration annulée pour protéger '+relative);
    out.push({file,relative,old,next});
  }
  if(out.length)check(indexEntries(root,items)===index,'Index Git modifié depuis la sauvegarde. Restauration annulée.');
  return out;
}
function writeAll(root, list) {
  verifyBranch(root);
  const written=[];
  try {
    for(const item of list) {
      replace(item.file,item.old,item.next);
      written.push(item);
      check(fs.readFileSync(item.file).equals(item.next),'Échec de vérification '+item.relative);
      console.log('  OK  '+item.relative);
    }
  } catch (error) {
    const failed=[];
    for(const item of written.reverse()) {
      try { replace(item.file,item.next,item.old); }
      catch { failed.push(item.relative); }
    }
    throw new Error(error.message+'\n'+(failed.length?'À vérifier manuellement dans la sauvegarde : '+failed.join(', '):'Les écritures effectuées ont été annulées.'));
  }
}
async function main() {
  console.log('\nMBOA FLIX V2  |  01  |  Compatibilité Expo et TypeScript\n');
  check(['install','rollback','verify'].includes(action),'Action inconnue.');
  const data=fs.readFileSync(path.join(__dirname,'modifications.json'));
  check(sha(data)==='c4af70409c7024db4fdf56a910afd086a5c0620445350b2f2fc83f612b27bebd','Archive incomplète ou modifiée. Recommencez l’extraction.');
  const spec=JSON.parse(data.toString());
  const root=await project();
  console.log('Projet  '+root);
  verifyBranch(root);
  const app=path.join(root,'artifacts','mobile');
  const pkg=JSON.parse(fs.readFileSync(path.join(app,'package.json'),'utf8').replace(/^\uFEFF/,''));
  const config=JSON.parse(fs.readFileSync(path.join(app,'app.json'),'utf8').replace(/^\uFEFF/,''));
  check(pkg.name==='@workspace/mobile' && config.expo?.android?.package==='com.kevinomgba.mobile','Ce dossier ne correspond pas à MBOA FLIX Mobile.');
  console.log('Branche '+branch+' • '+git(root,'rev-parse','--short','HEAD')+'\n');
  if(action==='verify'){
    const tsc=path.join(app,'node_modules','typescript','bin','tsc');
    check(fs.existsSync(tsc),'Dépendances absentes. Lancez pnpm install --frozen-lockfile à la racine du dépôt mobile.');
    console.log('Vérification TypeScript en cours…');
    const r=cp.spawnSync(process.execPath,[tsc,'-p','tsconfig.json','--noEmit'],{cwd:app,stdio:'inherit'});
    check(r.status===0,'Vérification TypeScript en échec. Conservez les messages ci-dessus.');
    console.log('\n[OK] Vérification TypeScript réussie.'); return;
  }
  const base=path.join(git(root,'rev-parse','--absolute-git-dir'),'mboaflix-etape-01');
  if(!fs.existsSync(base) && action==='install') fs.mkdirSync(base);
  check(fs.existsSync(base) && fs.lstatSync(base).isDirectory() && !fs.lstatSync(base).isSymbolicLink(),'Aucun dossier de sauvegarde utilisable.');
  const lock=path.join(base,'en-cours');
  check(!fs.existsSync(lock),'Une opération est déjà en cours. En cas d’interruption, consultez README.txt.');
  fs.mkdirSync(lock);
  try{
    const install=action==='install';
    const list=install?prepare(root,spec):restorePlan(root,base,spec);
    if(!list.length){console.log(install?'[OK] Correctif déjà présent. Aucun changement.':'[OK] Fichiers déjà restaurés. Aucun changement.');return;}
    if(install) {
      const files=list.map(x=>x.relative);
      check(git(root,'ls-files','--',...files).split('\n').length===files.length,'Certains fichiers ne sont pas suivis par Git.');
      check(!git(root,'diff','--cached','--name-only','--',...files),'Des fichiers concernés sont déjà dans l’index Git. Aucun remplacement.');
      save(root,base,list);
    }
    writeAll(root,list);
    console.log('\n[OK] '+list.length+' fichier(s) '+(install?'mis à jour. Lancez VERIFIER.bat pour contrôler TypeScript.':'restauré(s).'));
  } finally {fs.rmdirSync(lock);}
}
main().catch(err=>{console.error('\n[ARRÊT] '+err.message);process.exitCode=1;});
