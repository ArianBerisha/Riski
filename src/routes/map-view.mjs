import {viewport} from './viewport.mjs';
const frame=[[[5.5,47.2],[15.2,55.1]]]; // Initial Germany extent, not route data.
const colors={urban:'#14556c',rural:'#237448',motorway:'#614795',unknown:'#666'};
function svg(tag,attrs){const e=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);return e}
export function mountMap(m,t){
  m.setAttribute('tabindex','0');m.setAttribute('aria-label',t('Karte · Pfeiltasten zum Verschieben','Map · arrow keys to pan'));
  m.setAttribute('style','touch-action:none;cursor:grab');
  let dx=0,dy=0,last,drag,skipClick=false,render=()=>{};
  function pan(x,y){dx+=x;dy+=y;render()}
  m.onkeydown=e=>{const delta={ArrowLeft:[100,0],ArrowRight:[-100,0],ArrowUp:[0,80],ArrowDown:[0,-80]}[e.key];if(delta){e.preventDefault();pan(...delta)}};
  m.onpointerdown=e=>{if(e.button!==0)return;drag=[e.pointerId,e.clientX,e.clientY];skipClick=false};
  m.onpointermove=e=>{if(!drag||drag[0]!==e.pointerId)return;const x=e.clientX-drag[1],y=e.clientY-drag[2];
    if(!skipClick&&Math.hypot(x,y)<4)return;
    m.setPointerCapture(e.pointerId);skipClick=true;const k=640/m.getBoundingClientRect().width;
    drag=[e.pointerId,e.clientX,e.clientY];pan(x*k,y*k)};
  m.onpointerup=m.onpointercancel=m.onlostpointercapture=()=>{drag=null};
  return {home(){dx=dy=0},draw(route,current,zoom,live,onSelect){
    if(last!==route){dx=dy=0;last=route}
    render=()=>{
      const ps=route?.parts.map(p=>p.coords)??frame;
      const {tiles,xy}=viewport(ps,current,zoom,[dx,dy]);
      m.replaceChildren();
      // Local graticule remains visible under missing/failed remote tiles; no fake roads.
      for(const tile of tiles){
        m.append(svg('rect',{x:tile.x,y:tile.y,width:256,height:256,fill:'var(--s)',stroke:'var(--b)'}));
        const label=svg('text',{x:tile.x+8,y:tile.y+24,'font-size':12});label.textContent=tile.url.split('/').slice(-3).join('/').replace('.png','');m.append(label);
        if(live){const image=svg('image',{x:tile.x,y:tile.y,width:256,height:256,href:tile.url});image.onerror=()=>image.remove();m.append(image)}
      }
      if(!route)return;
      route.parts.forEach((p,i)=>{const line=svg('polyline',{points:p.coords.map(v=>xy(v).join(',')).join(' '),fill:'none',stroke:i===current?'var(--a)':colors[p.road],'stroke-width':i===current?9:5,'stroke-dasharray':p.road==='unknown'?'6 4':'none'});
        line.onclick=()=>{if(!skipClick)onSelect(i)};m.append(line)});
      for(const [name,pt] of [['A',ps[0][0]],['B',ps.at(-1).at(-1)]]){const [cx,cy]=xy(pt),text=svg('text',{x:cx+9,y:cy-8});text.textContent=name;
        m.append(svg('circle',{cx,cy,r:6,fill:'var(--a)',stroke:'white','pointer-events':'none'}),text)}
    };render();
  }};
}
