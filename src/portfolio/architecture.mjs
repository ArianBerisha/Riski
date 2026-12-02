export const products=Object.freeze(['plant','route']);
// Editors can add/remove ordinary chapters. Keep product priorities fixed in both languages.
export function portfolioSections(sections){const keys=new Set();for(const s of sections){if(!s.id||keys.has(s.id))throw Error('Missing or duplicate section id');keys.add(s.id)}return [...sections].sort((a,b)=>(products.includes(a.preview)?products.indexOf(a.preview):2)-(products.includes(b.preview)?products.indexOf(b.preview):2))}
export function visionAlias(href){const old=new URL(href),u=new URL('vision.html',old);u.search=old.search;const aliases={'#exposure':'#understand','#connections':'#represent','#scenarios':'#decide'};u.hash=aliases[old.hash]??old.hash;return u.href}
export function localized(path,base,lang){const u=new URL(path,base);if(u.origin!==new URL(base).origin){if(u.protocol!=='https:')throw Error('Unsafe external link');return u.href}u.searchParams.set('lang',lang);return u.href}
