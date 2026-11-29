#!/usr/bin/env node
// Checks the walker data files the way the Project X site and client read them.
//
//   node tools/validate.mjs                 check every file (exit code 1 when anything is wrong)
//   node tools/validate.mjs --list quests   print the quest names the walker knows
//                              (also: skills, spells, minigames, balloons, unlocks, files, columns)
//
// The rules themselves are in tools/rules.mjs, a generated copy of the site's own rules.
// No dependencies: Node 18 or newer is all it needs.

import { readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import {
  checkFile,
  FILE_SPECS,
  KNOWN_BALLOONS,
  KNOWN_MINIGAMES,
  KNOWN_SPELLS,
  QUEST_NAMES,
  SPECIAL_LEVELS,
  MAX_ENTRIES,
  UNLOCKS,
  WALKER_COLUMNS,
  WALKER_FILES,
  WALKER_SKILLS,
} from "./rules.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

// The site's limits for one file (walker-repo.ts): past these it keeps its last good copy.
const MAX_FILE_BYTES = 512 * 1024;
const MAX_LINES = 5000;

const args = process.argv.slice(2);
if (args[0] === "--list") {
  const lists = {
    quests: QUEST_NAMES,
    skills: [...WALKER_SKILLS, ...Object.keys(SPECIAL_LEVELS).map((s) => `${s} (${SPECIAL_LEVELS[s].join("-")})`), ...MAX_ENTRIES],
    spells: KNOWN_SPELLS,
    minigames: KNOWN_MINIGAMES,
    unlocks: UNLOCKS,
    balloons: KNOWN_BALLOONS,
    files: WALKER_FILES.map((f) => `${f}.tsv: ${FILE_SPECS[f].title}`),
    columns: WALKER_FILES.map((f) => `${f}.tsv: ${WALKER_COLUMNS[f].join(" | ")}`),
  };
  const list = lists[args[1]];
  if (!list) {
    console.error(`Pick one of: ${Object.keys(lists).join(", ")}`);
    process.exit(2);
  }
  for (const item of list) console.log(item);
  process.exit(0);
}

const github = process.env.GITHUB_ACTIONS === "true";
/** GitHub annotations need newlines and % escaped. */
const esc = (s) => s.replace(/%/g, "%25").replace(/\r/g, "%0D").replace(/\n/g, "%0A");

let problems = 0;
let routes = 0;
for (const file of WALKER_FILES) {
  const name = `${file}.tsv`;
  const path = join(root, name);
  let text;
  try {
    if (statSync(path).size > MAX_FILE_BYTES) {
      report(name, 1, `The file is larger than ${MAX_FILE_BYTES / 1024} KB.`);
      continue;
    }
    text = readFileSync(path, "utf8");
  } catch {
    report(name, 1, "The file is missing.");
    continue;
  }
  const result = checkFile(file, text);
  for (const issue of result.issues) report(name, issue.line, issue.reason, issue.text);
  if (result.lines.length > MAX_LINES) report(name, 1, `More than ${MAX_LINES} routes in one file.`);
  routes += result.lines.length;
  console.log(`${name}: ${result.lines.length} route${result.lines.length === 1 ? "" : "s"}, ${result.issues.length} problem${result.issues.length === 1 ? "" : "s"}`);
}

if (problems > 0) {
  console.error(`\n${problems} problem${problems === 1 ? "" : "s"} found. Fix them and run "node tools/validate.mjs" again.`);
  process.exit(1);
}
console.log(`\nAll good: ${routes} route${routes === 1 ? "" : "s"}.`);

function report(name, line, reason, text) {
  problems++;
  console.error(`${name}:${line}: ${reason}`);
  if (text) console.error(`    ${text.replace(/\t/g, " -> ")}`);
  if (github) console.log(`::error file=${name},line=${line}::${esc(reason)}`);
}
