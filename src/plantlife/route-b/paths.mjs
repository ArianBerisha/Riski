// This project solves series paths, not arbitrary meshed networks. Never silently pick one of two open branches.
export function tracePath(edges,start,end){
 const route=[],seen=new Set();let node=start;
 do{const outgoing=edges.filter(l=>l.from===node);if(!outgoing.length)return [];
  if(outgoing.length!==1)throw Error('Underdetermined flow split at '+node);
  const l=outgoing[0];if(seen.has(l.id))throw Error('Cycle outside requested boundary: '+l.id);
  seen.add(l.id);route.push(l);node=l.to;
 }while(node!==end);
 return route;
}
export function connectedPaths(lines,mode,branch){
 const offline=mode==='maintenance',isolated=mode==='isolated';
 const primary=lines.filter(l=>(l.path==='primary'||l.path===branch)&&!offline&&!(isolated&&l.from==='XV-103')&&mode!=='failed');
 const utility=lines.filter(l=>l.path==='utility'&&!offline&&!(isolated&&l.from==='CV-201'));
 return {primary:tracePath(primary,'J-101','J-101'),utility:tracePath(utility,'CW-S','CW-R')};
}
