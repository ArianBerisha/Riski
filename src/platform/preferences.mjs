// Only UI language is retained. Routing addresses never enter browser storage.
export function language(query, storage) {
  const requested=new URLSearchParams(query).get('lang');
  if(requested==='en'||requested==='de'){
    try{storage?.setItem('riski.platform.lang',requested)}catch{}
    return requested;
  }
  try{const current=storage?.getItem('riski.platform.lang');if(current==='de'||current==='en')return current}catch{}
  // Read through the former Classic preference only for a direct, unqualified Mobility entry.
  try{if(globalThis.location?.pathname.endsWith('/mobility.html')){const old=globalThis.localStorage?.getItem('r8l');if(old==='en'||old==='de')return old}}catch{}
  return 'de';
}
