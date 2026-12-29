import { test, expect } from 'bun:test';
import '../src/studio.js';
import { Avatar } from '../src/draw.js';
import { check } from '../src/check.js';
import { fit } from '../src/body.js';
import { animate, compile, rig, samples } from '../src/motion.js';
import fish from '../examples/fishcoat.json';

const av = structuredClone(fish);
av.parts.back = [{shape:'box',on:'hips',size:[.05,.08,.2],at:[0,.02,-.17],colour:'main',swing:'propA'}];
av.motion = {
  idle: { seconds: 4, keys: [{propA:[0,30,0]}, {propA:[0,-30,0]}] },
  walk: { keys: [{head:[0,10,0]},{}] },
  run: { keys: [{spine:[10,0,0]},{}] },
  jump: { keys: [{head:[-20,0,0]},{}] },
  emote: { seconds: 1.5, keys: [{leftUpperArm:[0,0,90]}, {leftUpperArm:[0,0,130]}] },
};
test('motion follows the rig and leaves legacy skin and travel unchanged', () => {
  expect(check(av).errors).toEqual([]);
  const q = fit(av), bones = rig(q);
  expect(q.joints.length).toBe(15);
  expect(bones.names[15]).toBe('propA');
  expect(bones.joints[q.props[0].start]).toBe(15);
  const actor = new Avatar(av);
  const skin = new Avatar({id:'game',style:av.style,gait:av.gait},{data:q});
  for (const model of [actor, skin]) {
    model.t = 0;
    model.pose(0);
    expect(model.bones[15].rotation.y).toBeCloseTo(Math.PI/6);
    model.emote();
    model.update(.5, 0);
    expect(model.bones[3].rotation.z).toBeGreaterThan(1.5);
    model.update(1.5, 0);
    expect(model.bones[3].rotation.z).toBeLessThan(.1);
    expect(model.g.position.toArray()).toEqual([0,0,0]);
    model.dispose();
  }
  const motion = compile(av.motion,bones.names);
  expect(samples(motion,true)).toHaveLength(20);
  for (const {time,phase,speed,jump,emote} of samples(motion,true)) {
    const turns = new Float32Array(48);
    animate(turns,motion,time,phase,speed,jump,emote);
    expect(turns.every(Number.isFinite)).toBe(true);
  }
});
test('invalid or unbounded motion never reaches playback', () => {
  for (const clip of [
    {keys:[]}, {keys:[{},{}],seconds:1e-5}, {keys:[{},{}],code:'unsafe'},
    {keys:[{}, {head:[0,90,0]}]}, {keys:[{}, {hips:[0,1,0]}]},
    {keys:[{}, {propB:[0,2,0]}]}, {keys:[{}, {head:[0,NaN,0]}]},
    {keys:Array(9).fill({})}, {keys:[{},{}],ease:'custom'},
  ]) expect(check({...av,motion:{idle:clip}}).ok).toBe(false);
  expect(check({...av,motion:{walk:{seconds:3,keys:[{},{}]}}}).ok).toBe(false);
  expect(check({...av,motion:{script:{keys:[{},{}]}}}).ok).toBe(false);
  expect(check({...av,motion:Object.fromEntries(['idle','walk','run','jump','emote'].map(k=>[k,{keys:Array(5).fill({})}]))}).ok).toBe(false);
});
