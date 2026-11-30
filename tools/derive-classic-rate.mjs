import {readFileSync} from 'node:fs';
import {deriveCandidate} from '../src/classic/derive.mjs';
const [events,exposure]=process.argv.slice(2);
if(!events||!exposure)throw Error('Usage: node tools/derive-classic-rate.mjs events.json exposure.json');
const read=path=>JSON.parse(readFileSync(path,'utf8'));
console.log(JSON.stringify(deriveCandidate(read(events),read(exposure)),null,2));
