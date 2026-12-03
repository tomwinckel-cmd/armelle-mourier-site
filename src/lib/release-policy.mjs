// Même politique de complétude pour le cockpit et la garde Vercel.
// Le drapeau est une décision humaine ; ce test ne certifie pas la conformité juridique.
export function canRelease(/** @type {unknown} */ raw) {
  if(!raw||typeof raw!=='object')return false;
  const settings=/** @type {{email?:unknown,legal?:Record<string,unknown>}} */(raw);
  const legal=settings.legal;
  if(!legal||legal.releaseReviewed!==true)return false;
  const fields=['address','status','phone','publicationDirector','privacyRetention','privacyTransfers','privacyRecipients'];
  return typeof settings.email==='string'&&/^[^\s@?&#]+@[^\s@?&#]+\.[^\s@?&#]+$/.test(settings.email.trim())&&fields.every(key=>typeof legal[key]==='string'&&String(legal[key]).trim().length>0);
}
