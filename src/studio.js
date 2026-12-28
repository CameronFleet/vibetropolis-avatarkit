// A light for pages that have none of their own: the viewer, and GameKit's practice street. One sun, one sky, six colours all round, and the tones of the street in threejsverse.
//   G        its dials (uniforms): uSun the direction to the sun, uSunK and uSkyK how strong sun and sky are, uAmb with uAmbK the light from six sides (+x -x +y -y +z -z), uExp the exposure, uT the time in seconds, uTime the time of day (0 day, 1 dusk, 2 night)
//   wrap     puts it into one of three's materials. `opt` holds pieces of shader: vpars, vert, after for the corners; fpars, color, normal, light for the picture.
//            They may use vW (place in the world), uT, uP (where the player is), uTime, dth() (a fine pattern to thin things out), sunM, aoM, vSunT, vSkyT, toEye
//   lambert  a plain material with it
import * as THREE from 'three'; import { light } from './light.js';
export { THREE };
export const G = { uSun: { value: new THREE.Vector3(.54, .339, -.771) }, uSunK: { value: 0 }, uSkyK: { value: 0 }, uAmb: { value: Array.from({ length: 6 }, () => new THREE.Vector3()) }, uAmbK: { value: 0 }, uExp: { value: 1 }, uT: { value: 0 }, uTime: { value: 0 }, uP: { value: new THREE.Vector3() } };
const FINISH = `uniform float uExp;vec3 finish(vec3 c){c=min(c*uExp,vec3(14.));
 mat3 A=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),B=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);
 c=A*c;vec3 a=c*(c+.0245786)-.000090537,b=c*(.983729*c+.4329510)+.238081;c=clamp(B*(a/b),0.,1.);
 float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.1);c+=(1.-smoothstep(0.,.45,l))*vec3(-.006,.002,.012);return clamp(c,0.,1.);}
float dth(){return fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));}`;
export function wrap(m, key, opt = {}, game = false) {
  const own = m.userData.u ||= {}, compile = m.onBeforeCompile;
  m.onBeforeCompile = (s, renderer) => {
    if (game) compile.call(m, s, renderer);
    Object.assign(s.uniforms, G, opt.uniforms, own);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vW;uniform float uT;uniform vec3 uP;${opt.vpars || ''}`)
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>\n${opt.vnormal || ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${opt.vert || ''}`)
      .replace('#include <project_vertex>', `#include <project_vertex>\n{vec4 q=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;\n#endif\nvW=(modelMatrix*q).xyz;}\n${opt.after || ''}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vW;uniform float uT,uTime,uSunK,uSkyK;uniform vec3 uP,uSun;${FINISH}\nfloat sunM=1.,aoM=1.;${opt.fpars || ''}`)
      .replace('#include <color_fragment>', `#include <color_fragment>\nvec3 vSunT=vec3(uSunK),vSkyT=vec3(uSkyK);\n${opt.color || ''}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n${opt.normal || ''}`)
      .replace('#include <aomap_fragment>', `vec3 toEye=normalize(cameraPosition-vW);reflectedLight.directDiffuse*=vSunT*sunM;reflectedLight.indirectDiffuse*=vSkyT*aoM;\n${opt.light || ''}`);
    if (!game) s.fragmentShader = s.fragmentShader.replace('#include <tonemapping_fragment>', 'gl_FragColor.rgb=finish(gl_FragColor.rgb);').replace('#include <fog_fragment>', '');
  };
  m.customProgramCacheKey = () => key; if (!game) { m.fog = false; m.toneMapped = false; } return m;
}
export const lambert = (key, par = {}, opt = {}) => wrap(new THREE.MeshLambertMaterial(par), key, opt);
// a plain colour. `grow` (a uniform) dissolves it from the feet up, as in draw.js
export const painted = (par = {}, grow) => { const m = lambert('paint' + (grow ? 'g' : ''), { vertexColors: true, ...par }, grow ? { fpars: 'uniform vec4 uGrow;', color: '{float h=(vW.y-uGrow.z)/1.75;float k=uGrow.x*1.5-.25;float v=smoothstep(k+.2,k-.2,h+(dth()-.5)*.02);if(uGrow.y>.5?v<=dth():v>dth())discard;}' } : {}); if (grow) m.userData.u.uGrow = grow; return m; };
light({ wrap, painted });
