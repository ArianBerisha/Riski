// Only independently reviewed primary extracts belong here. No new extract was verified in this release.
export const reviewedRates=Object.freeze([]);
export function admit(record,rows){
  const r={...record},mode=rows.get(r.modeId);
  if(!mode||mode.id==='car'||mode.status==='notSeparated')throw Error('Unknown group or protected car model');
  for(const key of ['id','sourceTitle','locator','population','geography','period','studyDesign','outcomeDefinition','quality','transferNotes','reviewer','exposureDefinition'])if(typeof r[key]!=='string'||!r[key].trim())throw Error('Missing '+key);
  if(r.status!=='reviewed'||!['official-statistics','primary-study','systematic-review','meta-analysis'].includes(r.sourceType)||!/^https:\/\//.test(r.sourceUrl)||!Number.isInteger(r.publicationYear)||r.publicationYear<1900||r.outcome!=='fatality')throw Error('Unreviewed source or outcome');
  // The current editor collects distance only. Never convert time or trip rates by assumed speed/occupancy.
  if(r.unit!==mode.exposure_unit||r.unit!=='person_km'||!Number.isFinite(r.estimate)||r.estimate<=0)throw Error('Incompatible rate');
  if(r.interval!=null){const {lower,upper,level,method}=r.interval;if(!Number.isFinite(lower)||!Number.isFinite(upper)||lower<0||lower>r.estimate||upper<r.estimate||!(level>0&&level<1)||typeof method!=='string'||!method.trim())throw Error('Invalid parameter interval')}
  return {...mode,status:'reviewedRate',activeId:r.id,sourceType:r.sourceType,originalVerified:true,reviewed:r,interval:r.interval??null};
}
