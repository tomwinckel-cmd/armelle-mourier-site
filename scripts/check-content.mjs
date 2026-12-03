// Validation du canal contenu. Ne charge aucun module éditable ni dépendance npm.
import { execFileSync } from 'node:child_process';
import { readFileSync, lstatSync, existsSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const recordPath = /^src\/data\/(artworks|exhibitions)\/[a-z0-9][a-z0-9-]{0,119}\.json$/;
const textPath = /^src\/content\/textes\/(accueil|oeuvres|biographie|demarche|bleu-cendres)\.json$/;
const appearancePath = 'src/data/settings/appearance.json';
const mediaPath = /^public\/uploads\/(?:oeuvres\/)?[a-z0-9][a-z0-9._-]{0,159}\.(?:jpg|jpeg|png|webp)$/i;
export function isAllowedPath(path) {
  return typeof path === 'string' && !path.includes('..') && (recordPath.test(path) || textPath.test(path) || path === appearancePath || mediaPath.test(path));
}
export function imageKind(bytes) {
  if (bytes.length < 12) return '';
  if (bytes[0]===255 && bytes[1]===216 && bytes[2]===255) return 'jpeg';
  if ([137,80,78,71,13,10,26,10].every((v,i)=>bytes[i]===v)) return 'png';
  if (bytes.subarray(0,4).toString('ascii')==='RIFF' && bytes.subarray(8,12).toString('ascii')==='WEBP') return 'webp';
  return '';
}
export function safeMedia(value) {
  return typeof value==='string' && mediaPath.test('public'+value) && !value.includes('..');
}
const nonempty = s => typeof s === 'string' && s.trim().length > 0;
const date = v => typeof v==='string' && /^\d{4}-\d{2}(?:-\d{2})?$/.test(v) && (()=>{const s=v.length===7?v+'-01':v;const d=new Date(s+'T00:00:00Z');return !Number.isNaN(d.getTime())&&d.toISOString().slice(0,10)===s;})();
const slug = v => typeof v==='string' && /^[a-z0-9][a-z0-9-]{0,119}$/.test(v);
function ensureMedia(value, context, checkFile) {
  if (!safeMedia(value)) throw new Error(context+': chemin de photo non autorisé (versions web locales uniquement).');
  if (checkFile && !existsSync('public'+value)) throw new Error(context+': photographie absente du dépôt.');
}
function checkLinks(value,path) {
  if (!value || typeof value!=='object') return;
  for (const [k,v] of Object.entries(value)) {
    if (k==='href' && v && (typeof v!=='string' || !/^\/(?!\/)[a-zA-Z0-9/_#?=&.%+-]*$/.test(v) || v.includes('..'))) throw new Error(path+': lien interne non autorisé.');
    if (k==='publisherUrl' && v) { let u; try{u=new URL(v);}catch{} if(!u||u.protocol!=='https:')throw new Error(path+': lien éditeur non HTTPS.'); }
    checkLinks(v,path);
  }
}
export function validateRecord(path, data, checkFile=true) {
  if (!data || typeof data!=='object' || Array.isArray(data)) throw new Error(path+': objet JSON attendu.');
  if(path === appearancePath){
    if(Object.keys(data).some(k=>!['preset','signature','density','texture'].includes(k))||!['bleu-cendres','galerie-claire','terre-lumiere'].includes(data.preset)||!['serif-italic','serif-upright'].includes(data.signature)||!['standard','spacious'].includes(data.density)||typeof data.texture!=='boolean')throw new Error('Choix d’apparence non autorisés.');
  } else if (recordPath.test(path)) {
    if (!nonempty(data.title)) throw new Error(path+': titre manquant.');
    if (data.id && !slug(data.id)) throw new Error(path+': identifiant invalide.');
    if(path.includes('/artworks/')){
      if(data.visible!==undefined && typeof data.visible!=='boolean')throw new Error(path+': visibilité invalide.');
      if(data.slug && !slug(data.slug))throw new Error(path+': identifiant URL invalide.');
      if(data.slug && path.split('/').at(-1)!==data.slug+'.json')throw new Error(path+': identifiant URL différent du fichier.');
      if(!['available','reserved','sold','on-request'].includes(data.status))throw new Error(path+': disponibilité invalide.');
      if(data.image){ensureMedia(data.image,path,checkFile);if(!nonempty(data.alt))throw new Error(path+': description de la photo obligatoire.');}
      if(data.images!==undefined){if(!Array.isArray(data.images))throw new Error(path+': liste de photos invalide.');for(const image of data.images)ensureMedia(image,path,checkFile);}
      if(data.videoUrl){let u;try{u=new URL(data.videoUrl);}catch{}if(!u||u.protocol!=='https:')throw new Error(path+': vidéo non HTTPS.');}
      if(data.price && typeof data.price!=='string')throw new Error(path+': prix à saisir en texte (TTC).');
    }else{
      if(!date(data.startDate))throw new Error(path+': date de début invalide.');
      if(data.endDate && (!date(data.endDate)||data.endDate.slice(0,7)<data.startDate.slice(0,7)||(data.endDate.length===10&&data.startDate.length===10&&data.endDate<data.startDate)))throw new Error(path+': date de fin invalide.');
      if(data.type&&!['solo','group','residence','performance','event'].includes(data.type))throw new Error(path+': type de rencontre invalide.');
    }
  }else if(textPath.test(path)){
    for(const [key,alt] of [['portrait','portraitAlt'],['cover','coverAlt']]){
      if(data[key]){ensureMedia(data[key],path,checkFile);if(!nonempty(data[alt]))throw new Error(path+': description de la photo obligatoire.');}
    }
    checkLinks(data,path);
  }else throw new Error('Fichier JSON non autorisé : '+path);
}
function validateFile(path) {
  if (!isAllowedPath(path)) throw new Error('Modification hors périmètre contenu : '+path);
  const stat=lstatSync(path);
  if (!stat.isFile() || stat.isSymbolicLink())throw new Error('Fichier non ordinaire : '+path);
  // Vérifie aussi les répertoires parents (pas de lien symbolique).
  const parts=path.split('/');
  for(let i=1;i<parts.length;i++){const p=parts.slice(0,i).join('/');if(lstatSync(p).isSymbolicLink())throw new Error('Répertoire non autorisé : '+p);}
  if(path.endsWith('.json')){
    if(stat.size>256*1024)throw new Error('Fichier JSON trop volumineux : '+path);
    validateRecord(path,JSON.parse(readFileSync(path,'utf8')));
  }else{
    if(stat.size>2*1024*1024)throw new Error('Photo web trop volumineuse : '+path);
    const kind=imageKind(readFileSync(path));const ext=path.split('.').at(-1).toLowerCase();
    if(!kind || (kind==='jpeg'?!['jpg','jpeg'].includes(ext):ext!==kind))throw new Error('Format d’image invalide : '+path);
  }
}
function main() {
  const base=process.argv[2]??'origin/main';
  if(!/^(?:origin\/main|[0-9a-f]{40})$/.test(base))throw new Error('Base Git non autorisée.');
  const result=execFileSync('git',['diff','--name-status','--no-renames','-z',base+'...HEAD'],{encoding:'utf8'}).split('\0').filter(Boolean);
  for(let i=0;i<result.length;i+=2){
    const status=result[i],path=result[i+1];
    if(!['A','M'].includes(status))throw new Error('Suppression, déplacement ou changement de type : revue technique requise ('+path+').');
    validateFile(path);
  }
  console.log('Contrôle contenu réussi : '+result.length/2+' fichier(s) modifié(s). Revue humaine nécessaire.');
}
if(process.argv[1] && import.meta.url===pathToFileURL(resolve(process.argv[1])).href){try{main();}catch(e){console.error(e.message);process.exitCode=1;}}
