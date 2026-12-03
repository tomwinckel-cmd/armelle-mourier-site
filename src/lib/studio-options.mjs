// Choix limités et vérifiables. Aucun code saisi par l'artiste.
export const palettes = Object.freeze({
  'bleu-cendres': {label:'Bleu Cendres',paper:'#F4EFE3',paperRaw:'#E7DECB',white:'#FBF9F3',blueDeep:'#15223B',bluePigment:'#2B4C92',ochreGold:'#A2762E',ashBlue:'#4E5967'},
  'galerie-claire': {label:'Galerie claire',paper:'#FAF8F3',paperRaw:'#EEECE5',white:'#FFFFFF',blueDeep:'#25343C',bluePigment:'#31526D',ochreGold:'#84632D',ashBlue:'#505C63'},
  'terre-lumiere': {label:'Terre & lumière',paper:'#F5EBDD',paperRaw:'#E9D9C6',white:'#FCF7EF',blueDeep:'#382B28',bluePigment:'#355D70',ochreGold:'#936427',ashBlue:'#62574D'}
});
export const defaultAppearance = Object.freeze({preset:'bleu-cendres',signature:'serif-italic',density:'standard',texture:true});
/** @param {unknown} raw */
export function normalizeAppearance(raw){
  const v=raw && typeof raw==='object' ? /** @type {Record<string,unknown>} */ (raw) : {};
  return {
    preset:typeof v.preset==='string' && Object.hasOwn(palettes,v.preset) ? /** @type {keyof typeof palettes} */ (v.preset) : 'bleu-cendres',
    signature:v.signature==='serif-upright'?'serif-upright':'serif-italic',
    density:v.density==='spacious'?'spacious':'standard',
    texture:v.texture!==false
  };
}
/** @param {unknown} record */
export function isPublicArtwork(record){
  return !!record && typeof record==='object' && /** @type {{visible?:unknown}} */(record).visible!==false;
}
/** @param {string} question */
export function atelierHelp(question){
  const q=question.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
  const answers=[
    {match:/masqu|retir|cach|enlev|supprim|remett|restaur|reaffich|visibil/,title:'Afficher ou masquer une œuvre',text:'Choisissez une œuvre dans Mes œuvres, puis affichez ou masquez-la. La fiche est conservée ; le dossier à transmettre applique ce changement après validation. Masquer ne retire pas les anciennes photos du dépôt public.',target:'#atelier-oeuvres'},
    {match:/vend|vente|reserv|disponib|prix|tarif/,title:'Disponibilité et prix',text:'Ouvrez une fiche existante, changez sa disponibilité ou son prix TTC confirmé. Vendue ne signifie pas masquée : vous pouvez conserver une œuvre vendue dans votre galerie.',target:'#atelier-oeuvres'},
    {match:/3d|virtuel|salon|piece|mur|accroch|realite/,title:'Essayer un accrochage',text:'L’atelier virtuel permet de comparer le format d’une toile à un mur et de changer l’angle de vue. Les dimensions doivent être confirmées. La photo de votre pièce reste sur votre appareil.',target:'/atelier-virtuel'},
    {match:/design|ambiance|couleur|theme|style|police|apparence/,title:'Choisir une ambiance',text:'Dans Mon ambiance, essayez une palette, une signature et une galerie plus aérée. Revenez à l’apparence actuelle à tout moment. Seul un dossier validé modifie le site.',target:'#atelier-ambiance'},
    {match:/expos|evenement|date|rencontre/,title:'Préparer une exposition',text:'Indiquez le titre, la date de début et, si vous le connaissez, le lieu. Le dossier sera vérifié avant d’être intégré.',target:'#atelier-expos'},
    {match:/jurid|legal|secur|droit|confident|publ|enreg|zip|dossier|connect|compte|mot de passe/,title:'Publier en confiance',text:'Préparez un dossier, transmettez-le au responsable du site, puis validez la prévisualisation. La mise en ligne reste soumise à la revue juridique et de sécurité. Ne transmettez aucun mot de passe ici.',target:'#atelier-publication'},
    {match:/photo|image|toile|tableau|oeuvre|ajout/,title:'Préparer une œuvre',text:'Dans Mes œuvres, choisissez une fiche ou créez-en une. Ajoutez une photo dont vous détenez les droits, son titre, ses dimensions et une description. Téléchargez le dossier ; l’original reste sur votre appareil.',target:'#atelier-oeuvres'},
    {match:/texte|bio|intro|ecrire|corrig|mot/,title:'Actualiser un texte',text:'Choisissez la page dans Mes textes et modifiez son introduction. Relisez-la : aucune IA ne publie de texte à votre place.',target:'#atelier-textes'}
  ];
  const found=answers.find(a=>a.match.test(q));
  return found?{title:found.title,text:found.text,target:found.target}:{title:'Je peux vous guider',text:'Je suis un guide local, sans IA générative. Essayez : masquer une œuvre, ajouter une photo, modifier un prix, changer les couleurs, préparer une exposition, modifier un texte ou publier.',target:'#atelier-oeuvres'};
}
/** Format H × L, en cm ou m. Rien n'est déduit si les unités manquent.
 * @param {unknown} raw
 */
export function parseDimensions(raw){
  if(typeof raw!=='string')return null;
  const m=raw.trim().match(/^(\d+(?:[,.]\d+)?)\s*(cm|m)?\s*[x×]\s*(\d+(?:[,.]\d+)?)\s*(cm|m)$/i);
  if(!m)return null;
  const h=Number(m[1].replace(',','.'))*((m[2]||m[4]).toLowerCase()==='m'?100:1);
  const w=Number(m[3].replace(',','.'))*(m[4].toLowerCase()==='m'?100:1);
  if(!Number.isFinite(h)||!Number.isFinite(w)||h<1||w<1||h>600||w>600)return null;
  return {height:h,width:w};
}
