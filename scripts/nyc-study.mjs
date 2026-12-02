// Run from the checkout, no API key or package installation required.
import {writeFile} from 'node:fs/promises';
import {loadStudy} from '../src/mobility/urban-data.mjs';
const [area,year,path]=process.argv.slice(2);
if(!area||!year||!path)throw Error('Usage: node scripts/nyc-study.mjs union 2024 study.json');
const study=await loadStudy(area,Number(year),AbortSignal.timeout(60000));
await writeFile(path,JSON.stringify(study.raw),{flag:'wx'});
console.log(`${study.network.length} physical segments; ${study.observations.length} geolocated reports. ${study.raw.retrieved}`);
