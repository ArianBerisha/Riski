import {basis,actions} from './model.mjs';
import {operating} from './operations.mjs';
import {project} from '../prediction/series.mjs';
export function plantProjection(horizon,{load=1,eventDay=15,proof='unknown'}={}){
  if(!Number.isInteger(eventDay)||eventDay<1||eventDay>365)throw RangeError('eventDay');
  const inputs={load,eventDay,proof,source:'synthetic reactor cooling loop',basis,actions,monthDays:365/12,plannedHoursPerDay:basis.hours/365};
  const cases=[
    ['baseline','normal','base',load],['improvement','normal','base',.8],['degradation','worn','base',load],
    ['failure','failed','base',load],['standby','standby','base',load],['preventive','normal','clean',load],
    ['replacement','normal','replace',load],['optimization','normal','speed',load]
  ].map(([id,event,action,l])=>({id,assumptions:{event,action,load:l,eventDay,interventionDay:0,proof},
    step(day,prev){
      const month=day/inputs.monthDays,scenario=day>=eventDay?event:'normal';
      const r=operating({month,scenario,proof,load:l},action);
      const planned=day*inputs.plannedHoursPerDay,initialOutage=actions.find(a=>a[0]===action)[6];
      const window=Math.max(0,planned-initialOutage)-Math.max(0,planned-inputs.plannedHoursPerDay-initialOutage);
      const hours=r.running?window:0,energy=(prev?.energy??0)+r.power*hours,uptime=(prev?.uptime??0)+hours;
      return {health:100*Math.min(r.main,r.hx,r.vessel),pump:100*r.main,
        fouling:100*(1-r.hx),capacity:r.cooling,energy,uptime,availability:planned?100*uptime/planned:null,
        life:r.life,maintenance:r.life<=0?1:0,co2:energy*basis.grid+r.material*basis.materialFactor,
        blocked:r.blocked,everBlocked:Boolean(prev?.everBlocked||r.blocked.length),scenario};
    }}));
  return project('plantlife','cooling-loop/2 + daily-integration/1',inputs,horizon,cases);
}
