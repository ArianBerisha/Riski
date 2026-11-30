// Conditional survival under repeated identical exposure, not a population forecast.
export function cumulative(probabilities,repetitions){
  if(!Number.isSafeInteger(repetitions)||repetitions<0)throw RangeError('repetitions');
  if(!probabilities.length)return null;
  if(probabilities.some(p=>!Number.isFinite(p)||p<0||p>1))throw RangeError('probability');
  if(!repetitions)return 0;
  const logSurvival=probabilities.reduce((s,p)=>s+Math.log1p(-p),0);
  return -Math.expm1(repetitions*logSurvival)||0;
}
export function project(endpoint,days,perWeek){
  if(!Number.isSafeInteger(days)||days<1||days>3650||!Number.isInteger(perWeek)||perWeek<1||perWeek>7)throw RangeError('schedule');
  if(!endpoint||!endpoint.covered.length)return [];
  const ps=endpoint.covered.map(x=>x.value),ci=endpoint.rateInterval;
  return Array.from({length:days+1},(_,day)=>{const repeats=Math.floor(day*perWeek/7),p=cumulative(ps,repeats),point={day,repeats,p};if(ci){const bound=rate=>rate&&repeats?-Math.expm1(-rate*ci.exposure*repeats):0;point.lower=bound(ci.lower);point.upper=bound(ci.upper)}return point});
}
