import {lines} from './network.mjs';
export const basis={rho:998,cp:4.18,nu:1e-6,hours:4000,threshold:.4,minimumFlow:30,hotLimit:38,coldIn:20,availability:99};
export const modes=['normal','high','low','wear','transfer','failed','fouled','limited','maintenance','isolated'];
// Synthetic material kg, planned intervention hours. Post-intervention comparison at equal service.
export const actions={base:[0,0],speed:[0,2],clean:[3,8],overhaul:[18,24],resize:[46,32],replace:[110,48]};
export function losses(l,q,resize=false){const D=resize&&l.id==='L-109'?.125:l.innerM,v=q/3600/(Math.PI*D*D/4),Re=v*D/basis.nu;
 const turbulent=.25/Math.log10(l.roughnessM/(3.7*D)+5.74/Math.max(1,Re)**.9)**2;
 const f=Re===0?0:Re<=2300?64/Re:Re>=4000?turbulent:(64/2300)*(4000-Re)/1700+turbulent*(Re-2300)/1700;
 const dyn=basis.rho*v*v/2000,friction=dyn*f*l.length/D,local=dyn*l.K;
 return {q,kgS:q*basis.rho/3600,D,v,Re,f,friction,local,dp:friction+local};}
export function solve({mode='normal',month=0,proof='unknown',reserve=false}={},action='base'){
 if(!modes.includes(mode)||!Number.isFinite(month)||month<0||month>120||!['unknown','failed','fixture-pass'].includes(proof)||typeof reserve!=='boolean'||!Object.hasOwn(actions,action))throw RangeError('case');
 const [material,outage]=actions[action],load=mode==='high'?1.25:mode==='low'?.75:1,duty=96*load;
 const clamp=x=>Math.max(0,Math.min(1,x)),dead=mode==='transfer'||mode==='failed',off=['failed','maintenance','isolated'].includes(mode);
 const main=dead?0:clamp((action==='replace'?1:action==='overhaul'?.96:.83)-(mode==='wear'?.24:0)-.006*month*load),standby=clamp(.88-.003*month),hx=clamp((action==='clean'?.98:.84)-(mode==='fouled'&&action!=='clean'?.3:0)-.007*month*load),pipe=clamp((action==='resize'?1:.86)-.004*month);
 const branch=mode==='transfer'?'B':'A',health=branch==='B'?standby:main,speed=(mode==='high'?1.05:mode==='low'?.9:1)*(action==='speed'?.9:1);
 const active=lines.filter(l=>l.path==='primary'||l.path===branch),hxLoss=q=>22*(1+2*(1-hx))*(q/50)**2,strainer=q=>6*(q/50)**2;
 const demand=q=>active.reduce((a,l)=>a+losses(l,q,action==='resize').dp,0)+hxLoss(q)+strainer(q);
 const pump=q=>140*speed**2*health-.021*q*q;
 let lo=0,hi=Math.sqrt(140*speed**2*health/.021);if(!off)for(let i=0;i<50;i++){const mid=(lo+hi)/2;if(pump(mid)>demand(mid))lo=mid;else hi=mid}
 const q=off?0:(lo+hi)/2,cw=mode==='maintenance'||mode==='isolated'?0:mode==='limited'?8:36;
 const line=Object.fromEntries(lines.map(l=>[l.id,losses(l,l.path==='utility'?cw:active.includes(l)?q:0,action==='resize')]));
 const head=q?demand(q):0,eta=.52+.22*health,kw=q*head/(3600*eta),hotC=q*basis.rho*basis.cp/3600,coldC=cw*basis.rho*basis.cp/3600;
 const UA=11*hx,Cmin=Math.min(hotC,coldC),Cr=Cmin?Cmin/Math.max(hotC,coldC):0,NTU=Cmin?UA/Cmin:0,exp=Math.exp(-NTU*(1-Cr)),eff=Cmin?(Math.abs(1-Cr)<1e-8?NTU/(1+NTU):(1-exp)/(1-Cr*exp)):0;
 const cap=eff*Cmin*(basis.hotLimit-basis.coldIn),removed=Math.min(duty,cap),hotIn=Cmin&&eff?basis.coldIn+removed/(eff*Cmin):null;
 const thermal={capacity:cap,removed,unmet:duty-removed,UA,eff,hotIn,hotOut:hotIn===null?null:hotIn-removed/hotC,coldIn:cw?basis.coldIn:null,coldOut:cw?basis.coldIn+removed/coldC:null};
 const availability=off?0:100*(1-outage/basis.hours),blocked=[];if(proof!=='fixture-pass')blocked.push('proof');if(!reserve||dead||standby<basis.threshold)blocked.push('redundancy');if(q<basis.minimumFlow)blocked.push('flow');if(cap<duty)blocked.push('capacity');if(availability<basis.availability)blocked.push('availability');if(Object.values(line).some(l=>l.v>3))blocked.push('velocity');
 const indices={ 'P-101A':main,'P-101B':standby,'HX-101':hx,'L-109':pipe};
 const times=Object.entries(indices).map(([id,h])=>[id,Math.max(0,(h-basis.threshold)/({'P-101A':.006*load,'P-101B':.003,'HX-101':.007*load,'L-109':.004}[id]))]).sort((a,b)=>a[1]-b[1]);
 if(times[0][1]===0)blocked.push('condition');
 return {mode,action,month,branch,q,cw,head,eta,kw,rpm:q?1450*speed:0,duty,line,thermal,hxDp:hxLoss(q),cwHxDp:12*(cw/36)**2,strainerDp:strainer(q),indices,limit:times[0][0],months:times[0][1],availability,material,outage,energy:kw*basis.hours,blocked};}
export function compare(s){const rows=Object.keys(actions).map(a=>solve(s,a)),vec=r=>[r.energy,r.material,r.outage,-r.months];return rows.map(r=>({...r,front:!r.blocked.length&&!rows.some(o=>!o.blocked.length&&vec(o).every((v,i)=>v<=vec(r)[i])&&vec(o).some((v,i)=>v<vec(r)[i]))}));}
