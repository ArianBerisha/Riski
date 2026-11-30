// Structural drawing layer only. Supports are not additional process assets.
export function skid(fig,iso,svg,path){
  const tube=(a,b,color,width)=>fig.append(path(`M${a}L${b}`,{fill:'none',stroke:color,'stroke-width':width,'stroke-linecap':'round'}));
  // Two pipe sleepers under the return run and pedestals under the pump branches.
  for(const [x,y,w] of [[120,235,17],[330,235,17],[185,65,39],[185,170,39],[395,110,44]]){
    const [cx,cy]=iso([x,y]);
    fig.append(svg('polygon',{points:`${cx-w},${cy} ${cx-8},${cy-10} ${cx+w},${cy} ${cx+8},${cy+11}`,fill:'#bcbcaf',stroke:'#9d9e92'}));
    tube([cx-w,cy+2],[cx+8,cy+13],'#a4a599',3);
  }
  // A low guard rail at the back edge gives depth without creating a process connection.
  for(const h of [13,23]){
    const a=iso([15,40]),b=iso([410,40]);tube([a[0],a[1]-h],[b[0],b[1]-h],'#a5a598',1.8);
  }
  for(const x of [15,110,210,310,410]){
    const [cx,cy]=iso([x,40]);tube([cx,cy],[cx,cy-24],'#9c9b8e',2);
  }
}
