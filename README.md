![Vibetropolis AvatarKit • Character Studio](art/banner.svg)

<p align="center">
  <a href="https://github.com/CameronFleet/vibetropolis-avatarkit/actions/workflows/health.yml"><img alt="Test and build" src="https://github.com/CameronFleet/vibetropolis-avatarkit/actions/workflows/health.yml/badge.svg?branch=main"></a>
</p>

# Vibetropolis AvatarKit

Build a character who can walk down the street and into a game. **One JSON file** holds the silhouette, joints, colours, materials and gait. Check it locally, draw six views and watch it move in the browser.

**[Add an avatar ↗](https://vibetropolis.com/#add-avatar) · [Character guide](AVATARS.md) · [Format](format.d.ts) · [Examples](examples) · [Contribute](CONTRIBUTING.md) · [GameKit ↗](https://github.com/CameronFleet/vibetropolis-gamekit)**

## Meet the cast

Install [Bun](https://bun.sh) and build the viewer.

```sh
git clone https://github.com/CameronFleet/vibetropolis-avatarkit.git
cd vibetropolis-avatarkit
bun install --frozen-lockfile
bun run viewer
```

Open **`shots/avatars.html`** in your browser. Drag to turn the character. Switch between **Stand**, **Walk** and **Run** to see how the same joints carry two very different bodies.

| Start with | Look for | First edit |
| --- | --- | --- |
| [Small Lighthouse](examples/lighthouse.json) | A top-heavy silhouette and a slow sway | Change `gait.sway` and watch the lantern |
| [Fish Coat](examples/fishcoat.json) | A bouncy walk and mismatched boots | Change `colours.main` and check the coat in motion |

## Make it yours

```sh
cp examples/lighthouse.json my-avatar.json
bun tools/avatar.mjs look my-avatar.json
```

Open `my-avatar.png` to check the shape from six angles. Edit the JSON in a text editor. Give your character a unique `id`, a `name`, a maker credit in `by` and a short description in `about`. Keep the joints in place while you experiment with the big shapes.

Run the same command after each change. The checker reports the height, triangle count, file size and anything that needs fixing. In the viewer, select **Your own → Choose a file** to load the updated JSON. Check the feet against the ground and look for clothes that slip through the body. Materials and lighting appear in the viewer.

## Inside the kit

| Task | Source |
| --- | --- |
| Check all examples with `bun run check` | [Validation and limits](src/check.js) |
| Build the body and pose the joints | [Body](src/body.js) · [Gait](src/gait.js) |
| Render in three.js | [Drawing](src/draw.js) · [Studio lighting](src/studio.js) |
| Generate six views without a browser | [Picture renderer](src/picture.js) |

Working with an agent? Give it [AVATARS.md](AVATARS.md) and a description of what someone should recognise from across the street.

Anyone can [contribute to AvatarKit](CONTRIBUTING.md). Adding a character to the city is a separate human review. There’s no public upload form yet.

Your character stays yours. See the [kit licence](LICENCE.md).
