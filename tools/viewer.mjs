// The avatar viewer as one page that works by itself:  viewer.mjs [page to write] [character files or folders ...]
// Without names: shots/avatars.html with all of avatars/, or of examples/ if there is no such folder. The page is never put online by this tool.
import fs from 'fs'; import path from 'path'; const [OUT = 'shots/avatars.html', ...given] = process.argv.slice(2), KIT = new URL('..', import.meta.url).pathname;
const files = (given.length ? given : [fs.existsSync('avatars') ? 'avatars' : KIT + 'examples']).flatMap(f => fs.statSync(f).isDirectory() ? fs.readdirSync(f).filter(n => n.endsWith('.json')).sort().map(n => path.join(f, n)) : [f]);
const r = await Bun.build({ entrypoints: [KIT + 'viewer/viewer.js'], minify: true, target: 'browser' }); if (!r.success) { console.error(r.logs); process.exit(1); }
const code = (await r.outputs[0].text()).replace(/<\/script/gi, '<\\/script'), cast = JSON.stringify(files.map(f => JSON.parse(fs.readFileSync(f, 'utf8')))).replaceAll('<', '\\u003c');
fs.mkdirSync(path.dirname(OUT), { recursive: true }); fs.writeFileSync(OUT, fs.readFileSync(KIT + 'viewer/viewer.html', 'utf8').replace('CAST', () => cast).replace('CODE', () => code)); console.log(OUT, Math.round(fs.statSync(OUT).size / 1000) + ' KB', files.length + ' characters');
