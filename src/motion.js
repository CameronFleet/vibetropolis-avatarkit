// Optional additive pose tracks. The host alone controls translation, collisions and jump height.
import { JOINTS, PARENT } from './body.js';

export const clips = ['idle', 'walk', 'run', 'jump', 'emote'];
const record = v => v && typeof v === 'object' && !Array.isArray(v);
export function validateMotion(av, bad) {
  const props = new Set();
  for (const parts of Object.values(av.parts)) for (const p of parts) {
    if (!p.swing) continue;
    if (props.has(p.swing) || !['head','spine','hips'].includes(p.on) || p.both || p.side || p.drape || p.shape === 'limb')
      bad('swing', 'use one unmirrored rigid part per prop, attached to head, spine or hips');
    props.add(p.swing);
  }
  if (av.motion === undefined) return;
  if (!record(av.motion) || !Object.keys(av.motion).length) return bad('motion', 'give at least one clip');
  let count = 0;
  for (const [name, clip] of Object.entries(av.motion)) {
    const path = 'motion.' + name;
    if (!clips.includes(name) || !record(clip) || Object.keys(clip).some(k => !['keys','seconds','ease'].includes(k)))
      return bad(path, 'use idle, walk, run, jump or emote with keys and optional timing');
    if (clip.ease !== undefined && !['smooth','linear'].includes(clip.ease)) bad(path, 'ease must be smooth or linear');
    const keys = clip.keys;
    if (!Array.isArray(keys) || keys.length < 2 || keys.length > 8) return bad(path, 'use 2 to 8 poses');
    count += keys.length;
    if (clip.seconds !== undefined && (!['idle','emote'].includes(name) || !Number.isFinite(clip.seconds) ||
        clip.seconds < Math.max(.6, keys.length * .14) || clip.seconds > (name === 'idle' ? 12 : 3)))
      bad(path, 'seconds only for idle (up to 12) or emote (up to 3), at least 0.6 and 0.14 per key');
    for (const [i, key] of keys.entries()) {
      if (!record(key)) return bad(path, 'each pose is a map from joints to XYZ degrees');
      for (const [joint, xyz] of Object.entries(key)) {
        const limit = props.has(joint) ? 120 : joint === 'head' ? 65 : joint === 'spine' ? 35 :
          JOINTS.includes(joint) && /Arm|Hand/.test(joint) ? 150 :
          JOINTS.includes(joint) && /Leg|Foot/.test(joint) ? 25 : 0;
        if (!limit || !Array.isArray(xyz) || xyz.length !== 3 || xyz.some(n => !Number.isFinite(n) || Math.abs(n) > limit))
          bad(path + '.keys.' + i + '.' + joint, limit ? 'use three angles within ±' + limit : 'unknown or unavailable joint');
      }
    }
  }
  if (count > 24) bad('motion', 'at most 24 poses across all clips');
}

// Keep the original 15-joint mesh for older games. New renderers attach up to two accessory bones.
export function rig(q) {
  const names = JOINTS.slice(), parents = PARENT.slice(), rest = q.joints.slice();
  const joints = q.props?.length ? q.joint.slice() : q.joint;
  for (const { name, parent, pivot, start, end } of q.props || []) {
    for (let i = start; i < end; i += 4) joints[i] = names.length;
    names.push(name);
    parents.push(parent);
    rest.push(pivot);
  }
  return { names, parents, rest, joints };
}

export function compile(motion, names) {
  if (!motion) return null;
  const out = {};
  for (const [name, clip] of Object.entries(motion)) {
    const keys = clip.keys.map(key => {
      const angles = new Float32Array(names.length * 3);
      for (const [joint, xyz] of Object.entries(key)) {
        const i = names.indexOf(joint);
        if (i >= 0) angles.set(xyz.map(n => n * Math.PI / 180), i * 3);
      }
      return angles;
    });
    out[name] = { keys, linear: clip.ease === 'linear', seconds: clip.seconds || (name === 'idle' ? 4 : 2) };
  }
  return out;
}

function layer(turns, clip, phase, weight, once = false) {
  if (!clip || weight <= 0) return;
  const keys = clip.keys, n = keys.length;
  const pos = once ? phase * (n + 1) - 1 : (phase % 1) * n;
  const i = Math.floor(pos), a = keys[i], b = keys[once ? i+1 : (i+1)%n];
  const f = pos-i, t = clip.linear ? f : f*f*(3-2*f);
  for (let j=0; j<turns.length; j++) turns[j] += weight*((a?.[j] || 0)*(1-t)+(b?.[j] || 0)*t);
}

export function animate(turns, motion, time, phase, speed, jump, emote) {
  if (!motion) return;
  const air = jump?.air || 0;
  const moving = Math.min(1, speed / .9), running = Math.max(0, Math.min(1, (speed-3.6)/3.9));
  const show = motion.emote && emote >= 0 && emote < motion.emote.seconds;
  const ground = 1-air;
  const mix = show ? Math.min(1, emote*8, (motion.emote.seconds-emote)*8) : 0;
  layer(turns, motion.idle, time/(motion.idle?.seconds || 1), ground*(1-moving)*(1-mix));
  layer(turns, motion.walk, phase/(2*Math.PI), ground*moving*(1-running)*(1-mix));
  layer(turns, motion.run, phase/(2*Math.PI), ground*moving*running*(1-mix));
  if (air) layer(turns, motion.jump, (1-jump.rise)/2, air, true);
  if (show) layer(turns, motion.emote, emote/motion.emote.seconds, ground, true);
}

// Same authored poses for the checker and the private moderation contact sheet.
export function samples(motion, midpoints = false) {
  const result = [];
  for (const name of clips) {
    const clip = motion?.[name];
    if (!clip) continue;
    const once = name === 'jump' || name === 'emote', n = clip.keys.length;
    for (let i=0; i<n; i+=midpoints ? .5 : 1) {
      const u = once ? (i+1)/(n+1) : i/n;
      result.push({ name, time: u*clip.seconds, phase: u*2*Math.PI, speed: name==='run'?8:name==='walk'?1.5:0,
        jump: name==='jump'?{air:1,rise:1-2*u}:null, emote: name==='emote'?u*clip.seconds:-1 });
    }
  }
  return result;
}
