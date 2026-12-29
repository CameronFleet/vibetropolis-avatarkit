// The types of an open avatar: one JSON file that is a whole character. The guide is AVATARS.md. Only types: nothing here is loaded or run.
// [works] runs today. [next] is defined here but not built. The checker (check.js) has the last word; tools/kits.mjs stops if this file and the checker don't name the same things.
// Metres. Feet at y 0. The figure faces +z, and its left hand is at +x.

/** A character file, avatars/<id>.json. Plain data: no code, no addresses, at most 200 KB. */
export interface Avatar {
  /** [works] Version of this format. Always 1. */
  avatar: 1;
  /** [works] Small letters, digits and dashes, 2 to 32. Also the file's name. */
  id: string;
  /** [works] At most 24 letters. */
  name: string;
  /** [works] Who made it, at most 32 letters. */
  by?: string;
  /** [works] One line for the chooser, at most 90 letters. */
  about?: string;
  /** [works] How the whole figure is drawn. */
  style: Style;
  /** [works] How it stands, walks and runs. Default easy. */
  gait?: Gait;
  /** [works] Additive XYZ rotations in degrees, 24 keys total. */
  motion?: Partial<Record<'idle' | 'walk' | 'run' | 'jump' | 'emote', MotionClip>>;
  /** [works] Your palette: a name and '#rrggbb'. Parts use the names, so that one change recolours everything. */
  colours: Record<string, string>;
  /** [works] Where nine joints are when the figure stands still. The right side is the mirror of the left. */
  rig: Rig;
  /** [works] What it is made of, sorted into slots. At most 160 parts in the whole file. */
  parts: Partial<Record<Slot, Part[]>>;
  /** [works] Choices for a slot, 1 to 12 each: { hair: { Quiff: [parts], Buns: [parts] } }. The first one is worn unless the player picks another. */
  options?: Partial<Record<Slot, Record<string, Part[]>>>;
  /** [works] Alternate outfits for plain worlds ('rome' or 'lamp'). No place uses them at the moment, so leave them out. */
  outfits?: { rome?: Outfit; lamp?: Outfit };
}
/** Replaces what it names and keeps the rest. */
export interface Outfit {
  /** [works] */ style?: Style; parts?: Partial<Record<Slot, Part[]>>; options?: Partial<Record<Slot, Record<string, Part[]>>>;
}
/** [works] Where a part belongs. A game may leave a slot off and put its own hat or armour there. */
export type Slot = 'body' | 'face' | 'hair' | 'hat' | 'top' | 'legs' | 'feet' | 'hand' | 'back' | 'mark';

/** The drawing styles are ours, because they are code. You pick one. */
export interface Style {
  /** [works] */
  kind: keyof StyleKind;
  /** [works] Size of the pattern: stitches, blocks, dots, measuring lines. 0.01 to 4. Default 1, for pixel 0.035. */
  size?: number;
  /** [works] How strong the style shows, 0 to 1.5. Default 1, for pixel 0.42. */
  strength?: number;
}
export interface StyleKind {
  /** [works] Soft and made by hand. */ clay: 1;
  /** [works] Flat facets, plain colours. */ facet: 1;
  /** [works] Cubes. Every face is made of small squares. */ block: 1;
  /** [works] As real as the street's light allows: cloth, wire, leather, skin. */ real: 1;
  /** [works] A picture from an arcade screen. */ pixel: 1;
  /** [works] Neon tubes. Parts of 'light' glow, the rest is black glass and metal. */ neon: 1;
  /** [works] Broad brush strokes, cool in the dark, warm in the light. */ paint: 1;
  /** [works] A 1990s console: corners jump, few colours. */ retro: 1;
  /** [works] Folded and cut paper. */ paper: 1;
  /** [works] Black ink with a white edge, drawn again seven times a second. */ ink: 1;
  /** [works] Painted, fired clay with fine cracks. */ glaze: 1;
  /** [works] An unfinished model with measuring lines. */ grid: 1;
}

/** Nine places as [x, y, z], from the ground. Give the left side: x above 0. Knees, elbows and head have to be in the right order from top to bottom. */
export interface Rig {
  /** [works] */ hips: Place;
  /** [works] The waist: the upper body turns here. */ spine: Place;
  /** [works] Where the head sits on the neck, not the middle of the head. */ head: Place;
  /** [works] The shoulder. */ upperArm: Place;
  /** [works] The elbow. */ lowerArm: Place;
  /** [works] The wrist. */ hand: Place;
  /** [works] The hip joint of the leg. */ upperLeg: Place;
  /** [works] The knee. */ lowerLeg: Place;
  /** [works] The ankle. */ foot: Place;
}
type Place = [number, number, number];

/** Every number is a factor from 0 to 3 with 1 as usual, unless it says otherwise. Looks never change the rules: everybody walks and runs at the same speed. */
export interface Gait {
  /** [works] The manner to start from; the numbers below change it further. */
  kind?: keyof GaitKind;
  /** [works] Up and down. */ bounce?: number;
  /** [works] Hips and shoulders from side to side. */ sway?: number;
  /** [works] Swing of the arms. */ arms?: number;
  /** [works] How far knees and elbows bend. */ knee?: number; elbow?: number;
  /** [works] Leaning forward when running. */ lean?: number;
  /** [works] Quicker or slower steps. */ pace?: number;
  /** [works] Longer or shorter steps. */ stride?: number;
  /** [works] That arm stays bent, because it carries something. */ hold?: 'left' | 'right' | 'both';
  /** [works] 4 to 30: moves in so many pictures a second, like stop motion. */ frames?: number;
  /** [works] Degrees the whole figure stands sideways, -90 to 90. */ turn?: number;
  /** [works] Degrees the arms stick out, 0 to 85. */ spread?: number;
  /** [works] Degrees it stoops, 0 to 40. */ hunch?: number;
}
export interface MotionClip {
  /** [works] Two to eight evenly spaced poses. Unspecified joints have zero offset. */
  keys: Array<Partial<Record<'head' | 'spine' | 'leftUpperArm' | 'rightUpperArm' | 'leftLowerArm' | 'rightLowerArm' | 'leftHand' | 'rightHand' | 'leftUpperLeg' | 'rightUpperLeg' | 'leftLowerLeg' | 'rightLowerLeg' | 'leftFoot' | 'rightFoot' | 'propA' | 'propB', [number, number, number]>>>;
  /** [works] Idle or emote only. Other clips follow the game. */
  seconds?: number;
  /** [works] Smooth by default. */
  ease?: 'smooth' | 'linear';
}
export interface GaitKind {
  /** [works] Relaxed. The default. */ easy: 1; /** [works] */ bouncy: 1; /** [works] Knees and elbows hardly bend. */ stiff: 1; /** [works] Slow and swaying. */ heavy: 1;
  /** [works] */ light: 1; /** [works] For square bodies. */ blocky: 1; /** [works] A clockwork toy. */ windup: 1; /** [works] Hardly any legs, for long robes. */ float: 1;
}

/** One piece of the figure. These fields work for every shape; each shape adds its own. */
export interface Part {
  /** [works] Rotate one rigid accessory around its at point, on head, spine or hips. */
  swing?: 'propA' | 'propB';
  /** [works] */
  shape: 'ball' | 'loft' | 'limb' | 'tube' | 'box' | 'plate' | 'pixels';
  /** [works] The joint it hangs on, by its name in the rig. Not for a limb. On an arm or leg joint the part is made for both sides, mirrored. 'leftHand' or 'rightFoot' name one side. */
  on?: keyof Rig | Sided;
  /** [works] true: also mirrored to the other side, for parts on hips, spine or head: eyes, ears, buttons. */
  both?: boolean;
  /** [works] Only this side, for parts that would be made twice. */
  side?: 'left' | 'right';
  /** [works] Metres from the joint. A limb ignores at, turn and scale: it follows the joints. */
  at?: Place;
  /** [works] Degrees round x, then y, then z. */
  turn?: Place;
  /** [works] 0.05 to 5. */
  scale?: number;
  /** [works] A name from colours, or '#rrggbb'. */
  colour?: string;
  /** [works] Another colour for the right-hand one of a pair. */
  colourRight?: string;
  /** [works] Colour of the inside of something thin: a hood, a cloak. */
  lining?: string;
  /** [works] What it is made of. Default plain. */
  mat?: keyof Material;
  /** [works] 0 to 2.5: shines by itself. */
  glow?: number;
  /** [works] 0 to 1: mirrors the street. */
  shine?: number;
  /** [works] true: a small detail that is left out further away. */
  fine?: boolean;
  /** [works] 0 to 1: the lower part follows the legs. For skirts, coats and robes. */
  drape?: number;
  /** [works] Corners round it, 3 to 40. Default by size. The first thing to lower when there are too many triangles. */
  seg?: number;
  /** [works] Steps between two rings or points, 0 to 6. */
  smooth?: number;
  /** [works] true, for a loft: hard edges between the rings. */
  sharp?: boolean;
  /** [works] 1 to 30: number of folds, for rings that have a wave. */
  folds?: number;
  /** [works] Bumps and dents, at most 24: [x, y, z, how far around, how much]. The same on both sides. Faces are made with this. */
  push?: [number, number, number, number, number][];
}
type Sided = 'leftUpperArm' | 'leftLowerArm' | 'leftHand' | 'rightUpperArm' | 'rightLowerArm' | 'rightHand' | 'leftUpperLeg' | 'leftLowerLeg' | 'leftFoot' | 'rightUpperLeg' | 'rightLowerLeg' | 'rightFoot';
/** Stitches, hairs and veins show in the styles clay and real. The other styles draw their own surface over it. light, fur and jelly work in every style. */
export interface Material {
  /** [works] */ plain: 1; cloth: 1; knit: 1; quilt: 1; felt: 1; leather: 1;
  /** [works] */ skin: 1; hair: 1; dough: 1;
  /** [works] */ metal: 1; tin: 1; marble: 1; sequin: 1;
  /** [works] Fine wire, as in a fencing mask. */ mesh: 1;
  /** [works] A lamp or neon tube. */ light: 1;
  /** [works] Moss or fur. Drawn in seven layers, so its triangles count seven times. */ fur: 1;
  /** [works] See-through. What is inside shows. */ jelly: 1;
}
/** [works] One ring of a loft or limb: height, half width, half depth, shift in x, shift in z, squareness (2 round, 8 nearly square), wave. The first two are needed. */
export type Ring = number[];

/** A ball or egg, or a piece of one. */
export interface Ball {
  /** [works] Radius, or three: half width, half height, half depth. */
  size: number | Place;
  /** [works] From and to in degrees, from the top (0) to the bottom (180). [0, 90] is a cap. */
  cut?: [number, number];
  /** [works] false: a cut ball stays open. */
  shut?: boolean;
  /** [works] 2 round, up to 10 nearly a cube. */
  square?: number;
}
/** A shape turned on a lathe, that may also be flat, bent or square: heads, hats, pots, skirts. */
export interface Loft {
  /** [works] 2 to 60 rings. Heights in metres from the joint. */
  rings: Ring[];
  /** [works] From and to in degrees, 0 is the front: only a piece of the way round, such as a visor or an open coat. */
  open?: [number, number];
  /** [works] true: no lid on top and bottom. */
  hollow?: boolean;
}
/** One skin along a whole arm, leg or trunk, that bends at the joints. */
export interface Limb {
  /** [works] body runs hips, spine, head. arm runs shoulder, elbow, wrist. leg runs hip, knee, ankle. Arms and legs are made for both sides. */
  chain: 'body' | 'arm' | 'leg';
  /** [works] Heights are counted in joints: 0 the first, 1 the second, 2 the third. 0.5 is halfway, 2.3 a little beyond. */
  rings: Ring[];
  /** [works] How softly it bends, 0 to 0.5. Default 0.16. */
  bend?: number;
  /** [works] none: open ends. */
  cap?: 'flat' | 'none';
}
/** A round string through points: hair, straps, staffs, tails, neon. Give either path or coil. */
export interface Tube {
  /** [works] 2 to 60 points from the joint. The line runs smoothly through them; smooth 1 keeps the corners. */
  path?: Place[];
  /** [works] Radius, or one for each point. */
  r: number | number[];
  /** [works] true: the end joins the beginning. */
  loop?: boolean;
  /** [works] 0.05 to 4: below 1 it becomes a ribbon. */
  flat?: number;
  /** [works] A spiral instead of a path: how often it goes round, and rings with heights and radii. */
  coil?: { turns: number; rings: Ring[] };
}
export interface Box {
  /** [works] Width, height and depth: whole lengths, not halves. */
  size: Place;
  /** [works] Width of the cut edge. Default 0.012. 0 is sharp. */
  edge?: number;
}
/** A flat thing cut from a sheet: badges, wings, collars, leaves. */
export interface Plate {
  /** [works] 3 to 60 corners as [x, y]. */
  outline: [number, number][];
  /** [works] Default 0.02. */
  thick?: number;
}
/** A picture made of letters, one for each dot. */
export interface Pixels {
  /** [works] At most 48 rows of 48 letters. A dot or a space is empty. */
  rows: string[];
  /** [works] The picture from behind, as if you stood there. */
  back?: string[];
  /** [works] Size of a dot, 0.01 to 0.15. */
  dot: number;
  /** [works] Default one dot. */
  thick?: number;
  /** [works] Which colour each letter is. */
  ink?: Record<string, string>;
  /** [works] The letter of the outline. The sides take the colour next to it. */
  line?: string;
}
