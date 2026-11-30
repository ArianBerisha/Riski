// All dimensions, properties and geometry are fictional project assumptions. Coordinates are drawing units.
export const project={id:'PL-TM-101',revision:'B.1',name:'Reactor Cooling & Thermal Management',status:'Synthetic concept study'};
const nodes=[
 ['R-101','vessel',110,160,'Prozessbehälter','Process reactor'],['J-101','jacket',110,245,'Kühlmantel','Cooling jacket'],
 ['ST-101','strainer',210,245,'Sieb','Strainer'],['SH-101','header',310,245,'Saugverteiler','Suction header'],
 ['XV-101A','valve',350,125,'Absperrung A','Isolation A'],['P-101A','pump',465,125,'Hauptpumpe','Duty pump'],['NRV-101A','check',580,125,'Rückschlag A','Check A'],
 ['XV-101B','valve',350,325,'Absperrung B','Isolation B'],['P-101B','pump',465,325,'Reservepumpe','Standby pump'],['NRV-101B','check',580,325,'Rückschlag B','Check B'],
 ['DH-101','header',660,245,'Drucksammler','Discharge header'],['XV-103','valve',770,245,'Tauscherabsperrung','Exchanger isolation'],['HX-101','hx',915,245,'Wärmetauscher','Heat exchanger'],
 ['BV-101','valve',565,55,'Primärbypass','Primary bypass'],['EV-101','vessel',210,380,'Ausdehnungsgefäß','Expansion vessel'],
 ['AV-101','valve',805,95,'Entlüftung','Vent connection'],['DV-101','valve',280,390,'Entleerung','Drain connection'],['RV-101','relief',85,385,'Druckschutzanschluss','Relief connection'],
 ['CW-S','boundary',635,475,'Kühlwasservorlauf','Utility supply'],['SH-201','header',725,475,'Sekundärverteiler','Secondary header'],['CV-201','valve',840,475,'Kühlwasserventil','Cooling-water control valve'],
 ['DH-201','header',1050,390,'Rücklaufsammler','Return header'],['CW-R','boundary',1130,390,'Kühlwasserrücklauf','Utility return'],['BV-201','valve',940,550,'Sekundärbypass','Secondary bypass']
];
export const assets=nodes.map(([id,kind,x,y,de,en])=>({id,kind,x,y,de,en}));
const sensors=[
 ['TT-101','R-101','processTemperature',65,72],['PT-101','R-101','processPressure',150,74],['LT-101','EV-101','level',145,435],
 ['PDT-101','ST-101','strainerDrop',205,161],['PT-102','DH-101','pressure',686,181],['FT-101','DH-101','flow',720,291],
 ['TT-102','HX-101','hotIn',850,168],['TT-103','HX-101','hotOut',960,133],['PDT-102','HX-101','hxDrop',1020,196],
 ['FT-201','CV-201','secondary',840,409],['TT-201','CW-S','coldIn',630,540],['PT-201','SH-201','utilityPressure',728,555],['TT-202','CW-R','coldOut',1130,471],
 ['SI-101A','P-101A','rpmA',425,52],['SI-101B','P-101B','rpmB',457,403]
];
export const instruments=sensors.map(([id,on,signal,x,y])=>({id,on,signal,x,y,kind:'instrument',de:id,en:id}));
// ID, directed endpoints, flow path, straight length (m), nominal size, summed local K, drawing bends.
const register=[
 ['L-101','J-101','ST-101','primary',9,100,1],['L-102','ST-101','SH-101','primary',6,100,.7],
 ['L-103A','SH-101','XV-101A','A',4,80,.7,[[310,125]]],['L-104A','XV-101A','P-101A','A',3,80,.5],['L-105A','P-101A','NRV-101A','A',4,80,2],['L-106A','NRV-101A','DH-101','A',6,80,1,[[660,125]]],
 ['L-103B','SH-101','XV-101B','B',5,80,.7,[[310,325]]],['L-104B','XV-101B','P-101B','B',3,80,.5],['L-105B','P-101B','NRV-101B','B',4,80,2],['L-106B','NRV-101B','DH-101','B',7,80,1,[[660,325]]],
 ['L-107','DH-101','XV-103','primary',12,100,1],['L-108','XV-103','HX-101','primary',8,100,.8],['L-109','HX-101','J-101','primary',24,100,3,[[1000,245],[1000,22],[38,22],[38,245]]],
 ['L-110','DH-101','BV-101','closed',7,50,2,[[690,245],[690,55]]],['L-111','BV-101','SH-101','closed',8,50,2,[[295,55],[295,245]]],
 ['L-112','SH-101','EV-101','aux',4,40,1,[[310,365],[210,365]]],['L-113','ST-101','DV-101','aux',2,25,1,[[264,245],[264,390]]],
 ['L-114','XV-103','AV-101','aux',2,25,1,[[805,245]]],['L-115','EV-101','RV-101','aux',2,40,1,[[85,380]]],
 ['L-201','CW-S','SH-201','utility',10,100,1],['L-202','SH-201','CV-201','utility',8,100,.7],['L-203','CV-201','HX-101','utility',15,100,3,[[915,475]]],
 ['L-204','HX-101','DH-201','utility',14,100,1,[[1050,245]]],['L-205','DH-201','CW-R','utility',9,100,1],
 ['L-206','SH-201','BV-201','closedCW',8,50,2,[[762,475],[762,550]]],['L-207','BV-201','DH-201','closedCW',6,50,1,[[1050,550]]]
];
export const lines=register.map(([id,from,to,path,length,dn,K,bends=[]])=>{if(!Number.isFinite(length)||length<=0||!Number.isFinite(dn)||dn<=0||!Number.isFinite(K)||K<0||!Array.isArray(bends)||![from,to].every(tag=>assets.some(a=>a.id===tag)))throw Error(id);return {id,from,to,path,length,dn,K,bends,kind:'line',material:'316L',designBar:6,designC:80,roughnessM:.000045,insulated:['primary','A','B'].includes(path),fluid:'water',innerM:dn/1000}});
export const objects=new Map([...assets,...instruments,...lines].map(o=>[o.id,o]));
export const groups={primary:lines.filter(l=>!['utility','closedCW'].includes(l.path)).map(l=>l.id),secondary:lines.filter(l=>['utility','closedCW'].includes(l.path)).map(l=>l.id),suction:['SH-101','L-102','L-103A','L-103B'],discharge:['DH-101','L-106A','L-106B','L-107'],jacket:['R-101','J-101','L-101','L-109'],exchanger:['HX-101','L-108','L-109','L-203','L-204']};
export function adjacent(id){const o=objects.get(id);if(!o)return [];if(o.kind==='line')return [o.from,o.to];if(o.on)return [o.on];return [...lines.filter(l=>l.from===id||l.to===id).map(l=>l.id),...instruments.filter(s=>s.on===id).map(s=>s.id),...(id==='R-101'?['J-101']:id==='J-101'?['R-101']:[])];}
