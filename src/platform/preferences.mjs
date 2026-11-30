// Only UI language is retained. Routing addresses never enter browser storage.
export function language(query, storage) {
  const requested=new URLSearchParams(query).get('lang');
  if(requested==='en'||requested==='de'){
    try{storage?.setItem('riski.platform.lang',requested)}catch{}
    return requested;
  }
  try{return storage?.getItem('riski.platform.lang')==='en'?'en':'de'}catch{return 'de'}
}
