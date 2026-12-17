// Builds docs/device-collection.html: one self-contained file (no server needed).
// Run: bun docs/device-collection/build.ts
import { $ } from 'bun';

const root = decodeURIComponent(new URL('../../', import.meta.url).pathname).replace(
  /^\/([A-Za-z]:)/,
  '$1'
);
const b64 = async (path: string) =>
  Buffer.from(await Bun.file(path).arrayBuffer()).toString('base64');
const fromGit = async (ref: string) =>
  Buffer.from(await $`git -C ${root} show ${ref}`.arrayBuffer()).toString('base64');

const built = await Bun.build({
  entrypoints: [`${root}docs/device-collection/gallery.ts`],
  target: 'browser',
  minify: true,
});
if (!built.success) {
  console.error(built.logs);
  process.exit(1);
}
const script = (await built.outputs[0]?.text()) ?? '';

const shots = `${root}src/content/work/greenline/screens/`;
const assets = {
  // The first commit's models, read from git history
  dracoJs: await Bun.file(
    `${root}node_modules/three/examples/jsm/libs/draco/gltf/draco_decoder.js`
  ).text(),
  macbook: await fromGit('617ad34:public/models/macbook-pro.glb'),
  iphone: await fromGit('617ad34:public/models/iphone-11.glb'),
  screenLaptop: `data:image/webp;base64,${await b64(`${shots}laptop.webp`)}`,
  screenTablet: `data:image/webp;base64,${await b64(`${shots}tablet.webp`)}`,
  screenPhone: `data:image/webp;base64,${await b64(`${shots}phone.webp`)}`,
};

const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>ExtBeacon device collections</title>
<style>
*{box-sizing:border-box;margin:0}
body{background:#111113;color:#F4F4F1;font-family:system-ui,Segoe UI,sans-serif;padding:32px 32px 120px}
canvas{position:fixed;inset:0;width:100vw;height:100vh;z-index:0;pointer-events:none}
main,#pick{position:relative;z-index:1}
h1{font-size:30px;letter-spacing:-.02em}.lead{color:#8B8D93;margin:6px 0 28px;max-width:60ch}
section{margin-bottom:44px}
header{display:flex;justify-content:space-between;gap:16px;align-items:flex-start;margin-bottom:14px;border-bottom:1px solid #2a2a2e;padding-bottom:12px}
h2{font-size:20px}header p{color:#8B8D93;margin-top:4px;max-width:70ch;font-size:14px}
button{background:transparent;color:#F4F4F1;border:1px solid #3a3a3f;border-radius:10px;padding:10px 16px;font:inherit;font-weight:600;cursor:pointer;white-space:nowrap}
button:hover{background:#1c1c20}button[aria-pressed=true]{background:#FF5A1F;border-color:#FF5A1F;color:#111113}
.row{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:16px}
.card{border:1px solid #2a2a2e;border-radius:14px;overflow:hidden}
.view{height:340px;cursor:grab;touch-action:none}.view:active{cursor:grabbing}
.card span{display:block;padding:10px 14px;color:#8B8D93;font-size:14px;border-top:1px solid #2a2a2e;background:#111113}
#pick{position:fixed;left:0;right:0;bottom:0;padding:16px 32px;background:#111113ee;border-top:1px solid #2a2a2e}
@media(max-width:700px){body{padding:20px 16px 120px}header{flex-direction:column}}
</style></head><body>
<canvas id="gl"></canvas>
<main><h1>Device collections</h1>
<p class="lead">Drag any device to turn it. Each collection shows the laptop, tablet and phone with a sample project screen. Pick one and tell Claude which.</p>
<div id="collections"></div></main>
<div id="pick">Nothing picked yet</div>
<script>window.__ASSETS=${JSON.stringify(assets)};</script>
<script type="module">${script.replace(/<\/script/g, '<\\/script')}</script>
</body></html>`;

await Bun.write(`${root}docs/device-collection.html`, html);
console.log('wrote docs/device-collection.html', Math.round(html.length / 1024), 'KB');
