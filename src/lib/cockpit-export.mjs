// Exports locaux, sans dépendance, sans stockage ni requête réseau.
const encoder = new TextEncoder();
export const encodeText = (/** @type {string} */ text) => encoder.encode(text);
export function slugify(/** @type {string} */ title) {
  return title.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80).replace(/-+$/g, '');
}
export function validDate(/** @type {string} */ value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const time = new Date(value + 'T00:00:00Z');
  return !Number.isNaN(time.getTime()) && time.toISOString().slice(0, 10) === value;
}
export function crc32(/** @type {Uint8Array} */ bytes) {
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc ^= byte;
    for (let n = 0; n < 8; n++) crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0);
  }
  return (crc ^ 0xffffffff) >>> 0;
}
/** ZIP non compressé (les photos WebP sont déjà compressées). Entrées locales, taille limitée.
 * @param {{name:string, bytes:Uint8Array}[]} entries
 * @returns {Uint8Array<ArrayBuffer>}
 */
export function makeZip(entries) {
  if (!entries.length || entries.length > 32) throw new Error('Dossier vide ou trop volumineux.');
  const seen = new Set();
  const records = entries.map(({name,bytes}) => {
    if (!/^[a-zA-Z0-9][a-zA-Z0-9._/-]*$/.test(name) || name.split('/').some(s => !s || s === '.' || s === '..') || seen.has(name)) throw new Error('Nom de fichier non autorisé.');
    seen.add(name);
    return {name: encoder.encode(name), bytes, crc:crc32(bytes), offset:0};
  });
  const localSize = records.reduce((sum,r) => sum + 30 + r.name.length + r.bytes.length,0);
  const centralSize = records.reduce((sum,r) => sum + 46 + r.name.length,0);
  if (localSize + centralSize > 24 * 1024 * 1024) throw new Error('Dossier trop volumineux.');
  const output = new Uint8Array(localSize + centralSize + 22);
  const view = new DataView(output.buffer);
  const u16 = (/** @type {number} */ p, /** @type {number} */ v) => view.setUint16(p,v,true);
  const u32 = (/** @type {number} */ p, /** @type {number} */ v) => view.setUint32(p,v,true);
  let p = 0;
  for (const r of records) {
    r.offset = p;
    u32(p,0x04034b50); u16(p+4,20); u16(p+6,0x800); u16(p+12,0x21);
    u32(p+14,r.crc); u32(p+18,r.bytes.length); u32(p+22,r.bytes.length); u16(p+26,r.name.length);
    output.set(r.name,p+30); output.set(r.bytes,p+30+r.name.length);
    p += 30+r.name.length+r.bytes.length;
  }
  for (const r of records) {
    u32(p,0x02014b50); u16(p+4,20); u16(p+6,20); u16(p+8,0x800); u16(p+14,0x21);
    u32(p+16,r.crc); u32(p+20,r.bytes.length); u32(p+24,r.bytes.length); u16(p+28,r.name.length); u32(p+42,r.offset);
    output.set(r.name,p+46); p += 46+r.name.length;
  }
  u32(p,0x06054b50); u16(p+8,records.length); u16(p+10,records.length); u32(p+12,centralSize); u32(p+16,localSize);
  return output;
}
