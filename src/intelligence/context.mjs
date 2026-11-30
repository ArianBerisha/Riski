// One transport contract for the generator AND the twin. Unknown channels remain null.
export const schema='pl-tm-101.signals/1';
export const channels={
 flow_m3h:['FT-101','m³/h'],head_kpa:['P-101A','kPa'],power_kw:['P-101A','kW'],rpm:['P-101A','rpm'],
 hx_dp_kpa:['PDT-102','kPa'],hot_in_c:['TT-102','°C'],hot_out_c:['TT-103','°C'],
 cold_in_c:['TT-201','°C'],cold_out_c:['TT-202','°C'],cw_m3h:['FT-201','m³/h'],removed_kw:['HX-101','kW'],
 line_dp_kpa:['L-109','kPa'],line_v_ms:['L-109','m/s'],line_bore_m:['L-109','m']
};
export function snapshot(r){
 const h=r.thermal,l=r.line['L-109'];
 return {schema,project:'PL-TM-101',provenance:'synthetic-solver',pump:'P-101'+r.branch,
  signals:{flow_m3h:r.q,head_kpa:r.head,power_kw:r.kw,rpm:r.rpm,hx_dp_kpa:r.hxDp,hot_in_c:h.hotIn,hot_out_c:h.hotOut,cold_in_c:h.coldIn,cold_out_c:h.coldOut,cw_m3h:r.cw,removed_kw:h.removed,line_dp_kpa:l.dp,line_v_ms:l.v,line_bore_m:l.D}};
}
