export function project(domain,model,inputs,horizon,cases){
  if(![30,90,365].includes(horizon)||!cases.length||cases[0].id!=='baseline'||new Set(cases.map(s=>s.id)).size!==cases.length)throw RangeError('scenario contract');
  return {schema:'riski-scenarios/1',kind:'deterministic',domain,model,inputs:structuredClone(inputs),horizon,step:'day',
    scenarios:cases.map(({id,assumptions,step})=>{
      let prev=null;const points=[];
      for(let day=0;day<=horizon;day++){
        const values=step(day,prev);
        for(const v of Object.values(values))if(typeof v==='number'&&!Number.isFinite(v))throw RangeError('non-finite output');
        points.push({day,values});prev=values;
      }
      return {id,assumptions,points};
    })};
}
export function payload(report,metric,active,day,units){
  return JSON.stringify({...report,inspection:{metric,units,day,active:[...active]}},null,2);
}
