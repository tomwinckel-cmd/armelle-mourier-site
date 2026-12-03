import test from 'node:test';
import assert from 'node:assert/strict';
import { crc32, encodeText, makeZip, slugify, validDate } from '../src/lib/cockpit-export.mjs';
import { canRelease } from '../src/lib/release-policy.mjs';
import { imageKind,isAllowedPath,safeMedia,validateRecord } from '../scripts/check-content.mjs';

test('identifiants sans accents et dates réelles',()=>{
  assert.equal(slugify("L’Or Bleu"),'l-or-bleu');
  assert.equal(slugify('Été à Collioure'),'ete-a-collioure');
  assert.equal(slugify('💙'),'');
  assert.equal(validDate('2028-02-29'),true);
  assert.equal(validDate('2026-02-29'),false);
});
test('archive ZIP : en-têtes, répertoire central, CRC et contenu exact',()=>{
  const text=encodeText('Bonjour Armelle — été');
  const bytes=makeZip([{name:'src/data/artworks/test.json',bytes:text},{name:'LIRE-MOI.txt',bytes:encodeText('Aide')}]);
  const v=new DataView(bytes.buffer);
  assert.equal(crc32(encodeText('123456789')),0xcbf43926);
  assert.equal(v.getUint32(0,true),0x04034b50);
  assert.equal(v.getUint32(14,true),crc32(text));
  const len=v.getUint16(26,true);
  assert.equal(new TextDecoder().decode(bytes.slice(30,30+len)),'src/data/artworks/test.json');
  assert.deepEqual(bytes.slice(30+len,30+len+text.length),text);
  const end=bytes.length-22;
  assert.equal(v.getUint32(end,true),0x06054b50);
  assert.equal(v.getUint16(end+10,true),2);
  assert.equal(v.getUint32(v.getUint32(end+16,true),true),0x02014b50);
});
test('archive refuse traversée de chemin, doublon et chemins absolus',()=>{
  for(const name of ['../test','/test','a/../x','a//x','a\\x'])assert.throws(()=>makeZip([{name,bytes:encodeText('x')}]));
  assert.throws(()=>makeZip([{name:'a',bytes:encodeText('x')},{name:'a',bytes:encodeText('y')}]));
});
test('canal contenu : aucun code, secret, réglage légal ni SVG',()=>{
  for(const path of ['.github/workflows/validation.yml','src/layouts/Base.astro','src/data/settings/site.json','package.json','public/uploads/x.svg','public/uploads/x.html','public/uploads/../x.jpg'])assert.equal(isAllowedPath(path),false);
  for(const path of ['src/data/artworks/test.json','src/data/exhibitions/2026-12-03-test.json','src/content/textes/accueil.json','public/uploads/oeuvres/test.webp'])assert.equal(isAllowedPath(path),true);
  assert.equal(safeMedia('https://example.com/image.jpg'),false);
  assert.equal(safeMedia('/uploads/oeuvres/photo.webp'),true);
});
test('détection de format : pas de HTML ou SVG déguisé en JPEG',()=>{
  assert.equal(imageKind(Buffer.from('<svg></svg>!')),'');
  assert.equal(imageKind(Buffer.from([255,216,255,1,2,3,4,5,6,7,8,9])),'jpeg');
  assert.equal(imageKind(Buffer.from('RIFF0000WEBP0000')),'webp');
});
test('validation des œuvres, photos, dates et liens',()=>{
  const p='src/data/artworks/test.json';
  assert.doesNotThrow(()=>validateRecord(p,{title:'Test',slug:'test',status:'on-request',image:''},false));
  for(const a of [{title:'',status:'available'},{title:'Test',status:'unknown'},{title:'Test',status:'available',slug:'../x'},{title:'Test',status:'available',image:'/uploads/test.jpg'},{title:'Test',status:'available',image:'https://example.com/test.jpg',alt:'Photo'}])assert.throws(()=>validateRecord(p,a,false));
  assert.throws(()=>validateRecord('src/data/exhibitions/test.json',{title:'Date',startDate:'2026-02-29'},false));
  assert.throws(()=>validateRecord('src/content/textes/accueil.json',{links:[{href:'javascript:alert(1)'}]},false));
});
test('publication Vercel : refus par défaut et complétude requise',()=>{
  assert.equal(canRelease(undefined),false);
  const legal={address:'A',status:'S',phone:'P',publicationDirector:'D',privacyRetention:'R',privacyTransfers:'T',privacyRecipients:'F',releaseReviewed:true};
  assert.equal(canRelease({email:'contact@example.com',legal}),true);
  assert.equal(canRelease({email:'contact@example.com',legal:{...legal,releaseReviewed:false}}),false);
  assert.equal(canRelease({email:'contact@example.com',legal:{...legal,privacyTransfers:' '}}),false);
  assert.equal(canRelease({email:'invalid',legal}),false);
});

import { palettes, normalizeAppearance, isPublicArtwork, atelierHelp, parseDimensions } from '../src/lib/studio-options.mjs';
test('masquage réversible et rétrocompatible',()=>{
  assert.equal(isPublicArtwork({title:'Original'}),true);
  assert.equal(isPublicArtwork({visible:false}),false);
  assert.equal(isPublicArtwork({visible:true}),true);
  assert.throws(()=>validateRecord('src/data/artworks/test.json',{title:'Test',status:'on-request',visible:'false'},false));
});
test('apparence : uniquement des choix prédéfinis',()=>{
  const path='src/data/settings/appearance.json';
  assert.equal(isAllowedPath(path),true);
  assert.equal(isAllowedPath('src/data/settings/site.json'),false);
  assert.equal(normalizeAppearance({preset:'__proto__',signature:'evil',density:'script',texture:false}).preset,'bleu-cendres');
  assert.equal(normalizeAppearance({preset:'galerie-claire',density:'spacious'}).density,'spacious');
  assert.doesNotThrow(()=>validateRecord(path,normalizeAppearance({preset:'terre-lumiere'}),false));
  assert.throws(()=>validateRecord(path,{...normalizeAppearance({}),css:'body{display:none}'},false));
  assert.equal(Object.keys(palettes).length,3);
});
test('guide local : routes autorisées et refus d’inventer',()=>{
  assert.equal(atelierHelp('Comment enlever une œuvre ?').target,'#atelier-oeuvres');
  assert.equal(atelierHelp('Changer les couleurs').target,'#atelier-ambiance');
  assert.equal(atelierHelp('Voir une toile dans ma pièce').target,'/atelier-virtuel');
  assert.equal(atelierHelp('Publier mon site').target,'#atelier-publication');
  assert.equal(atelierHelp('Quoi de neuf sur Mars ?').title,'Je peux vous guider');
});
test('formats physiques : dimensions réelles ou inconnues, pas d’invention',()=>{
  assert.deepEqual(parseDimensions('50 × 100 cm'),{height:50,width:100});
  assert.deepEqual(parseDimensions('2,5 m × 1,10 m'),{height:250,width:110.00000000000001});
  assert.deepEqual(parseDimensions('1 m × 50 cm'),{height:100,width:50});
  for(const s of ['','24 × 30','-20 × 30 cm','0 × 100 cm','999 × 100 cm','format libre'])assert.equal(parseDimensions(s),null);
});
