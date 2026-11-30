import {basis,actions} from './model.mjs';
import {operating} from './operations.mjs';
import {project} from '../prediction/series.mjs';
export function plantProjection(horizon,{load=1,eventDay=15,proof='unknown',startMonth=0,current}={}){
  if(!Number.isInteger(eventDay)||eventDay<1||eventDay>365)throw RangeError('eventDay');
  const inputs={load,eventDay,proof,startMonth,current,source:'synthetic reactor cooling loop',basis,actions,monthDays:365/12,plannedHoursPerDay:basis.hours/365};
  const cases=[
    ['baseline','normal','base',load],['improvement','normal','base',.8],['degradation','worn','base',load],
    ['failure','failed','base',load],['standby','standby','base',load],['preventive','normal','clean',load],
    ['replacement','normal','replace',load],['optimization','normal','speed',load],
    ...(current?[['current',current.scenario,current.action,load]]:[])
  ].map(([id,event,action,l])=>({id,assumptions:{event,action,load:l,eventDay:id==='current'?0:eventDay,interventionDay:0,proof},
    step(day,prev){
      const month=startMonth+day/inputs.monthDays,scenario=id==='current'||day>=eventDay?event:'normal';
      if(month>24)return Object.fromEntries([...['health','pump','fouling','capacity','energy','uptime','availability','life','maintenance','co2','flow','head','power','outlet'].map(k=>[k,null]),['blocked',['horizon']],['everBlocked',true],['scenario',scenario]]);
      const r=operating({month,scenario,proof,load:l},action);
      const planned=day*inputs.plannedHoursPerDay,initialOutage=actions.find(a=>a[0]===action)[6];
      const window=Math.max(0,planned-initialOutage)-Math.max(0,planned-inputs.plannedHoursPerDay-initialOutage);
      const hours=r.running?window:0,energy=(prev?.energy??0)+r.power*hours,uptime=(prev?.uptime??0)+hours;
      const service=planned<initialOutage,blocked=service?[...new Set([...r.blocked,'maintenance','flow','capacity'])]:r.blocked;
      return {month,service,flow:service?0:r.flow,head:service?0:r.head,power:service?0:r.power,outlet:service?null:r.outlet,
        health:100*Math.min(r.main,r.hx,r.vessel),pump:100*r.main,
        fouling:100*(1-r.hx),capacity:service?0:r.cooling,energy,uptime,availability:planned?100*uptime/planned:null,
        life:r.life,maintenance:r.life<=0?1:0,co2:energy*basis.grid+r.material*basis.materialFactor,
        blocked,everBlocked:Boolean(prev?.everBlocked||blocked.length),scenario};
    }}));
  return project('plantlife','cooling-loop/2 + daily-integration/1',inputs,horizon,cases);
}
