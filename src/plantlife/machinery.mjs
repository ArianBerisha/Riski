export function machine(kind,id,{svg,path,ellipse,rect}){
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
