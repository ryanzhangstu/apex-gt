# Game assets

[build.mjs](../build.mjs) embeds these files into the game so solo races work offline.

| Files | Use | Source |
| --- | --- | --- |
| `dusk.jpg` | Sunset sky | [Belfast Sunset (Pure Sky)](https://polyhaven.com/a/belfast_sunset_puresky) |
| `alps.jpg` | Mountain panorama | [Alps Field](https://polyhaven.com/a/alps_field) |
| `road.jpg` | Track surface | [Asphalt 02](https://polyhaven.com/a/asphalt_02) |
| `grass.jpg` | Ground cover | [Grass Ground](https://polyhaven.com/a/grass_ground) |
| `rock.jpg` | Rock surfaces | [Rock Face](https://polyhaven.com/a/rock_face) |

Poly Haven provides these environments and surface textures under CC0. The four `*-card.jpg` images appear in the circuit selector. The game embeds the Barlow Condensed license alongside the Three.js license in the generated HTML.

The `grid-*-wide.webp` and `grid-*-tall.webp` previews are rendered from the game's own circuits. To refresh them after a scene change, run `npm run build`, then `node tests/showroom.mjs` with Chrome installed, followed by `node tests/showroom.mjs --truck` for the `haul-*` truck previews, then `npm run build` again. The camera captures extra space around the car for different screen sizes.
