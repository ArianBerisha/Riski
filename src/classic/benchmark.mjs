import {deriveCandidate} from './derive.mjs';
import {observations} from './reviewed.mjs';
// Network impact per traffic volume, deliberately NOT registered as a personal mode.
const scope={modeId:'all-road-network',period:'2023',geography:'Great Britain',population:'GB road traffic system',role:'network impact, all road users',inclusion:'DfT national reported road casualty series',territorialBasis:'Great Britain road network',sourceUrl:observations[0].sourceUrl};
const traffic={...scope,id:'GB-2023-total-road-mileage',kind:'measured-exposure',locator:'Table 1: Traffic (billion vehicle miles), 2023',reported:334,scale:1e9,reportedUnit:'vehicle_mile',amount:334*1e9*1.609344,unit:'vehicle_km',precision:'published mileage rounded in billions'};
export const benchmarks=[['fatality',1624,'Killed',5],['reported_casualty',132977,'All casualties',398]].map(([outcome,count,label,published])=>{
 const candidate=deriveCandidate({...scope,id:'GB-network-'+outcome,kind:'observed-events',expectedUnit:'vehicle_km',outcome,count,locator:'Table 1: '+label+', 2023'},traffic);
 return {...candidate,use:'network-benchmark-only',publishedPerBillionVehicleMiles:published,checkLocator:'Table 2',publicationYear:2024};
});
