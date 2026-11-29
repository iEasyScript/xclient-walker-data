## What this adds

<!-- Which routes, and where. For example: "The two doors into the Lumbridge cellar, both ways." -->

## How I tested it

<!-- Where you checked it in game, and with what account: levels, quests, members or not. -->

## Checklist

- [ ] I used every route in game, from the tiles written in the file.
- [ ] Requirements are filled in: skills, quests, items, members, and the Wilderness level for teleports.
- [ ] Each route is in the most specific file for its kind (shortcuts in agility_shortcuts.tsv, fairy ring stops in fairy_rings.tsv, and so on).
- [ ] Network rows (fairy rings, spirit trees and the like) are boarding rows (Origin only) or stop rows (Destination only, with the code or menu line in Display info).
- [ ] Routes that work both ways have a line each way.
- [ ] `node tools/validate.mjs` passes.
- [ ] This only adds routes (or I explained above what an existing one gets wrong).
- [ ] I did not edit `tools/rules.mjs`.
- [ ] Nothing here is copied from somewhere that does not allow it.
- [ ] I agree that Project X may use, change, adapt, publish and redistribute this contribution, as described in LICENSE and CONTRIBUTING.md.
