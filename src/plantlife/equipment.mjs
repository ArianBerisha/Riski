// Plan coordinates in diagram units, not dimensions or installation drawings.
export const assets=[
 ['R-101','vessel',55,110,'Reaktorbehälter','Process vessel'],
 ['P-101','pump',185,65,'Hauptpumpe','Main pump'],
 ['P-102','pump',185,170,'Reservepumpe','Standby pump'],
 ['HX-101','hx',395,110,'Wärmetauscher','Heat exchanger'],
 ['XV-101','valve',315,110,'Kühlmittelventil','Coolant valve'],
 ['L-101','line',220,235,'Rücklauf','Return pipe'],
 ['TT-101','sensor',395,205,'Austrittstemperatur','Outlet temperature'],
 ['PT-101','sensor',268,65,'Pumpendifferenzdruck','Pump differential pressure'],
 ['FT-101','sensor',285,110,'Kreislaufdurchfluss','Loop flow']
].map(([id,kind,x,y,de,en])=>({id,kind,x,y,de,en}));
export const groups={thermal:['R-101','HX-101','L-101'],pumps:['P-101','P-102','XV-101'],sensors:['TT-101','PT-101','FT-101']};
// Parallel pump branches rejoin before the common valve and exchanger.
export const pipes=[
 ['main',['R-101','P-101','PT-101'],[[55,110],[55,65],[185,65],[268,65],[268,110]]],
 ['reserve',['R-101','P-102'],[[55,110],[55,170],[185,170],[268,170],[268,110]]],
 ['common',['FT-101','XV-101','HX-101'],[[268,110],[285,110],[315,110],[395,110]]],
 ['return',['HX-101','TT-101','L-101','R-101'],[[395,110],[395,235],[220,235],[22,235],[22,110],[55,110]]]
];
export const affected={clean:['HX-101'],overhaul:['P-101'],replace:['P-101'],speed:['P-101'],retrofit:['P-101','HX-101'],base:[]};
export const selectionIds=id=>groups[id]??[id];
export function condition(id,r,scenario,action,inService){
  if(id==='P-101'&&r.main===0)return 'failed';
  if(inService&&affected[action]?.includes(id))return 'maintenance';
  if(id==='P-102')return r.standby?(r.running?'running':'idle'):'standby';
  if(id==='P-101'&&scenario==='worn'||id==='HX-101'&&scenario==='fouled')return 'degraded';
  if(!r.running||inService)return 'idle';
  return 'running';
}
export function selectedPoint(r,v){
  // r is the post-intervention operating point. Suppress operating readings during outage.
  return {...r,maintenanceWindow:v.service,flow:v.flow,head:v.head,power:v.power,
    cooling:v.capacity,outlet:v.outlet,efficiency:v.power>0?v.flow/v.power:null,
    running:v.flow>0,blocked:v.blocked,energy:v.energy,co2:v.co2,available:v.availability};
}
