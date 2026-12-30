// The avatar viewer: one page, one file. Turn a character round, let it walk, put in a file of your own and see what the checks say. Nothing leaves the page.
import { THREE, G } from '../src/studio.js'; import { Avatar } from '../src/draw.js'; import { check } from '../src/check.js';
const AVATARS = Object.fromEntries(JSON.parse(document.querySelector('#cast').textContent).map(a => [a.id, a])); // put into the page by tools/viewer.mjs
const $ = s => document.querySelector(s), cv = $('#c'), R = new THREE.WebGLRenderer({ canvas: cv, antialias: true }), scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, 1, .1, 60); R.autoClear = false; R.setClearColor(0x0a0d11);
G.uAmbK.value = 1; [[.95, .42, .55], [.30, .85, .95], [.75, .85, .8], [.18, .22, .24], [.95, .78, .55], [.35, .32, .6]].forEach((c, i) => G.uAmb.value[i].set(...c)); G.uExp.value = 1.05;
// a wet floor with lines of light; the figure is drawn upside down first, then the floor over it
const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, go: { value: 0 } }, vertexShader: 'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}', fragmentShader: 'varying vec3 w;uniform float go;float ln(float x,float k){float f=fwidth(x);return smoothstep(k+f,k,abs(x));}void main(){float d=length(w.xz);vec2 g=abs(fract(vec2(w.x,w.z+go)/1.2-.5)-.5)*1.2;vec2 f=fwidth(w.xz);float e=max(smoothstep(.006+f.x,.006,g.x),smoothstep(.006+f.y,.006,g.y));vec3 c=vec3(.018,.024,.03)+vec3(.10,.42,.40)*e*.55;float a=.80;vec3 L=vec3(0.);L+=vec3(.1,.85,1.)*(ln(w.x-.95,.012)+.22*exp(-abs(w.x-.95)*9.));L+=vec3(1.,.36,.16)*(ln(w.x+.95,.012)+.22*exp(-abs(w.x+.95)*9.));c+=L*.9;float sh=smoothstep(.42,.05,length(w.xz*vec2(1.,1.2)));c*=1.-sh*.55;a=mix(a,.93,sh);gl_FragColor=vec4(mix(c,vec3(.0393,.0512,.0668)*.6,smoothstep(3.,9.,d)),mix(a,1.,smoothstep(2.5,8.,d)));}' })); floor.renderOrder = 1; const fl = new THREE.Scene(); fl.add(floor);
let mirror = true, me = null, speed = 0, yaw = .5, high = .12, near = 1, spin = true, last = 0, down = null, own = null; const fingers = new Map();
const PICK = { hair: 0, mark: 0 };
let previewAction = '';
function show(av) { me?.dispose(); me = new Avatar(av, { pick: PICK }); const signature = $('#move [data-v="emote"]');
signature.disabled = !me.motion?.emote;
signature.title = signature.disabled ? 'This avatar has no signature emote' : 'Play signature emote';
signature.setAttribute('aria-label', signature.disabled ? 'Signature unavailable for this avatar' : 'Signature');
if (previewAction === 'emote' && signature.disabled) $('#move [data-v="0"]').click(); scene.add(me.g); me.grow.value.set(0, 0, 0, 0); $('#name').textContent = av.name; $('#about').textContent = av.about || ''; const r = check(av), f = r.facts; $('#facts').textContent = f ? `${f.triangles.toLocaleString('en-GB')} triangles, ${f.height} m, ${f.kb} KB` : ''; for (const b of document.querySelectorAll('#who button')) b.setAttribute('aria-pressed', b.dataset.id === av.id); }
const KIT = parent !== window && location.hash === '#kit';
function names() { const w = $('#who'); w.replaceChildren(); for (const av of [...Object.values(AVATARS), ...(own ? [own] : [])]) { const b = document.createElement('button'); b.textContent = av === own ? av.name + ' (yours)' : av.name; b.dataset.id = av.id; b.onclick = () => show(av); w.append(b); } }
names(); show(AVATARS[new URLSearchParams(location.search).get('me')] || Object.values(AVATARS)[0]);
for (const b of document.querySelectorAll('#move button')) b.onclick = () => { previewAction = b.dataset.v; speed = +previewAction || 0; me.emoteTime = -1; for (const o of document.querySelectorAll('#move button')) o.setAttribute('aria-pressed', o === b); };
$('#open').onclick = () => $('#own').showModal(); $('#close').onclick = () => $('#own').close();
$('#file').onchange = async e => { const f = e.target.files[0]; if (f) { $('#save').hidden = true; e.target.value = ''; if (f.size > 200000) return say({ ok: false, errors: ['file: too big'], notes: [] }); $('#text').value = await f.text(); test(); } }; $('#test').onclick = () => test();
function say(r) { const o = $('#said'); o.replaceChildren(); const h = document.createElement('p'); h.textContent = r.ok ? 'Local checks passed. Close this panel to try the movement controls. Public review is separate.' : `${r.errors.length} ${r.errors.length === 1 ? 'thing has' : 'things have'} to change:`; o.append(h); const u = document.createElement('ul'); for (const t of [...r.errors, ...r.notes.map(n => 'Note: ' + n)]) { const l = document.createElement('li'); l.textContent = t; u.append(l); } if (u.children.length) o.append(u); }
$('#text').oninput = () => { $('#save').hidden = true; $('#said').replaceChildren(); };
function test() {
  const input = $('#text');
  const block = /^\s*```(?:json)?\s*([\s\S]*?)\s*```\s*$/i.exec(input.value);
  if (block) input.value = block[1];
  const r = check(input.value);
  say(r);
  $('#save').hidden = !r.ok;
  if (!r.ok) return;
  own = r.avatar;
  if (Object.hasOwn(AVATARS, own.id)) own = { ...own, id: own.id + '-2' };
  names(); show(own);
  $('#own').close();
}
$('#save').onclick = () => {
  const r = check($('#text').value);
  if (!r.ok) return say(r);
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([$('#text').value], { type: 'application/json' }));
  link.download = r.avatar.id + '.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
};
cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); fingers.set(e.pointerId, [e.clientX, e.clientY]); down = [e.clientX, e.clientY]; spin = false; };
cv.onpointermove = e => { const p = fingers.get(e.pointerId); if (!p) return; if (fingers.size === 2) { const o = [...fingers].find(([k]) => k !== e.pointerId)[1], a = Math.hypot(p[0] - o[0], p[1] - o[1]), b = Math.hypot(e.clientX - o[0], e.clientY - o[1]); near = Math.min(1.35, Math.max(.35, near * a / (b || 1))); } else { yaw -= (e.clientX - p[0]) * .009; high = Math.min(.9, Math.max(-.02, high + (e.clientY - p[1]) * .004)); } fingers.set(e.pointerId, [e.clientX, e.clientY]); };
cv.onpointerup = cv.onpointercancel = e => fingers.delete(e.pointerId); cv.addEventListener('wheel', e => { if (KIT && !e.ctrlKey) return; e.preventDefault(); near = Math.min(1.35, Math.max(.35, near * Math.exp(e.deltaY * .001))); }, { passive: false });
addEventListener('keydown', e => { if ($('#own').open) return; if (e.key === 'ArrowLeft') { yaw -= .15; spin = false; } if (e.key === 'ArrowRight') { yaw += .15; spin = false; } });
const still = matchMedia('(prefers-reduced-motion: reduce)').matches; if (still) spin = false;
function frame(now) { requestAnimationFrame(frame); const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; const w = cv.clientWidth, h = cv.clientHeight, p = Math.min(2, devicePixelRatio); if (cv.width !== Math.round(w * p) || cv.height !== Math.round(h * p)) { R.setPixelRatio(p); R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); } if (spin) yaw += dt * .35; G.uT.value += dt; floor.material.uniforms.go.value += me.v * dt; me.preview(dt, speed, previewAction);
  const H = me.height, fit = Math.max(H * 1.28, 1.35 / cam.aspect) / 2 / Math.tan(cam.fov * Math.PI / 360) * near, y = H * (near < .7 ? .5 + (.7 - near) * .9 : .5); cam.position.set(Math.sin(yaw) * Math.cos(high) * fit, y + Math.sin(high) * fit, Math.cos(yaw) * Math.cos(high) * fit); cam.lookAt(0, y, 0);
  R.clear(); if (mirror) { scene.scale.y = -1; R.render(scene, cam); scene.scale.y = 1; R.clearDepth(); } R.render(fl, cam); R.render(scene, cam); }
requestAnimationFrame(frame);
// inside the page about the kits: files come from the page round it, and go through the same check
if (KIT) { document.documentElement.classList.add('kit'); addEventListener('message', e => { if (e.source !== parent || typeof e.data?.avatar !== 'string') return; const { ok, errors, notes, facts, avatar } = check(e.data.avatar); if (ok) show(avatar); parent.postMessage({ checked: { ok, errors, notes, facts } }, '*'); }); parent.postMessage({ ready: true }, '*'); }
window.__v = { get me() { return me; }, set yaw(v) { yaw = v; spin = false; }, set near(v) { near = v; }, set plain(c) { floor.visible = false; mirror = false; R.setClearColor(c); }, show, AVATARS };
