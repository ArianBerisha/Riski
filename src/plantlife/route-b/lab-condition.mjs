// Dimensionless teaching indices. No plant measurements, calendar dates or failure probabilities.
const definitions={
  capacity:['capacity','Kapazität','Capacity',.54,.72,.18],
  stack:['stack','Stackleistung','Stack performance',.70,1.08,.24],
  wear:['wear','Mechanischer Zustand','Mechanical condition',.84,1.20,.52],
  fouling:['fouling','Wärmeübertragung','Heat transfer',.92,1.10,.10],
  retention:['retention','Wärmerückhalt','Heat retention',.28,.92,.07],
  inspection:['inspection','Inspektionsindex','Inspection index',.36,1,.05],
  conversion:['conversion','Umwandlungsgüte','Conversion performance',.61,1.05,.31],
  filter:['filter','Filterleistung','Filter performance',1.05,1.02,.08]
};
const mapping={ES0001:'capacity',RX0101:'stack',EN0401:'stack',PC0201:'wear',PG0201:'wear',EN0601:'wear',WT0301:'fouling',BE0301:'retention',BE0302:'retention',BE0201:'inspection',BE0202:'inspection',ES0002:'inspection',EN0501:'conversion',EN0301:'conversion',EX0001:'conversion',RX0102:'filter',DX0101:'filter',DX0102:'filter'};
export const defaults=Object.freeze({load:1,hours:300,cycles:1,action:'none'});
export function simulate(id,options={}){
  const key=/^PL030[1-5]$/.test(id)?'wear':Object.hasOwn(mapping,id)?mapping[id]:null;if(!key)return null;
  const [family,de,en,rate,power,cycleWeight]=definitions[key];
  const o={...defaults,...options};
  for(const [key,min,max] of [['load',.5,1.6],['hours',100,550],['cycles',.5,3]])if(!Number.isFinite(o[key])||o[key]<min||o[key]>max)throw RangeError(key);
  if(!['none','service','replace'].includes(o.action))throw RangeError('action');
  const initial=100,threshold=70,start=-18,end=72,eventMonth=6;
  const burden=(month)=>month<=0?1:(o.hours/300)*o.load**1.25*(1+cycleWeight*(o.cycles-1));
  const score=age=>Math.max(0,initial-rate*age**power);
  const series=[],events=[];let age=0,rul=null;
  for(let m=start;m<=end;m++){
    if(m>start)age+=burden(m);
    // Test crossing before scheduled intervention so a later repair cannot hide an earlier crossing.
    if(m>=0&&rul===null&&score(age)<=threshold)rul=m;
    if(m===eventMonth&&o.action!=='none'){const before=score(age);age*=o.action==='replace'?0:.55;events.push({month:m,type:o.action,before,after:score(age)})}
    series.push({month:m,condition:score(age)});
  }
  return {id,status:'simulated',version:'PL-demo/1',family,de,en,initial,threshold,start,end,rate,power,cycleWeight,options:o,events,series,current:series[-start].condition,rul};
}
