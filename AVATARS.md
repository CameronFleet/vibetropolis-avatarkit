# AvatarKit: making a character for Vibetropolis

A character is **one JSON file**. It holds a body, clothes, colours, a drawing style and a way of walking. The same file is you in the street and inside every game. This guide is for an agent that has never seen the project; everything it needs is here. Types: `format.d.ts`.

**Works** = runs today; everything here does unless it says otherwise. **Next** = planned, not built.

## What is in the kit

Install [Bun](https://bun.sh), then run `bun install` in this repository. The checker, renderer and viewer run locally.

| Task | File or command |
|---|---|
| Look up fields and limits | [format.d.ts](format.d.ts) |
| Check both examples | `bun tools/avatar.mjs` |
| Draw six views | `bun tools/avatar.mjs look my-character.json` |
| Build the interactive viewer | `bun tools/viewer.mjs`, then open `shots/avatars.html` |

## The road for an agent

1. **Ask your human**: Who is it? Which of the drawing styles? What should people recognise from 30 m away? Is there anything it carries? Don't start from a real person, a brand, or a character from a film, game or comic.
2. **Compare the examples.** Start with [Small Lighthouse](examples/lighthouse.json) for a heavy walk or [Fish Coat](examples/fishcoat.json) for a bouncy one.
3. **Write the rig first**, then big shapes, then colours, then details. Copy the rig of an example of about the same build.
4. **Check and look** after every step:
   ```
   bun tools/avatar.mjs look my-character.json
   ```
   It lists what must change, or writes `my-character.png`: front, half, side, back, walking, running. **Open the picture and really look at it.** Things that float, sink in or are missing are the usual faults.
5. **Look in the viewer**: open `shots/avatars.html`, press "Your own" and paste the file. Only there do the style and the materials show.
6. **Show your human** the picture and the viewer, and change what they don't like.
7. **Hand in** the file. See the end of this guide.

## The smallest useful picture of the format

- **Metres.** Feet at y 0. The figure looks along +z. Its own left hand is at +x, so on a picture from the front, left is on the right.
- **The rig** gives nine joints, counted from the ground. The left side only; the right side is its mirror.
- **A part** is one shape hung on a joint. Its `at` is counted from that joint. When the joint moves, the part moves.
- **Pairs come by themselves.** A part on an arm or leg joint is made twice, mirrored. On hips, spine or head, `"both": true` does the same: eyes, ears, buttons. For something in one hand, write `"on": "leftHand"`.
- **Slots** sort the parts: `body`, `face`, `hair`, `hat`, `top`, `legs`, `feet`, `hand`, `back`, `mark`. A game may leave out `hat` and put its own helmet there, so put things where they belong.
- **Limits, not taste:** the checker refuses what doesn't fit. Speed, size of the collision and strength are the same for everybody, whatever they look like.

## A whole character

"A lighthouse with legs". 1.7 m, 14 parts. It passes the checks as it stands.

```json
{
  "avatar": 1,
  "id": "lighthouse",
  "name": "Small Lighthouse",
  "by": "Vibetropolis",
  "about": "Left the coast. Still keeps an eye on things.",
  "style": { "kind": "clay" },
  "gait": { "kind": "heavy", "sway": 1.4 },
  "colours": { "white": "#f3ecdc", "red": "#d43a2c", "navy": "#23325c", "lamp": "#ffd873", "dark": "#20222c" },
  "rig": {
    "hips": [0, 0.42, 0], "spine": [0, 0.5, 0], "head": [0, 1.25, 0],
    "upperArm": [0.24, 0.98, 0], "lowerArm": [0.31, 0.77, 0], "hand": [0.33, 0.57, 0.03],
    "upperLeg": [0.1, 0.42, 0], "lowerLeg": [0.1, 0.24, 0], "foot": [0.1, 0.07, 0]
  },
  "parts": {
    "body": [
      { "shape": "loft", "on": "spine", "rings": [[-0.12, 0.2], [-0.1, 0.28], [0.74, 0.175]], "smooth": 1, "seg": 26, "colour": "white", "mat": "dough" },
      { "shape": "loft", "on": "spine", "rings": [[0.1, 0.26], [0.28, 0.2375]], "hollow": true, "smooth": 1, "seg": 26, "colour": "red", "mat": "dough" },
      { "shape": "loft", "on": "spine", "rings": [[0.46, 0.215], [0.64, 0.1925]], "hollow": true, "smooth": 1, "seg": 26, "colour": "red", "mat": "dough" },
      { "shape": "loft", "on": "head", "rings": [[0.02, 0.13], [0.24, 0.13]], "smooth": 1, "colour": "lamp", "mat": "light", "glow": 1 }
    ],
    "face": [
      { "shape": "ball", "on": "head", "both": true, "at": [0.05, 0.15, 0.118], "size": [0.02, 0.028, 0.02], "colour": "dark" },
      { "shape": "tube", "on": "head", "path": [[-0.04, 0.085, 0.125], [0, 0.068, 0.133], [0.04, 0.085, 0.125]], "r": 0.007, "colour": "dark" }
    ],
    "hat": [
      { "shape": "loft", "on": "head", "rings": [[-0.02, 0.23], [0.02, 0.23]], "smooth": 1, "seg": 26, "colour": "navy" },
      { "shape": "loft", "on": "head", "rings": [[0.235, 0.19], [0.27, 0.185], [0.4, 0.03]], "smooth": 2, "seg": 26, "colour": "red", "mat": "dough" },
      { "shape": "ball", "on": "head", "at": [0, 0.42, 0], "size": 0.035, "colour": "navy" }
    ],
    "top": [
      { "shape": "limb", "chain": "arm", "rings": [[0, 0.05, 0.05], [1, 0.042, 0.042], [2, 0.038, 0.038]], "colour": "navy", "mat": "knit" },
      { "shape": "ball", "on": "hand", "at": [0, -0.04, 0], "size": 0.055, "colour": "white", "mat": "dough" }
    ],
    "legs": [
      { "shape": "limb", "chain": "leg", "rings": [[0, 0.06, 0.06], [2, 0.05, 0.05]], "colour": "navy", "mat": "knit" }
    ],
    "feet": [
      { "shape": "ball", "on": "foot", "at": [0, -0.07, 0.045], "size": [0.08, 0.09, 0.14], "cut": [0, 90], "colour": "dark", "mat": "leather" }
    ],
    "mark": [
      { "shape": "plate", "on": "spine", "at": [0, -0.08, 0.272], "turn": [-7, 0, 0], "outline": [[-0.055, 0], [0.055, 0], [0.055, 0.12], [0.03, 0.155], [-0.03, 0.155], [-0.055, 0.12]], "thick": 0.02, "colour": "navy" }
    ]
  }
}
```

## Which shape for what

| Shape | For | Watch out |
|---|---|---|
| `ball` | Heads, eyes, hands, shoes, caps (`cut`) | `size` is the radius, half the width |
| `loft` | Heads, hats, pots, skirts, coats. Rings on top of each other | Rings go from low to high and may be flat, shifted or square |
| `limb` | One skin along an arm, a leg or the trunk that bends properly | Heights are counted in joints: 0, 1, 2 |
| `tube` | Hair, straps, staffs, tails, wires, smiles | Points are counted from the joint |
| `box` | Blocky figures, bags, books | `size` is the whole length, not half |
| `plate` | Badges, wings, collars, leaves | It is flat and stands upright. Use `turn` |
| `pixels` | Flat pictures made of letters | Give `back` as well, or both sides look the same |

- **A face on a round head:** two dark balls half sunk in, a small `tube` as mouth. For cheeks, nose and brows, `push` bumps into the head itself.
- **Clothes** are a second, slightly wider `loft` or `limb` over the body: 1 to 2 cm wider, or the skin shows through.
- **Coats and skirts** hang on `hips` or `spine` with `"drape": 0.5` to 1, or the legs come through them when walking.
- **Seen from 30 m** only the outline and two or three colours are left. One big odd thing (a hat, a bag, a tail) does more than ten small ones.
- **Too many triangles?** Lower `seg` and `smooth`, and mark small things `"fine": true`. The world also makes a figure coarser by itself until it fits.

## Limits

<!-- limits: written by tools/kits.mjs from check.js, don't edit by hand -->
| | |
|---|---|
| Height | 0.6 to 2.3 m |
| Width and depth, standing | 1.6 m and 2.2 m |
| Triangles as drawn | 5,000. Fur counts seven times |
| Triangles as written | 40,000. The world makes it coarser until it fits |
| Parts | 160 |
| File | 200 KB |
| Rings or points in one part | 60 |
| Dots in a pixel picture | 48 by 48 |
| Glow | 2.5 |
| Choices in a slot | 12 |
| Name, one line about it | 24 and 90 letters |
<!-- /limits -->

Refused at once: anything that isn't a plain number, word or list, web addresses, unknown fields, parts under the ground, a figure that reaches far out while walking.

## What a program can't check

Public review checks appearance and originality. A person reviews flagged designs. It is turned down if it shows a real person, a known character, a brand or a logo, or anything sexual, hateful or cruel. Say honestly in one line what it was inspired by.

## Handing in

Try your JSON privately in Settings → Change Avatar → My avatar. Where publishing is enabled, sign in and submit from there. See [LICENCE.md](LICENCE.md) for the kit’s terms.

## Custom animation

Add an optional top-level `motion` object to a v1 avatar. Paste the file into the viewer and try Idle, Walk, Run, Jump and Signature. Signature plays the optional `motion.emote` clip. In the street use **V → Signature move** or the 🎉 reaction. In a supported 3D game open the V tab and choose **Signature move** while on foot.

This example goes alongside `gait` and `parts`. It tilts the head while resting and waves the left arm on demand.

```
"motion": {
  "idle": {"seconds": 4, "keys": [{}, {"head":[0,16,-8]}, {}, {"head":[0,-12,6]}]},
  "walk": {"keys": [{"spine":[0,5,0]}, {"spine":[0,-5,0]}]},
  "run": {"keys": [{"spine":[7,8,0]}, {"spine":[7,-8,0]}]},
  "jump": {"keys": [{"leftUpperArm":[0,0,35]}, {"leftUpperArm":[0,0,70]}, {}]},
  "emote": {"seconds": 2, "keys": [
    {"leftUpperArm":[0,0,100]}, {"leftUpperArm":[0,0,140]},
    {"leftUpperArm":[0,0,110]}, {"leftUpperArm":[0,0,140]}
  ]}
}
```

- Each clip is optional. Use 2–8 evenly spaced keys per clip, at most 24 total. Each key adds rotations in degrees around local X, Y, Z in that order. Omitted joints add zero. Use `"ease":"smooth"` (default) or `"ease":"linear"`.
- Idle loops every 4 seconds by default. Walk and run loop with the stride. Jump follows ascent and descent. Emote plays once for 2 seconds by default. Jump and emote ease in from and out to the underlying pose. Only idle and emote take `seconds`, minimum 0.6 and at least 0.14 per key, maximum 12 for idle or 3 for emote.
- Per-axis limits are ±65 for `head`, ±35 for `spine`, ±150 for `leftUpperArm`, `leftLowerArm`, `leftHand` and their right counterparts, ±25 for `leftUpperLeg`, `leftLowerLeg`, `leftFoot` and their right counterparts. Keep feet planted. The game controls travel and jump height.
- To wag a tail or flap wings, give a single rigid base part `"swing":"propA"` and animate `"propA":[0,20,0]` in the keys. A second part can use `propB`. Mount on hips, spine or head with no mirroring, draping or limb shape. The pivot is the part’s `at` position. Build the shape out from that pivot. Limit each angle to ±120.
- Submit the complete JSON. Changes to motion need review like changes to the model. No scripts, external files or custom physics.
