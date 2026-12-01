// Symbol locations on an original demonstration drawing, independent of plant coordinates.
const definitions=[
 ['01','Erzeugung','Generation',[['grid','EX0001','ES0001','RX0101','oxygen-out'],['pv','water','RX0102']]],
 ['02','Gasbehandlung & Speicher','Treatment & storage',[['RX0101','DX0101','BE0201','PC0201','BE0202'],['H2-0105','DX0102','PG0201','PT 02.06','VY0201'],['ES0002','SS00',null,null,'SS13']]],
 ['03','Verbraucher','Consumers',[['ES0002','EN0401','SS07'],['BE0202','EN0501','air'],['SS15','EN0601','SS16']]],
 ['04','NT-Wärme','Low-temperature circuit',[['RX0101','EX0001','EN0401'],['BE0301','PL0304','EN0301'],['PL0301','BE0303']]],
 ['05','HT-Wärme','High-temperature circuit',[['EN0301','PL0303','BE0302','PL0302','WT0301'],['EN0501','EN0601','PL0305','BE0304','building-heat']]],
 ['06','Messung & Infrastruktur','Instrumentation & infrastructure',[['BE0301','LT 03.01','LIC 03.02','zone-control'],['BE0302','LT 03.04','LIC 03.05','vent'],['room','zone-store']]]
];
function pageOf(e){const [from,to,m]=e.relation.value;if(m==='Füllstandsignal')return 5;if(m==='Wasserablauf')return from==='BE0301'?3:4;if(m.startsWith('NT-'))return 3;if(/^(HT-|Primärseitige Wärme|Wärmeübertragung)/.test(m))return 4;if(/^(Wasserstoff|Entlastung|Kühlfunktion)$/.test(m))return 1;if(/^(Strom|Speisewasser|Sauerstoff)$/.test(m))return 0;return 2}
export function drawingSheets(model){
 const result=definitions.map(([code,de,en,rows])=>({code,de,en,nodes:new Map(),links:[],rows}));
 const known=new Set();for(const s of result)s.rows.forEach((row,j)=>row.forEach((id,i)=>{if(id&&model.objects.has(id)){s.nodes.set(id,[8+i*14,7+j*11]);known.add(id)}}));
 for(const e of model.connections){if(e.summaryVia)continue;const s=result[pageOf(e)];s.links.push(e);for(const id of e.relation.value.slice(0,2)){known.add(id);if(!s.nodes.has(id))s.nodes.set(id,null)}}
 for(const id of model.objects.keys())if(!known.has(id))result[5].nodes.set(id,null);
 for(const s of result){let n=0;for(const [id,p] of s.nodes)if(!p)s.nodes.set(id,[8+(n%5)*14,7+(s.rows.length+Math.floor(n++/5))*11]);s.width=Math.max(47,...[...s.nodes.values()].map(([x])=>x+8));s.height=Math.max(23,...[...s.nodes.values()].map(([,y])=>y+8));s.paths=wireSheet(s)}
 return result.filter(s=>s.nodes.size);
}
// Grid routing with closed symbol/label rectangles and congestion costs. Reused while selecting.
function wireSheet(s){
 const W=s.width+1,H=s.height+1,size=W*H,mask=new Uint8Array(size),use=new Uint16Array(size),routes=new Map();
 for(const [x,y] of s.nodes.values())for(let j=y-2;j<=y+2;j++)for(let i=x-3;i<=x+3;i++)mask[i+W*j]=1;
 for(const e of s.links){const [a,b]=e.relation.value,A=s.nodes.get(a),B=s.nodes.get(b);
 const outlet=A[0]<B[0]?1:A[0]>B[0]?-1:0,dx=outlet,dy=dx?0:Math.sign(B[1]-A[1])||1;
 const start=[A[0]+dx*4,A[1]+dy*3],end=[B[0]-dx*4,B[1]-dy*3],src=start[0]+W*start[1],dst=end[0]+W*end[1];
 const prev=new Int32Array(size).fill(-1),dist=new Float64Array(size).fill(Infinity),heap=[];dist[src]=0;
 function push(k,c){let i=heap.length;heap.push([k,c]);while(i){const p=(i-1)>>1;if(heap[p][1]<=c)break;heap[i]=heap[p];i=p}heap[i]=[k,c]}
 function pop(){const a=heap[0],v=heap.pop();if(heap.length){let i=0;for(;;){let j=2*i+1;if(j>=heap.length)break;if(j+1<heap.length&&heap[j+1][1]<heap[j][1])j++;if(heap[j][1]>=v[1])break;heap[i]=heap[j];i=j}heap[i]=v}return a}
 push(src,0);while(heap.length){const [k,c]=pop();if(c!==dist[k])continue;if(k===dst)break;const x=k%W,y=(k-x)/W;for(const [vx,vy] of [[dx,dy],[dy,dx],[-dy,-dx],[-dx,-dy]]){const X=x+vx,Y=y+vy,j=X+W*Y;if(X<1||X>=W-1||Y<1||Y>=H-1||mask[j])continue;const g=c+1+use[j]*4+(prev[k]>=0&&k-prev[k]!==j-k?2:0);if(g<dist[j]){dist[j]=g;prev[j]=k;push(j,g)}}}
 if(!Number.isFinite(dist[dst]))throw Error(`No schematic path for ${e.id}`);const rev=[];for(let j=dst;j!==-1;j=prev[j]){use[j]++;rev.push([j%W,Math.floor(j/W)])}
 const pts=[[A[0]+dx*3,A[1]+dy*2],...rev.reverse(),[B[0]-dx*3,B[1]-dy*2]],simple=[];for(const p of pts){const n=simple.length;if(n>1&&((p[0]===simple[n-1][0]&&p[0]===simple[n-2][0])||(p[1]===simple[n-1][1]&&p[1]===simple[n-2][1])))simple.pop();simple.push(p)}routes.set(e.id,simple)
 }return routes
}
