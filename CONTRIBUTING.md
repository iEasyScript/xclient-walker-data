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
2. **Pick the file**: `transports.tsv` for anything you click at a place (doors, ladders, NPCs,
   shortcuts, boats), `teleportation_items.tsv`, `teleportation_spells.tsv` or
   `teleportation_minigames.tsv` for teleports.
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

The README has the same examples with real tabs, ready to copy.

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
