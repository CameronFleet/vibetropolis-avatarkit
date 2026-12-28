// From the kit root, run bun tools/avatar.mjs
//   avatar.mjs [files]        checks characters (no names: all in avatars/, or in examples/)
//   avatar.mjs look <file>    checks it, then draws it from six sides to <file>.png, without a browser
import fs from 'fs'; import zlib from 'zlib'; import { check } from '../src/check.js'; import { picture, png } from '../src/picture.js';
const A = process.argv.slice(2), see = A[0] === 'look' && A.shift(); if (see && !A.length) { console.log('which file? avatar.mjs look my-character.json'); process.exit(1); }
const D = fs.existsSync('avatars') ? 'avatars/' : 'examples/', L = A.length ? A : fs.readdirSync(D).filter(f => f.endsWith('.json')).map(f => D + f); let bad = 0;
for (const f of L) { const r = check(fs.readFileSync(f, 'utf8')); if (!r.ok) bad++; console.log(`${r.ok ? 'ok ' : 'NO '} ${f}  ${r.facts ? `${r.facts.triangles} triangles (${r.facts.asked} as written), ${r.facts.height} m, ${r.facts.kb} KB` : ''}`); for (const e of r.errors) console.log('   must change: ' + e); for (const w of r.notes) console.log('   note: ' + w);
  if (see && r.ok) { const p = picture(r.avatar), o = f.replace(/\.json$/, '') + '.png'; fs.writeFileSync(o, png(p, zlib)); console.log(`   ${o}: ${p.views.join(', ')}. Styles and materials only show in the viewer (avatars.html)`); } }
process.exit(bad ? 1 : 0);
