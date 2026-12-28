// The characters are drawn in the light of the page they stand in. That page hands over its own light once, before the first character is made:
//   light({ wrap, painted })      wrap(material, key, options) puts the light into one of three's materials, painted(options, grow) makes a plain coloured one
// A page without a light of its own takes the one in studio.js: import './studio.js' is enough. What draw.js asks of `wrap` stands there.
let L = null; const need = () => { if (!L) throw Error('AvatarKit has no light yet: import its studio.js, or call light({ wrap, painted }) first'); return L; };
export const light = given => { L = given; };
export const wrap = (...a) => need().wrap(...a), painted = (...a) => need().painted(...a);
