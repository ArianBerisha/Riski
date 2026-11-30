import {en,node,t} from './ui.mjs';
export function measure(n,digits=1){
  if(!Number.isFinite(n))return '—';
  return new Intl.NumberFormat(en?'en':'de',Math.abs(n)>0&&Math.abs(n)<10**-digits?
    {notation:'scientific',maximumSignificantDigits:3}:{maximumFractionDigits:digits,minimumFractionDigits:digits}).format(n);
}
export function metric(label,n,unit,meaning,reference){
  const dl=node('dl');dl.className='metric-display';
  const dd=node('dd'),u=node('span',unit);u.className='metric-unit';
  dd.append(node('strong',measure(n)),u);dl.append(node('dt',label),dd,node('small',meaning));
  if(Number.isFinite(reference)&&Number.isFinite(n)){
    const delta=n-reference;dl.append(node('small',`${delta>0?'+':''}${measure(delta)} ${unit} · Δ ${t('Normalbetrieb','normal operation')}`));
  }return dl;
}
