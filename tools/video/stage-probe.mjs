// Dò một vài cảnh dàn cảnh (không quay video): BASE=http://localhost:5221 NOVIDEO=1 PROBE_DIR=/tmp/probe OUT=/tmp/out node tools/video/stage-probe.mjs <vùng> <cue1,cue2,…>
// Ra ảnh có vòng đỏ ở đúng vật được khoanh (PROBE_DIR/<vùng>/<cue>.png) để soát bằng mắt trước khi quay thật.
import { recordRun } from './record-party.mjs';
const [region, cues] = process.argv.slice(2);
process.env.STAGE_ONLY = cues;
const r = await recordRun(region, region === 'village' ? 'maze' : 'maze');
console.log(JSON.stringify(r, null, 1));
