import {units,outcomes} from './reviewed.mjs';
// Candidate builder only. Selecting matched observations is not independent scientific review.
export function deriveCandidate(events,exposure){
 const scope=['modeId','geography','period','population','role','inclusion','territorialBasis'];
 for(const x of [events,exposure]){
  for(const key of [...scope,'id','sourceUrl','locator'])if(typeof x?.[key]!=='string'||!x[key].trim())throw Error('Missing '+key);
  if(!/^https:\/\//.test(x.sourceUrl))throw Error('Missing source URL');
 }
 for(const key of scope)if(events[key]!==exposure[key])throw Error('Scope mismatch: '+key);
 if(events.kind!=='observed-events'||!Number.isSafeInteger(events.count)||events.count<0||!Object.hasOwn(outcomes,events.outcome))throw Error('Invalid event observation');
 if(exposure.kind!=='measured-exposure'||!Number.isFinite(exposure.amount)||exposure.amount<=0||!units.includes(exposure.unit))throw Error('Invalid exposure');
 if(events.expectedUnit!==exposure.unit)throw Error('Unit mismatch');
 const estimate=events.count/exposure.amount;if(!Number.isFinite(estimate))throw Error('Rate overflow');
 return {status:'candidate',decision:'requires-review',...Object.fromEntries(scope.map(k=>[k,events[k]])),outcome:events.outcome,unit:exposure.unit,estimate,events:{...events},exposure:{...exposure},interval:null,zeroEvents:events.count===0};
}
