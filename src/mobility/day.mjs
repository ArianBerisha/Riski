import { assess, catalog, keys } from './model.mjs';
const storeKey = 'riski.suite.mobility.v1';
function el(tag, text) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  return node;
}
export async function mount(root,{t,lang,signal}) {
  const response = await fetch(new URL('../../data/registry.json',import.meta.url),{signal});
  if (!response.ok) throw Error('catalog');
  const d = await catalog(await response.arrayBuffer());
  if (signal.aborted) return;
  const raw = localStorage.getItem(storeKey);
  let state = raw === null ? {schema:1,activities:[],history:[]} : JSON.parse(raw);
  if (state.schema !== 1 || !Array.isArray(state.activities) || !Array.isArray(state.history)) throw Error('storage');
  const form = el('form'), list = el('ol'), output = el('section'), history = el('section'), notice = el('p');
  const labels = [t('Personenschadensunfall','Injury crash'),t('Leichte Verletzung','Minor injury'),t('Schwere Verletzung','Serious injury'),t('Tod','Fatality')];
  const reasons = {noRate:t('keine belastbare Rate','no supported rate'),noEndpoint:t('Endpunkt nicht modelliert','endpoint not modelled'),unitConflict:t('unvereinbare Bezugseinheit','incompatible exposure unit')};
  const modeName = id => d.modes.find(m => m.id === id)?.[lang] ?? id;
  const field = (parent,title,input) => {const label = el('label',title); label.append(input); parent.append(label); return input;};
  const select = (parent,title,options) => {
    const node = el('select');
    for (const [value,name] of options) node.add(new Option(name,value));
    return field(parent,title,node);
  };
  const button = (text,action) => {const b = el('button',text); b.type='button'; b.onclick=action; return b;};
  const mode = select(form,t('Verkehrsmittel','Mode'),d.modes.map(m => [m.id,m[lang]]));
  const n = field(form,t('Strecke (km)','Distance (km)'),el('input'));
  n.type='number'; n.required=true; n.min='0'; n.step='any';
  const options = el('fieldset'); options.append(el('legend',t('Pkw-Faktoren','Car factors'))); form.append(options);
  const road = select(options,t('Straße','Road'),[['urban',t('Innerorts','Urban')],['rural',t('Landstraße','Rural')],['motorway',t('Autobahn','Motorway')]]);
  const belt = select(options,t('Gurt','Belt'),[['unknown',t('Unbekannt','Unknown')],['belted',t('Angelegt','Fastened')],['unbelted',t('Nicht angelegt','Unfastened')]]);
  const seat = select(options,t('Sitz','Seat'),[['front',t('Vorne','Front')],['rear',t('Hinten','Rear')]]);
  const age = select(options,t('Fahrzeugalter','Vehicle age'),[['mid','6–15'],['new','≤5'],['old','>15']]);
  const esc = field(options,'ESC',el('input')); esc.type='checkbox';
  mode.onchange = () => {options.hidden = mode.value !== 'car';};
  const add=el('button',t('Zum Tag hinzufügen','Add to day')); add.type='submit'; form.append(add);
  const save = button(t('Tag speichern','Save day'),() => {
    const result = assess(state.activities,d);
    if(result.state === 'assessed') commit({...state,history:[{at:new Date().toISOString(),activities:structuredClone(state.activities),result},...state.history]});
  });
  const download = button(t('JSON exportieren','Export JSON'),() => {
    const data = {...state,result:assess(state.activities,d)};
    const url = URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
    const a=el('a'); a.href=url; a.download='riski-mobility-day.json'; a.click(); setTimeout(()=>URL.revokeObjectURL(url),1000);
  });
  function commit(next) {
    try { localStorage.setItem(storeKey,JSON.stringify(next)); }
    catch { notice.textContent=t('Speichern fehlgeschlagen. Stand unverändert.','Save failed. Previous state retained.'); return false; }
    state=next; notice.textContent=''; render(); return true;
  }
  form.onsubmit = e => {
    e.preventDefault();
    if (!form.reportValidity() || !Number.isFinite(n.valueAsNumber)) return;
    const a={id:crypto.randomUUID(),mode:mode.value,n:n.valueAsNumber};
    if(a.mode==='car') Object.assign(a,{road:road.value,belt:belt.value,seat:seat.value,age:age.value,esc:esc.checked});
    if(commit({...state,activities:[...state.activities,a]})) n.value='';
  };
  function show(target,result,activities) {
    if(result.state!=='assessed') {
      target.append(el('p',result.state==='empty'?t('Noch keine Aktivitäten.','No activities yet.'):t('Ungültige Eingabe – keine Bewertung.','Invalid input – no assessment.'))); return;
    }
    for(const [i,k] of keys.entries()) {
      const r=result.endpoints[k], section=el('div'); section.className='datum';
      section.append(el('strong',labels[i]));
      const value = r.status==='estimated'?r.totalValue:r.coveredValue;
      const number = value===undefined?'':new Intl.NumberFormat(lang,{maximumSignificantDigits:6}).format(value*(k==='death'?1e6:100))+(k==='death'?' µMort':' %');
      section.append(el('p',r.status==='partial'?t('Nur berechenbarer Anteil: ','Covered activities only: ')+number:
        r.status==='estimated'?number:t('Nicht bestimmbar','Not estimable')));
      for(const x of r.excluded) section.append(el('p',modeName(activities.find(a=>a.id===x.id)?.mode)+': '+reasons[x.reason]));
      target.append(section);
    }
  }
  function render() {
    list.replaceChildren(); output.replaceChildren(el('h2',t('Bewertung des Tages','Day assessment')));
    const result=assess(state.activities,d); save.disabled=result.state!=='assessed';
    for(const a of state.activities) {
      const item=el('li',modeName(a.mode)+' · '+a.n+' km ');
      item.append(button(t('Entfernen','Remove'),()=>commit({...state,activities:state.activities.filter(x=>x.id!==a.id)}))); list.append(item);
    }
    show(output,result,state.activities);
    history.replaceChildren(el('h2',t('Gespeicherte Tage','Saved days')));
    for(const entry of state.history) {
      const details=el('details'); details.append(el('summary',new Date(entry.at).toLocaleString(lang)));
      show(details,entry.result,entry.activities); history.append(details);
    }
  }
  notice.setAttribute('role','alert'); output.setAttribute('aria-live','polite');
  root.replaceChildren(el('h1','Mobility Risk · Preview'),el('p',t('Forschungsmodell v8.2, keine individuelle Vorhersage. Bewertet werden nur hinzugefügte Aktivitäten.','Research model v8.2, not an individual prediction. Only added activities are assessed.')),form,list,output,save,download,notice,history);
  render();
}
