// Tab-scoped synthetic evidence only. No raw plant historian or persistent user profile.
const key='riski-ii-synthetic-history/1';
export function recent(){try{const x=JSON.parse(sessionStorage.getItem(key)??'[]');return Array.isArray(x)?x.filter(v=>v?.context?.provenance==='synthetic-solver'&&v.result?.provenance==='synthetic-solver').slice(0,12):[]}catch{return []}}
export function remember(result,context,mode){const row={at:new Date().toISOString(),mode,result,context};if(result.provenance==='synthetic-solver'&&context.provenance==='synthetic-solver'){try{sessionStorage.setItem(key,JSON.stringify([row,...recent()].slice(0,12)))}catch{}}return row}
