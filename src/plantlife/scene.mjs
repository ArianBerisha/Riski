import {assets,groups,pipes,selectionIds,condition} from './equipment.mjs';
import {skid} from './skid.mjs';
const ns='http://www.w3.org/2000/svg';
function svg(tag,attrs={},text){
  const e=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);
  if(text)e.textContent=text;return e;
}
const path=(d,attrs={})=>svg('path',{d,...attrs});
const ellipse=(cx,cy,rx,ry,attrs={})=>svg('ellipse',{cx,cy,rx,ry,...attrs});
const rect=(x,y,width,height,attrs={})=>svg('rect',{x,y,width,height,attrs:{},...attrs});
const iso=([x,y])=>[180+x*1.35-y*.67,115+x*.32+y*.57];
const flat=([x,y])=>[x+20,y+16];
const colors={running:'#55746b',standby:'#77766d',degraded:'#946521',failed:'#a93220',maintenance:'#655582',idle:'#757772'};
const glyph={running:'●',standby:'Ⅱ',degraded:'!',failed:'×',maintenance:'M',idle:'–'};
function gradient(id,stops){
  const g=svg('linearGradient',{id});for(const [offset,color] of stops)g.append(svg('stop',{offset,'stop-color':color}));return g;
}
function machine(kind,id){
  const g=svg('g',{stroke:'#545650','stroke-width':1.4,'stroke-linejoin':'round'});
  const metal='url(#cl-metal)',dark='#858c82',light='#e8e7dd';
  if(kind==='vessel'){
    for(const x of [-23,17])g.append(rect(x,-11,6,16,{fill:dark}));
    g.append(path('M-34 -83 Q-34 -104 0 -107 Q34 -104 34 -83 V-23 Q33 -8 0 -8 Q-33 -8 -34 -23 Z',{fill:metal}),
      ellipse(0,-83,34,11,{fill:light}),ellipse(0,-94,8,3,{fill:dark}),path('M-34 -45 Q0 -25 34 -45',{fill:'none'}),
      path('M17 -87 V-20 M23 -88 V-21 M17 -75h6m-6 10h6m-6 10h6m-6 10h6m-6 10h6',{fill:'none'}));
  }else if(kind==='hx'){
    g.append(path('M-42 -4l13 5 10 -6v-14h-18z M24 9l13 4 9 -5v-15H27z',{fill:dark}),
      path('M-45 -48 Q-55 -39 -48 -23 L39 1 Q55 -2 54 -20 L-32 -47Z',{fill:metal}),
      ellipse(45,-11,12,15,{fill:light}),ellipse(45,-11,7,10,{fill:dark}),
      path('M-32 -46q-11 12 -5 26 M23 -29q-10 12 -5 26 M-21 -39v-10h8v12',{fill:'none'}));
  }else if(kind==='pump'){
    g.append(path('M-36 -4l23 -12 54 14 -22 13z',{fill:dark}),path('M-36 -4v5l55 15v-5z',{fill:'#a8a99d'}),
      path('M-24 -37l12 -7 33 9v24l-13 6 -32 -9z',{fill:metal}),ellipse(19,-22,13,16,{fill:light}),
      ellipse(20,-22,6,8,{fill:dark}),path('M-17 -33l0 15m5 -14v15m5 -14v15m5 -14v15',{fill:'none'}),
      path('M18 -35v-8l9 2v12',{fill:dark}));
  }else if(kind==='valve'){
    g.append(path('M-14 -7l26 14V-6L-14 7z',{fill:metal}),path('M0 0v-22',{fill:'none'}),ellipse(0,-23,10,3,{fill:'none','stroke-width':3}));
  }else if(kind==='line'){
    g.append(path('M-20 -5L18 5',{stroke:dark,'stroke-width':9}),path('M-2 -7l-4 12m10 -10l-4 12',{stroke:light,'stroke-width':3}));
  }else{
    g.append(path('M0 0v-17',{fill:'none'}),rect(-11,-37,22,22,{rx:4,fill:light}),svg('text',{x:0,y:-22,stroke:'none','text-anchor':'middle','font-size':9},id.split('-')[0]));
  }
  return g;
}
export function diagram(mode,selected,r,s,action,t,choose){
  const spatial=mode==='plant',project=spatial?iso:flat,ids=selectionIds(selected);
  const fig=svg('svg',{viewBox:spatial?'0 0 760 425':'0 0 485 285',class:'facility-map','aria-label':spatial?t('Isometrische Anlage','Isometric plant'):'P&ID'});
  if(spatial){
    const defs=svg('defs');defs.append(gradient('cl-metal',[['0%','#8d978d'],['25%','#d9dcd2'],['54%','#f4f2e7'],['100%','#a2aaa0']]));fig.append(defs);
    const corners=[[0,35],[445,35],[445,258],[0,258]].map(iso);
    fig.append(svg('polygon',{points:corners.map(([x,y])=>[x,y+9].join(',')).join(' '),fill:'#a7a69a'}),svg('polygon',{points:corners.join(' '),fill:'#dddcd0',stroke:'#9d9e92'}));
    for(let x=30;x<440;x+=45)fig.append(path('M'+iso([x,35])+' L'+iso([x,258]),{stroke:'#c7c7bb'}));
    for(let y=60;y<250;y+=45)fig.append(path('M'+iso([0,y])+' L'+iso([445,y]),{stroke:'#c7c7bb'}));
    skid(fig,iso,svg,path);
  }
  for(const [branch,participants,points] of pipes){
    const active=r.running&&(branch==='main'?!r.standby:branch==='reserve'?r.standby:true);
    const d='M'+points.map(project).join(' L');
    fig.append(path(d,{fill:'none',stroke:'#84867c','stroke-width':spatial?9:5,'stroke-linejoin':'round'}));
    fig.append(path(d,{fill:'none',stroke:participants.some(x=>ids.includes(x))?'var(--a)':active?'#56776e':'#dadbd2','stroke-width':3,'stroke-dasharray':active?'none':'6 5'}));
    if(active){
      const a=project(points[0]),b=project(points[1]),angle=Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI;
      fig.append(path('M-4 -4L3 0L-4 4',{transform:`translate(${(a[0]+b[0])/2} ${(a[1]+b[1])/2}) rotate(${angle})`,stroke:'var(--t)',fill:'none','stroke-width':2,'pointer-events':'none'}));
    }
  }
  for(const a of [...assets].sort((a,b)=>project([a.x,a.y])[1]-project([b.x,b.y])[1])){
    const [x,y]=project([a.x,a.y]),sel=ids.includes(a.id),status=condition(a.id,r,s.scenario,action,r.maintenanceWindow);
    const g=svg('a',{href:'#'+a.id,id:mode+'-'+a.id,'data-asset':a.id,'data-state':status,'aria-label':`${a.id} ${t(a.de,a.en)}`,'aria-current':String(sel),transform:`translate(${x} ${y})`});
    g.append(svg('title',{},a.id+' · '+t(a.de,a.en)));
    if(spatial){
      const big=['vessel','hx','pump'].includes(a.kind);g.append(ellipse(2,3,big?39:16,big?11:5,{fill:sel?'#ebc4ae':'#bcbdb1',stroke:sel?'var(--a)':'none','stroke-width':3}),machine(a.kind,a.id));
    }else{
      const symbol=a.kind==='pump'?ellipse(0,0,14,14):a.kind==='valve'?path('M-12 -8l24 16V-8L-12 8z'):rect(-16,-11,32,22,{rx:a.kind==='vessel'?8:2});
      symbol.setAttribute('fill','var(--e)');symbol.setAttribute('stroke',sel?'var(--a)':'var(--m)');symbol.setAttribute('stroke-width',sel?4:2);g.append(symbol);
    }
    const ty=spatial?20:17;
    g.append(rect(-28,ty-1,56,14,{rx:2,fill:sel?'var(--a)':'var(--e)'}),svg('text',{x:0,y:ty+10,'text-anchor':'middle',class:sel?'asset-label chosen':'asset-label'},a.id));
    g.append(svg('circle',{cx:29,cy:ty+5,r:7,fill:colors[status]}),svg('text',{x:29,y:ty+8,'text-anchor':'middle',class:'state-mark'},glyph[status]));
    g.onclick=e=>{e.preventDefault();choose(a.id,mode)};
    fig.append(g);
  }
  return fig;
}
