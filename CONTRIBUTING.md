# Contributing routes

Thanks for helping the walker get around. This guide takes you from "the walker does not know this door"
to a merged pull request. The column reference is in [README.md](README.md#columns).

## Before you start

- Check the route works in game, from the tile you write down, for an account that meets the
  requirements you list. If you can, also check that an account *without* them is refused.
- Check the walker does not already know it: if the walker happily uses the door already, it is in its
  built-in data and does not belong here. To fix a route it has wrong, open an issue and say what is
  wrong instead.

## Step by step

1. **Fork** this repository and create a branch, or use GitHub's "edit file" button on the file.
2. **Pick the file**: the most specific one for the kind of route (see the table in
   [README.md](README.md#the-files)): `agility_shortcuts.tsv` for a shortcut, `npcs.tsv` for an NPC,
   `boats.tsv`, `charter_ships.tsv`, `fairy_rings.tsv`, `spirit_trees.tsv` and so on, `transports.tsv`
   for doors, ladders, stairs and caves, and the `teleportation_*.tsv` files for teleports.
   `node tools/validate.mjs --list files` lists them.
3. **Collect the details in game** (see [Finding tiles and ids](README.md#finding-tiles-and-ids-in-game)):
   the tile you click from, the tile you land on, the menu option, the name and the id.
4. **Write the requirements.** This matters most: the walker skips a route for players who do not meet
   its requirements and goes another way. Fill in:
   - **Skills**: `70 Agility`, several as `65 Magic;40 Defence`. Combat level `40 Combat`, quest points
     `32 Quest`.
   - **Quests**: the walker's quest names, `Lost City`, several as `Lost City;Dragon Slayer I`. Add
     `=IN_PROGRESS` or `=NOT_STARTED` when it needs that state rather than finished. List the names with
     `node tools/validate.mjs --list quests`.
   - **Items**: item ids joined by `;` when all are needed; ids separated by spaces when any one will do;
     `995x100` for 100 coins. A rope and a light source: `954;36 4529`.
   - **Members**: `Y` when it only works on members worlds.
   - **Varbits / Varplayers**: `id=value`, `id>value`, `id<value`, `id&bit` or `id@minutes` (cooldown).
   - **Teleports**: the **Wilderness level** it works up to (`20` for most, `30` for some jewellery, `0`
     when it does not work in the Wilderness). A teleport without it is never used.
   - **Fare** (transports): `30 Coins`.
5. **Add the line** under a `#` comment that says what it is. Columns are separated by **single tabs**
   (not spaces: check your editor does not turn tabs into spaces). Add the way back as its own line if it
   works both ways.
6. **Run the check** with Node.js 18 or newer:

   ```sh
   node tools/validate.mjs
   ```

   Fix anything it reports. It tells you the file, the line and what is wrong.
7. **Open a pull request** and fill in the checklist. The same check runs on GitHub.

## Examples with requirements

The ids and tiles here are made up; the formats are what matter. Tabs are shown as `→`.

An agility shortcut needing 70 Agility, members only:

    3120 3200 0 → 3124 3200 0 → Squeeze-through;Crevice;12345 → 70 Agility → → → → → → Y → 4

A quest-locked door (Lost City finished):

    3150 3400 0 → 3150 3401 0 → Open;Door;23456 → → → → Lost City → → → Y → 1

A members-only boat with a 30 coin fare, picking "Yes" in the dialog:

    2683 3271 0 → 2772 3227 0 → Travel;Captain Barnaby;9250 → → → 30 Coins → → → → Y → 10 → Yes

A teleport item that needs the item, works up to Wilderness level 20 and is not used up:

    2440 3090 0 → → 2552 2554 2556 → → → → Y → F → 20 → 4 → Ring of dueling: Castle Wars

A fairy ring stop: no Origin, the tile you arrive on, and the code in Display info (fairy_rings.tsv
columns are Origin, Destination, Skills, Item IDs, Quests, Varbits, Duration, Display info):

    → 2996 3114 0 → → → → → 5 → AIQ

A new fairy ring: just its own tile, Destination and Display info empty:

    2412 4434 0 → → → → → → 5

A spirit tree: a boarding row by the tree (with the menu), and the tree as a stop (with its menu line):

    2543 3167 0 → → Travel;Spirit Tree;1293 → → Tree Gnome Village
    → 3185 3508 0 → → → Tree Gnome Village;The Grand Tree → → 2 → 4: Grand Exchange

A charter ship to Catherby for 460 coins (charter_ships.tsv puts the fare straight after the menu):

    2674 3141 0 → 2792 3417 1 → Charter;Trader Crewmember;9318 → 460 Coins → → → 6 → Catherby

The README has the same examples with real tabs, ready to copy.

## Networks: fairy rings, spirit trees and the like

Network files (fairy rings, spirit trees, gnome gliders, quetzals, hot air balloons, magic mushtrees,
Wilderness obelisks and the Kourend minecarts) have two kinds of row instead of trips:

- a **boarding row**: Origin filled, Destination empty, with the menu option where the file has one
  (a fairy ring's row is just its tile);
- a **stop row**: Destination filled, Origin empty, with the Display info the walker picks it by (a
  fairy ring code, a spirit tree menu line, a glider destination). No menu and no fare on a stop row.

The walker joins every boarding row to every stop row of the file, so adding one stop makes it
reachable from every existing ring or tree. Requirements on either row apply to the trip. A fairy
ring code is three capital letters, A-D then I-L then P-S; the Dramen or Lunar staff is handled by the
walker, so do not put it in Item IDs.

## What makes a good pull request

- Small and focused: one area or one kind of route per pull request.
- A short note on where you tested it and with what account (levels, quests, members or not).
- Comments in the file that say what the routes are.
- No changes to `tools/rules.mjs`: it is generated from the Project X site's own rules. If a rule looks
  wrong, say so in the pull request.

## Terms

By opening a pull request or otherwise contributing, you agree that Project X may use, change, adapt,
publish and redistribute your contribution, in this repository, in its products and anywhere else,
without payment or credit, and you confirm you have the right to give that permission (the routes are
your own work, not copied from somewhere that does not allow it). The repository is source-available
with all rights reserved: see [LICENSE](LICENSE).
