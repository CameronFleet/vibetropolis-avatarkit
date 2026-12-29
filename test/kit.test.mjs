// AvatarKit by itself: bun test, in this folder. Needs no browser.
import { test } from './plain.mjs'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import { execFileSync } from 'node:child_process';
import { check, RULES } from '../src/check.js'; import { fit, JOINTS, PARENT } from '../src/body.js'; import { pose, manner } from '../src/gait.js';
const K = new URL('..', import.meta.url).pathname, read = f => fs.readFileSync(K + f, 'utf8'), all = fs.readdirSync(K + 'examples').filter(f => f.endsWith('.json'));
for (const f of all) test('example ' + f, () => { const r = check(read('examples/' + f)); assert.deepEqual(r.errors, []); assert.ok(r.facts.triangles <= RULES.triangles); });
test('the guide shows the lighthouse as it is in examples/', () => assert.equal(read('AVATARS.md').match(/```json\n([\s\S]*?)```/)[1], read('examples/lighthouse.json')));
test('a broken file is refused with a reason', () => { const a = JSON.parse(read('examples/lighthouse.json')); a.run = 'https://example.com/x.js'; const r = check(JSON.stringify(a)); assert.equal(r.ok, false); assert.ok(r.errors.length); assert.equal(check('{').ok, false); });
test('body and walk share one order of joints, and stay finite', () => { const a = JSON.parse(read('examples/fishcoat.json')), q = fit(a); assert.equal(JOINTS.length, PARENT.length); assert.equal(q.joints.length, JOINTS.length); const p = pose(q.joints, manner(a.gait), 1, 3, 2, new Float32Array(45)); assert.ok([...p.turns, p.up].every(Number.isFinite)); assert.ok(Math.max(...q.index) < q.position.length / 3); });
test('the command draws a picture', () => { const d = fs.mkdtempSync(path.join(os.tmpdir(), 'avatarkit-')); fs.copyFileSync(K + 'examples/lighthouse.json', d + '/a.json'); execFileSync(process.execPath, [K + 'tools/avatar.mjs', 'look', d + '/a.json']); assert.equal(fs.readFileSync(d + '/a.png').subarray(1, 4).toString(), 'PNG'); fs.rmSync(d, { recursive: true }); });
test('drawing asks for a light, and works with the one from studio.js', () => {
  // Studio registers lighting globally. Exercise first import in a fresh process.
  execFileSync(process.execPath, ['-e', `
    import assert from 'node:assert/strict';
    import { readFileSync } from 'node:fs';
    import { Avatar } from './src/draw.js';
    const a = JSON.parse(readFileSync('examples/fishcoat.json', 'utf8'));
    assert.throws(() => new Avatar(a), /no light yet/);
    await import('./src/studio.js');
    const v = new Avatar(a);
    v.update(.016, 3);
    assert.ok(v.height > .5);
    assert.ok(v.g.children.length);
    v.dispose();
  `], { cwd: K });
});
test('the light has everything the drawing asks for', () => { // an unknown name in a shader only shows in a browser, as an invisible character
  const D = fs.readFileSync(new URL('../src/draw.js', import.meta.url), 'utf8'), S = fs.readFileSync(new URL('../src/studio.js', import.meta.url), 'utf8'), names = s => new Set(s.match(/\b[uv][A-Z][A-Za-z]*\b/g)), said = s => new Set([...s.matchAll(/(?:uniform|varying|attribute)\s+\w+\s+([^;]+);/g)].flatMap(m => m[1].split(',').map(x => x.replace(/\[.*/, '').trim())));
  const known = new Set([...said(D), ...said(S)]); for (const n of names(D)) if (!known.has(n) && !new RegExp(`(vec[234]|float) [^;]*\\b${n}\\b\\s*=|\\.${n}\\b`).test(D + S)) assert.fail(n + ' is used in draw.js, but the light doesn\'t have it');
});
