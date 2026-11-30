// Web Mercator; tile requests are confined to the currently visible viewport.
export function viewport(lines,selected=-1,factor=1,pan=[0,0]){
  const project=([lon,lat])=>{const a=Math.max(-85,Math.min(85,lat))*Math.PI/180;return [(lon+180)/360,(1-Math.asinh(Math.tan(a))/Math.PI)/2]};
  let l=Infinity,r=-Infinity,b=-Infinity,t=Infinity;
  for(const line of lines)for(const p of line){const [x,y]=project(p);l=Math.min(l,x);r=Math.max(r,x);b=Math.max(b,y);t=Math.min(t,y)}
  const z=Math.min(19,Math.max(0,Math.floor(Math.log2(Math.min(560/Math.max(1e-8,r-l),280/Math.max(1e-8,b-t))*factor/256))));
  const scale=256*2**z, focus=lines[selected];
  const [x,y]=focus&&factor>1?project(focus[Math.floor(focus.length/2)]):[(l+r)/2,(b+t)/2];
  const bound=(v,span)=>Math.max(0,Math.min(scale-span,v));
  const x0=bound(x*scale-320-pan[0],640),y0=bound(y*scale-180-pan[1],360),tiles=[];
  for(let i=Math.floor(x0/256);i<=Math.floor((x0+639)/256);i++)for(let j=Math.floor(y0/256);j<=Math.floor((y0+359)/256);j++)
    if(i>=0&&j>=0&&i<2**z&&j<2**z)tiles.push({x:i*256-x0,y:j*256-y0,url:`https://tile.openstreetmap.org/${z}/${i}/${j}.png`});
  return {tiles,xy:p=>{const [a,b]=project(p);return [a*scale-x0,b*scale-y0]}};
}
