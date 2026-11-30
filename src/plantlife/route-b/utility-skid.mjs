// Illustrative geometry of the utility boundary, NOT an additional simulated chiller or fan curve.
// The two existing boundary tags remain the supply and return interfaces of the same packaged unit.
export function utilitySkid(id,c,supply,{box,cyl,tube,add}){
 const at=(x,y,z)=>[supply[0]+x,y,supply[2]+z],up=[0,1,0],xAxis=[1,0,0],zAxis=[0,0,1];
 if(id==='CW-R'){
  const end=at(-2.4,.74,.56);
  const bend=[[c[0]+.15,c[1],c[2]],[c[0]+.47,c[1],c[2]],[c[0]+.47,c[1],end[2]+1.12],[end[0],c[1],end[2]+1.12],[end[0],end[1],end[2]+1.12],end];
  tube(bend,.105,'return',12);cyl(end,zAxis,.12,.17,'alloy');return;
 }
 box(at(-1.5,.10,0),[3.1,.20,1.65],'concrete');
 for(const x of [-2.69,-.38])for(const z of [-.61,.61])box(at(x,.36,z),[.12,.5,.12],'frame');
 box(at(-1.53,.61,0),[2.65,.18,1.33],'frame');box(at(-1.53,1.0,0),[2.58,.65,1.20],'paint');
 for(const z of [-.62,.62]){box(at(-1.53,.99,z),[2.25,.51,.035],'rubber');for(let i=0;i<18;i++)box(at(-2.58+i*.12,.99,z*1.04),[.038,.48,.034],'alloy')}
 box(at(-1.53,1.36,0),[2.72,.1,1.39],'jacket');
 for(const x of [-2.15,-.91]){cyl(at(x,1.42,0),up,.11,.46,'frame',24);cyl(at(x,1.48,0),up,.024,.39,'rubber',24);
  for(let i=0;i<5;i++){const a=i*Math.PI*2/5;const dir=[Math.cos(a),0,Math.sin(a)];cyl(at(x+.23*dir[0],1.51,.23*dir[2]),dir,.32,.048,'alloy',8)}
  cyl(at(x,1.53,0),up,.09,.11,'paint',16)}
 cyl(at(-.14,c[1],0),xAxis,.52,.11,'utility');cyl(at(-.07,c[1],0),xAxis,.06,.17,'alloy');
}
