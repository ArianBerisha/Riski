// Editorial translations supply wording, never the order or identity of products.
export const products=Object.freeze(['plant','route']);
export function portfolioSections(sections){return products.map(key=>{const matches=sections.filter(s=>s.preview===key);if(matches.length!==1)throw Error('Missing or duplicate product: '+key);return matches[0]})}
export function visionAlias(href){const old=new URL(href),u=new URL('vision.html',old);u.search=old.search;const aliases={'#exposure':'#understand','#connections':'#represent','#scenarios':'#decide'};u.hash=aliases[old.hash]??old.hash;return u.href}
export function localized(path,base,lang){const u=new URL(path,base);if(u.origin!==new URL(base).origin){if(u.protocol!=='https:')throw Error('Unsafe external link');return u.href}u.searchParams.set('lang',lang);return u.href}
