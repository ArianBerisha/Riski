import {t,node,button,field,num} from '../platform/ui.mjs';
import {categoryOf,composition} from './composition.mjs';
import {highways} from './intelligence.mjs';
const labels={other:['Sonstige Straßen','Other classified roads'],unknown:['Unbekannt','Unknown'],urban:['Innerorts','Urban'],rural:['Außerorts','Rural']};
export const categoryName=k=>t(...(labels[k]??highways[k]));
const $=id=>document.getElementById(id),size=30;
export function inspector(onChange){
  let route,group='',selected=-1,page=0,model,selectRoute;
  const search=node('input');search.type='search';$('filters').append(field(t('Name, Klasse oder OSM-ID','Name, class or OSM ID'),search));
  const details=$('inspector');$('inspectTitle').textContent=t('Technische Abschnitte durchsuchen','Search technical segments');
  function ids(){return (route?.parts??[]).flatMap((p,i)=>{const k=categoryOf(p);return (!group||group===k)&&[p.name,categoryName(k),p.osm?.id,p.osm?.tags?.highway].join(' ').toLowerCase().includes(search.value.trim().toLowerCase())?[i]:[]})}
  function list(focus=false){const list=$('parts'),pages=$('pages');list.replaceChildren();pages.replaceChildren();if(!details.open||!route)return;
    const matches=ids();page=Math.min(page,Math.max(0,Math.ceil(matches.length/size)-1));list.start=page*size+1;
    for(const i of matches.slice(page*size,(page+1)*size)){const p=route.parts[i],li=node('li'),b=button(`${p.name} · ${categoryName(categoryOf(p))} · ${num(p.km)} km`,()=>selectRoute(i,true));b.dataset.index=i;b.setAttribute('aria-pressed',String(i===selected));li.append(b);list.append(li)}
    const prev=button('←',()=>{--page;list();pages.firstChild.focus()}),next=button('→',()=>{++page;list();pages.lastChild.focus()});prev.disabled=page===0;next.disabled=(page+1)*size>=matches.length;prev.setAttribute('aria-label',t('Zurück','Previous'));next.setAttribute('aria-label',t('Weiter','Next'));
    pages.append(prev,node('span',matches.length?`${page*size+1}–${Math.min(matches.length,(page+1)*size)} / ${matches.length}`:t('Keine Treffer','No matches')),next);if(focus)list.querySelector('[aria-pressed=true]')?.focus();
  }
  function bars(){const root=$('composition');root.replaceChildren();if(!route)return;
    for(const [k,km] of model.groups){const share=model.total?km/model.total:0,b=button('',()=>{group=group===k?'':k;selected=-1;page=0;search.value='';bars();list();onChange();root.querySelector(`[data-key="${k}"]`)?.focus()});b.dataset.key=k;b.setAttribute('aria-pressed',String(group===k));const meter=node('meter');meter.max=1;meter.value=share;meter.setAttribute('aria-hidden','true');b.append(node('span',categoryName(k)),meter,node('span',`${num(km)} km · ${num(100*share,1)}%`));root.append(b)}
  }
  function selection(){const host=$('selection'),p=route?.parts[selected];host.replaceChildren();if(!route)return;
    if(!p){host.append(node('p',group?`${t('Kartenfilter','Map filter')}: ${categoryName(group)}`:t('Klasse hervorheben oder Abschnitt auf der Karte auswählen.','Highlight a category or select a segment on the map.')));return}
    host.append(node('h3',`${selected+1} · ${p.name}`),node('p',`${categoryName(categoryOf(p))} · ${num(p.km)} km · ${route.source}`),node('p',`OSM highway: ${p.osm?.tags?.highway??t('nicht belegt','unavailable')} · ${t('Modellkontext','Model context')}: ${p.road}`));const raw=node('details');raw.append(node('summary',t('Quelldaten','Source data')),node('pre',JSON.stringify(p,null,2)));host.append(raw);
  }
  details.ontoggle=()=>list();search.oninput=()=>{page=0;list()};
  return {matches:p=>!group||categoryOf(p)===group,get index(){return selected},select(i,fromList=false){if(!route?.parts[i])return;selected=i;if(group&&categoryOf(route.parts[i])!==group){group='';bars()}if(!ids().includes(i))search.value='';page=Math.floor(ids().indexOf(i)/size);list(fromList);selection()},refreshSelection:selection,
    update(next,title,choose){selectRoute=choose;if(next===route)return;route=next;group='';selected=-1;page=0;details.open=false;search.value='';details.hidden=$('overview').hidden=!route;model=composition(route?.parts??[]);bars();list();selection();if(!route)return;
      $('endpoints').textContent=title;$('summary').textContent=`${num(route.km)} km · ${Number.isFinite(route.seconds)?num(route.seconds/60,1)+' min':'—'} · ${route.source}`;
      $('coverage').textContent=`${model.count} ${t('klassifizierte Kategorien','classified categories')} · ${model.coverage==null?'—':num(model.coverage*100,1)+'%'} ${t('der Abschnittsdistanz klassifiziert','of segment distance classified')} · ${num(model.unknown)} km ${t('unbekannt','unknown')}. ${t('Straßenklasse ist kein Risikonachweis.','Road class is not evidence of risk.')}`;
    }};
}
