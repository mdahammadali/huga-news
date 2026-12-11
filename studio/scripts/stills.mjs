// Contact-sheet stills for QA (bundles once, so 30 frames take about a minute instead of ten).
//   node scripts/stills.mjs <CompId> [frames per beat=1]      -> out/stills/<CompId>/NNN.jpg + sheet.jpg
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition, openBrowser} from '@remotion/renderer';
import {execFileSync} from 'node:child_process';
import {mkdirSync, rmSync, readdirSync} from 'node:fs';
import {resolve} from 'node:path';

const [id, per = '1'] = process.argv.slice(2);
const dir = resolve('out', 'stills', id);
rmSync(dir, {recursive: true, force: true});
mkdirSync(dir, {recursive: true});
const serveUrl = await bundle({entryPoint: resolve('src/index.ts'), publicDir: resolve('public')});
const chromiumOptions = {gl: 'angle'};
const puppeteerInstance = await openBrowser('chrome', {chromiumOptions});
const composition = await selectComposition({serveUrl, id, puppeteerInstance, chromiumOptions});
const n = composition.durationInFrames;
const beats = composition.props.timings?.beats;
let frames = [0];
if (beats) {
  frames = [];
  let cur = 0; // same clock as src/timeline.ts (LEAD 10, GAP 12, TAIL 45)
  beats.forEach((b, i) => {
    const dur = (i ? 0 : 10) + Math.ceil(b.duration * 30) + (b.clip ? 2 : 12) + (i === beats.length - 1 ? 45 : 0);
    for (let k = 1; k <= +per; k++) frames.push(Math.min(n - 1, cur + Math.round((dur * k) / (+per + 0.25))));
    cur += dur;
  });
}
for (const [i, frame] of frames.entries())
  await renderStill({serveUrl, composition, frame, output: `${dir}/${String(i).padStart(3, '0')}.jpg`, imageFormat: 'jpeg', scale: beats ? 0.4 : 1, puppeteerInstance, chromiumOptions});
await puppeteerInstance.close({silent: true});
const cols = composition.width > composition.height ? 4 : 8;
if (frames.length > 1)
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', `${dir}/%03d.jpg`, '-vf', `scale=480:-2,tile=${cols}x${Math.ceil(frames.length / cols)}`, '-frames:v', '1', `${dir}/sheet.jpg`]);
console.log(readdirSync(dir).length, 'files in', dir);
