import {assess} from '../mobility/model.mjs';
export function analyze(parts,params,d){
  const known=[],missing=[],km={urban:0,rural:0,motorway:0,unknown:0};
  for(const [i,p] of parts.entries()){
    if(!Object.hasOwn(km,p.road)||!Number.isFinite(p.km)||p.km<0)throw RangeError('segment');
    km[p.road]+=p.km;
    if(p.road==='unknown'){missing.push(i);continue}
    known.push({...params,id:String(i),mode:'car',road:p.road,n:p.km});
  }
  const day=assess(known,d),death=day.endpoints?.death;
  return {km,missing,status:!parts.length?'empty':!death?'unknown':missing.length?'partial':'estimated',
    value:death?.totalValue,contributions:new Map(death?.covered.map(x=>[Number(x.id),x.value])??[])};
}
