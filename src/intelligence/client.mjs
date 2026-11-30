export function localLab(url=location){return url.protocol==='http:'&&['127.0.0.1','localhost'].includes(url.hostname)&&url.port==='8765'}
export async function api(path,body,signal){
 if(!localLab())throw Error('Local service required: http://127.0.0.1:8765/industrial.html');
 const res=await fetch('/ii/v1/'+path,{method:body===undefined?'GET':'POST',headers:body===undefined?{}:{'Content-Type':'application/json'},body:body===undefined?undefined:JSON.stringify(body),credentials:'omit',cache:'no-store',signal:signal??AbortSignal.timeout(20000)});
 const data=await res.json();if(!res.ok)throw Error(typeof data.detail==='string'?data.detail:`HTTP ${res.status}`);return data;
}
export function taskFor(id){if(id==='HX-101'||['PDT-102','TT-102','TT-103'].includes(id))return 'hx';if(id==='P-101A'||id==='SI-101A')return 'pump';if(['R-101','J-101','FT-101'].includes(id))return 'process';return null}
