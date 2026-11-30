import {basis,actions,simulate,compare} from './model.mjs';
const $=id=>document.getElementById(id);
let en=false, selected='system', action='base';
const s={month:0,load:1,proof:'unknown'};
const t=(de,english)=>en?english:de;
const txt=(pair)=>t(...pair);
const fmt=v=>new Intl.NumberFormat(en?'en':'de',{maximumFractionDigits:2}).format(v);
const groups={system:['Gesamtsystem','System'],pumps:['Pumpengruppe','Pump train'],thermal:['Wärmeübertragung','Heat transfer'],instrument:['Messkette','Instruments']};
// ID, functional group, position, label, observed quantity, illustrative mechanism
const assets=[
 ['V-01','thermal',92,166,['Behälter','Vessel'],'vessel',['Thermische Wechselbeanspruchung','Thermal cycling']],
 ['P-01','pumps',250,66,['Hauptpumpe','Main pump'],'pump',['Lager-/Laufradverschleiß','Bearing/impeller wear']],
 ['P-02','pumps',250,254,['Reservepumpe','Standby pump'],null,['Stillstandsalterung; kein Startnachweis','Idle ageing; no proof of successful start']],
 ['HX-01','thermal',535,166,['Wärmetauscher','Heat exchanger'],'hx',['Belagbildung','Fouling']],
 ['XV-01','pumps',384,166,['Ventil','Valve'],null,['Reibung, Schwergängigkeit','Friction and sticking']],
 ['L-01','thermal',185,300,['Rohrleitung','Piping'],null,['Ablagerungen','Deposits']],
 ['TT-01','instrument',535,238,['Temperatur','Temperature'],'outlet',['Sensordrift','Sensor drift']],
 ['PT-01','instrument',360,66,['Druck','Pressure'],'head',['Nullpunktdrift','Zero drift']],
 ['FT-01','instrument',360,254,['Durchfluss','Flow'],'flow',['Messabweichung','Measurement bias']]
];
const names={base:['Referenz','Baseline'],clean:['Reinigung','Cleaning'],overhaul:['Überholung','Overhaul'],speed:['Drehzahlanpassung','Speed change'],retrofit:['Retrofit','Retrofit'],replace:['Ersatz','Replacement']};
const flags={proof:['Safety-Nachweis fehlt/nicht bestanden','Safety check missing/failed'],flow:['Mindestdurchfluss','Minimum flow'],capacity:['Kühlkapazität','Cooling capacity'],availability:['Verfügbarkeit','Availability']};
const make=(tag,text)=>{const e=document.createElement(tag);e.textContent=text;return e};
function select(id){selected=id;draw();}
function draw(){
  const r=simulate(s,action), lo=simulate({...s,trend:1.25},action),hi=simulate({...s,trend:.75},action);
  document.documentElement.lang=en?'en':'de';$('lang').textContent=t('English','Deutsch');
  $('notice').textContent=t('Synthetische Demonstrationswerte. Keine Messdaten, Anlagenfreigabe oder Wartungsanweisung.','Synthetic demonstration values. No measurements, plant clearance or maintenance instructions.');
  $('mapTitle').textContent=t('Anlagenbild · Asset auswählen','Plant diagram · select an asset');
  $('groups').replaceChildren(...Object.entries(groups).map(([id,label])=>{const b=make('button',txt(label));b.onclick=()=>select(id);b.setAttribute('aria-pressed',String(selected===id));return b}));
  const ns='http://www.w3.org/2000/svg';
  $('symbols').replaceChildren(...assets.map(([id,,x,y,label])=>{
    const a=document.createElementNS(ns,'a');a.setAttribute('href','#'+id);a.setAttribute('aria-label',id+' '+txt(label));
    if(selected===id)a.setAttribute('class','active');
    a.onclick=e=>{e.preventDefault();select(id);document.querySelector(`svg a[href="#${id}"]`).focus()};
    const box=document.createElementNS(ns,'rect');for(const [k,v] of Object.entries({x:x-39,y:y-18,width:78,height:36,rx:9}))box.setAttribute(k,v);
    const text=document.createElementNS(ns,'text');text.setAttribute('x',x);text.setAttribute('y',y+5);text.textContent=id;a.append(box,text);return a;
  }));
  const row=assets.find(a=>a[0]===selected);
  const members=row?[row]:assets.filter(a=>selected==='system'||a[1]===selected);
  const panel=$('panel');panel.replaceChildren(make('h2',row?row[0]+' · '+txt(row[4]):txt(groups[selected])));
  panel.append(make('p',`${txt(names[action])} · ${fmt(s.load*100)} % ${t('Last','load')} · ${fmt(r.flow)} m³/h · Δp ${fmt(r.head)} kPa · ${fmt(r.outlet)} °C`));
  for(const [id,,,,label,key,mechanism] of members){
    const units={outlet:'°C',head:'kPa Δp',flow:'m³/h'};
    const condition=units[key]?fmt(r[key])+' '+units[key]:key?fmt(r[key]*100)+' % '+t('Zustandsindex','health index'):t('Zustand nicht modelliert','Condition not modelled');
    panel.append(make('p',`${id} ${txt(label)}: ${condition} · ${txt(mechanism)}`));
  }
  panel.append(make('p',t('System-Schwellenhorizont: ','System threshold horizon: ')+`${fmt(r.life)} ${t('Monate','months')} (${fmt(lo.life)}–${fmt(hi.life)}; `+t('Trendvariation, kein Konfidenzintervall).','trend sensitivity, not a confidence interval).')));
  $('tableTitle').textContent=t('Systemvergleich','System comparison');
  $('caption').textContent=t('Option anklicken für das Anlagenbild. Erst harte Prüfungen, dann Pareto-Vergleich. Kein Kandidat ist eine Sicherheitsfreigabe.','Select an option to inspect the twin. Hard constraints precede Pareto comparison. No result is a safety clearance.');
  const tr=document.createElement('tr');for(const h of [t('Option','Option'),t('Prüfung','Screening'),t('Restmonate','Months left'),'kWh', 'kg '+t('Material','material'),'h '+t('Stillstand','outage'),'kg CO₂e','kW '+t('Kühlreserve','cooling margin'),'% '+t('verfügbar','available')])tr.append(make('th',h));$('cols').replaceChildren(tr);
  $('options').replaceChildren(...compare(s).map(o=>{
    const tr=document.createElement('tr'),cell=document.createElement('td'),b=make('button',txt(names[o.action]));b.setAttribute('aria-pressed',String(action===o.action));b.onclick=()=>{action=o.action;draw()};cell.append(b);tr.append(cell);
    tr.append(make('td',o.blocked.length?t('Gesperrt: ','Blocked: ')+o.blocked.map(k=>txt(flags[k])).join(', '):o.front?'Pareto':t('Zulässig (Demo)','Feasible (demo)')));
    for(const n of [o.life,o.energy,o.material,o.outage,o.co2,o.cooling-o.duty,o.available])tr.append(make('td',fmt(n)));return tr;
  }));
  $('assumptions').textContent=t('Annahmen und synthetischer Datensatz','Assumptions and synthetic dataset');
  $('method').textContent=t('Monat = Prognosezeit seit Eingriff. Linearer Zustandsverlust; Restzeit bis zum ersten Index 0,4 von Behälter, Hauptpumpe und Tauscher, keine reale Anlagenlebensdauer. Durchfluss aus Pumpenindex und Widerstand, Druckverlust quadratisch, Temperatur aus stationärer Wasserwärmebilanz. Energie/CO₂e sind Hochrechnungen bei konstantem Zustand für 4000 geplante Stunden, kein Lebenszyklusinventar. Keine reale Ausfallprognose oder Simcenter-Anbindung.','Month = time since intervention. Linear condition loss; time to first index 0.4 among vessel, main pump and exchanger, not real plant life. Flow from pump index and resistance; quadratic pressure drop and steady water heat balance. Energy/CO₂e extrapolate constant conditions over 4000 planned hours, not a lifecycle inventory. No real failure prediction or Simcenter integration.');
  $('parameters').textContent=JSON.stringify({synthetic:true,basis,actionColumns:['id','pumpGain','hxGain','speedRatio','efficiencyFactor','kgMaterial','outageHours'],actions},null,2);
}
function controls(){
  const parent=$('controls');parent.replaceChildren();
  for(const [key,title,values] of [
    ['month',t('Prognosemonat','Forecast month'),[0,6,12,18,24]],['load',t('Lastfaktor','Load factor'),[.8,1,1.2]],
    ['proof',t('Synthetischer Safety-Prüffall','Synthetic safety fixture'),['unknown','failed','demo-pass']]
  ]){
    const label=make('label',title),sel=document.createElement('select');
    for(const v of values)sel.add(new Option(String(v),String(v)));sel.value=String(s[key]);sel.onchange=()=>{s[key]=key==='proof'?sel.value:Number(sel.value);draw()};label.append(sel);parent.append(label);
  }
}
$('lang').onclick=()=>{en=!en;controls();draw()};controls();draw();
