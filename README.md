# Project X walker data

Routes for the web walker in the Project X client: doors, ladders, stairs, cave entrances, NPCs who take
you somewhere, teleport items, teleport spells and minigame teleports that the walker does not know yet.

Anyone can suggest a route by opening a pull request. Once it is merged into `main`, every Project X
player's walker can use it within a few minutes, with no client update.

## How a route reaches players

1. You add a line to one of the four files below and open a pull request.
2. A check runs on the pull request (`node tools/validate.mjs`). It reads every line exactly the way the
   client does and tells you what is wrong, line by line.
3. A Project X reviewer looks at it and merges it into `main`.
4. The Project X site reads `main` at most every five minutes, checks every line again with the same
   rules, and adds the routes to the live walker update that clients download. Clients pick it up
   within a few minutes more.

If a line ever fails the site's check, the site leaves just that line out and keeps the rest. If a push
breaks a whole file, or GitHub cannot be reached, the site keeps serving the last good copy, so players
never lose routes because of a bad push.

The walker merges these lines into its built-in data. A route here only **adds** to it: to fix or
remove a route the walker already has, open an issue or a pull request that explains what is wrong, and
a reviewer will sort it out.

## The files

| File | What goes in it |
|---|---|
| `transports.tsv` | Doors, gates, ladders, stairs, trapdoors, caves, agility shortcuts, boats and NPCs: anything you click at one place that takes you to another. |
| `teleportation_items.tsv` | Items that teleport you: jewellery, tablets, capes, scrolls. |
| `teleportation_spells.tsv` | Teleport spells. |
| `teleportation_minigames.tsv` | Teleports from the minigame grouping tab. |

Every file is tab-separated. The first line is the header and must stay exactly as it is. Lines that
start with `#` are comments: use them to say what a group of routes is. One route per line, columns
separated by **one tab each**, in the header's order. Empty columns are just two tabs in a row, and you
can leave off empty columns at the end of a line.

Routes go one way. For a door you can use from both sides, add two lines: one each way.

### Tiles

A tile is written `x y plane`, three whole numbers separated by single spaces: `3222 3218 0`. x and y run
from 0 to 16383; plane is the floor, 0 (ground) to 3.

## Columns

### transports.tsv

| Column | Required | What to write |
|---|---|---|
| Origin | yes | The tile you stand on to click it. |
| Destination | yes | The tile you end up on. |
| menuOption menuTarget objectID | yes | `option;target;id`: the right-click menu option, the object or NPC name, and its id. Example: `Climb-up;Ladder;16683`. No `;` inside the option or name. |
| Skills | | Skill levels needed. See [Requirements](#requirements). |
| Item IDs | | Items needed. See [Requirements](#requirements). |
| Currency | | A fare: `amount Name`, like `30 Coins`. The walker checks the player has it. |
| Quests | | Quests needed. See [Requirements](#requirements). |
| Varbits | | Game-state conditions. See [Requirements](#requirements). |
| Varplayers | | Player-variable conditions. See [Requirements](#requirements). |
| isMembers | | `Y` if it only works on members worlds; empty otherwise. |
| Duration | | How long the trip takes, in game ticks (one tick is 0.6 seconds), 0 to 1000. |
| Display info | | When the click opens a dialog, the option the walker should pick, like `Yes` or `Karamja`. |
| Consumable | | `T` or `F`: whether an item is used up. Only informational for these routes. |
| Forbidden Item IDs | | Items that must **not** be carried or worn, separated by spaces, like team capes a portal refuses. |

A plain door, both ways:

```tsv
3238 3194 0	3171 5726 0	Enter;Death's Domain;38426								2
3171 5726 0	3238 3194 0	Use;Portal;39549								2
```

An NPC who takes you to two places, picked in the dialog (two routes, one per pick):

```tsv
2800 3200 0	2700 3300 0	Talk-to;Boatman;1234								6	North shore
2800 3200 0	2900 3100 0	Talk-to;Boatman;1234								6	South shore
```

### teleportation_items.tsv

| Column | Required | What to write |
|---|---|---|
| Destination | yes | Where the teleport lands. |
| Skills | | Skill levels needed. |
| Item IDs | yes | The teleport item. List every charge or variant that works, separated by spaces (any one will do), like `2552 2554 2556`. |
| Quests | | Quests needed. |
| Varbits | | Game-state conditions. |
| Varplayers | | Player-variable conditions. |
| isMembers | | `Y` for members only. |
| Consumable | | `T` if using it uses it up (a tablet, a last charge), `F` if not. Players can tell the walker not to use items that get used up. |
| Wilderness level | yes | The highest Wilderness level it works at: `20` for most teleports, `30` for some jewellery, `0` if it does not work in the Wilderness. **A teleport without this is never used.** |
| Duration | | Ticks the teleport takes. |
| Display info | | The item name and the option or destination, like `Ring of dueling: Castle Wars`. |
| Unlocks | | `XERICS_HONOUR` if it needs that unlock (players say in their settings whether they have it). |

### teleportation_spells.tsv

| Column | Required | What to write |
|---|---|---|
| Destination | yes | Where the spell lands. |
| Skills | | The Magic level, like `25 Magic`, and anything else needed. |
| Quests | | Quests needed. |
| Wilderness level | yes | As for items: usually `20`. |
| Varbits | | Usually the spellbook: `4070=0` standard, `4070=1` Ancient, `4070=2` Lunar, `4070=3` Arceuus. |
| Varplayers | | Player-variable conditions, like a home teleport cooldown. |
| isMembers | | `Y` for members only. |
| Duration | | Ticks the spell takes. |
| Display info | yes | The spell's name, optionally followed by `: destination`. The walker can only cast spells it knows: run `node tools/validate.mjs --list spells`. |
| Item IDs | | Items besides runes (the walker works out runes itself), like a banana for Ape Atoll Teleport. |

### teleportation_minigames.tsv

| Column | Required | What to write |
|---|---|---|
| Destination | yes | Where the teleport lands. |
| Skills | | Skill levels needed. |
| Quests | | Quests needed. |
| isMembers | | `Y` for members only. |
| Varbits | | Game-state conditions. |
| Varplayers | | Player-variable conditions, like the grouping teleport cooldown `888@20`. |
| Wilderness level | yes | Usually `0`: grouping teleports do not work in the Wilderness. |
| Duration | | Ticks the teleport takes. |
| Display info | yes | The minigame's name as the grouping tab lists it. Run `node tools/validate.mjs --list minigames`. |

## Requirements

Fill in everything a route needs. The walker skips a route for players who do not meet its requirements
and finds another way, so a missing requirement sends players to a door they cannot open.

| Column | Format | Examples |
|---|---|---|
| Skills | `level Skill`, several joined by `;` with no spaces around it. Skill names as the game spells them: `node tools/validate.mjs --list skills`. Also `N Combat` (combat level), `N Quest` (quest points), `N Music` (music tracks), and `Max Total`, `Max Quest`, `Max Music` for the capes. | `70 Agility`, `65 Magic;40 Defence`, `40 Combat` |
| Quests | Quest names exactly as the walker lists them (`node tools/validate.mjs --list quests`), several joined by `;`. Finished is assumed; add `=IN_PROGRESS` or `=NOT_STARTED` when the route needs that state instead. | `Lost City`, `Dragon Slayer I;Lost City`, `Monkey Madness II=IN_PROGRESS` |
| Item IDs | Each item needed, joined by `;` (all are needed). Inside one item, several ids separated by spaces mean any one of them will do. Add `x` and a number for a quantity. | `954` (a rope), `954;36 4529` (a rope, and a candle or a lantern), `995x100` (100 coins) |
| Varbits, Varplayers | `id`, then one of `=` (equals), `>` (more than), `<` (less than), `&` (has that bit set), `@` (at least that many minutes since: cooldowns), then a number. Several joined by `;`, all must hold. | `4070=0`, `3264>10`, `892@30` |
| isMembers | `Y`, or empty. | `Y` |
| Wilderness level (teleports) | The highest Wilderness level it works at. | `20`, `30`, `0` |
| Currency (transports) | `amount Name`. | `30 Coins` |
| Forbidden Item IDs (transports) | Item ids separated by spaces. | `4513 4515` |
| Unlocks (items) | `XERICS_HONOUR`. | `XERICS_HONOUR` |

### Examples

These show the columns; the ids and tiles are made up, so always take yours from the game.

An agility shortcut that needs 70 Agility (members only):

```tsv
3120 3200 0	3124 3200 0	Squeeze-through;Crevice;12345	70 Agility						Y	4
```

A door you can only open after finishing Lost City:

```tsv
3150 3400 0	3150 3401 0	Open;Door;23456				Lost City			Y	1
```

A members-only boat that costs 30 coins, with the dialog option to pick:

```tsv
2683 3271 0	2772 3227 0	Travel;Captain Barnaby;9250			30 Coins				Y	10	Yes
```

A cave you need a rope and a light source for:

```tsv
3170 3170 0	3170 9570 0	Climb-down;Hole;34567		954;36 4529						2
```

A teleport item that needs the item (any charge of it), works up to Wilderness level 20, and is not used up:

```tsv
2440 3090 0		2552 2554 2556 2558 2560 2562 2564 2566				Y	F	20	4	Ring of dueling: Castle Wars
```

A teleport spell on the standard spellbook that needs 25 Magic:

```tsv
3213 3424 0	25 Magic		20	4070=0			4	Varrock Teleport
```

A minigame teleport with its cooldown:

```tsv
2531 3577 0			Y	3264=11	888@20	0	23	Barbarian Assault
```

## Finding tiles and ids in game

You need the Project X client (any RuneLite-based client works the same way).

1. Turn on the **Developer Tools** plugin in the plugin list and open its side panel.
2. **Tiles**: switch on **Location** and stand where you click the door or ladder: it shows your world
   point as x, y and plane. Use it, then read the tile you land on. **Tile Location** shows the tile
   under the mouse instead.
3. **Object and NPC ids**: switch on **Walls** (doors and gates), **Game Objects** (ladders, stairs,
   caves) or **NPCs** to see each one's id over it in the game. **Examine** prints the id in the chat
   when you examine something.
4. **Menu option and name**: right-click it and copy the option and name exactly as the menu shows them
   (without the colour, and without the level for NPCs).
5. **Item ids**: switch on **Inventory** to see the ids over your items, or look the item up on the
   [Old School wiki](https://oldschool.runescape.wiki) (its infobox lists the item id).
6. **Duration**: count the game ticks from the click to arriving; a little over is fine.
7. **Varbits and varplayers**: the **Varbits** inspector shows which ones change when you unlock
   something.

[explv's map](https://explv.github.io/) is handy for checking a tile.

## Testing locally

You need [Node.js](https://nodejs.org) 18 or newer, nothing else.

```sh
node tools/validate.mjs                  # check every file
node tools/validate.mjs --list quests    # quest names the walker knows (also: skills, spells, minigames, unlocks, columns)
node --test tools/validate.test.mjs      # check the validator itself
```

To try a route in game before it is merged, Project X developers can add it on the site at
*Developer portal > Walker routes*, which checks it the same way and makes it live straight away.

## Review rules

A reviewer merges a pull request when:

- the check passes;
- every route was checked in game by the person adding it (say so in the pull request);
- requirements are filled in: skills, quests, items, members, and the Wilderness level for teleports;
- the route is something any player could use, not a private or bugged spot;
- the pull request only adds routes, or clearly explains any change to an existing one;
- nothing in it is copied from somewhere that does not allow it.

`tools/rules.mjs` is a generated copy of the Project X site's own rules, so the check here and the site
always agree. Please do not edit it in a pull request; ask in the pull request if a rule looks wrong.

## Terms

This repository is source-available, not open source: all rights are reserved by Project X (see
[LICENSE](LICENSE)). You may read it and suggest changes by pull request. By opening a pull request or
otherwise contributing, you agree that Project X may use, change, adapt, publish and redistribute your
contribution, in this repository, in its products and anywhere else, without payment or credit, and you
confirm you have the right to give that permission.

See [CONTRIBUTING.md](CONTRIBUTING.md) for a step-by-step guide.
