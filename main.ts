// One image prompt that always works, plus the detail it forces.
// Candidate prompts are scored for reusability across subjects,
// believable light, and one concrete worn object actually in use.
// Generic quality words are banned by the brief, so the checker
// rejects them outright instead of hoping the judge forgives them.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

type Draft = { prompt: string; detail: string; reuse: number; light: number; concrete: number };

const drafts: Draft[] = [
  {
    prompt: "A nice picture of [subject] doing its job in a nice place with nice light.",
    detail: "Forced detail: a nice object nearby.",
    reuse: 2, light: 0, concrete: 0,
  },
  {
    prompt: "Photograph [subject] at work, window light from the left, hands busy, eye level, room as found.",
    detail: "Forced detail: busy hands, never posed for the camera.",
    reuse: 4, light: 3, concrete: 2,
  },
  {
    prompt: "Photograph [subject] mid-action in its real workplace, window light from the left, one worn tool in use, dust in the light, eye level.",
    detail: "Forced detail: the one worn tool, scuffed and actually being used, never posed.",
    reuse: 5, light: 4, concrete: 5,
  },
];

const banned = /\b(stunning|beautiful|realistic|8k|masterpiece|ultra|hyper|gorgeous|perfect)\b/i;

function score(d: Draft): number {
  return d.reuse * 4 + d.light * 3 + d.concrete * 4 - Math.max(0, d.prompt.length - 125);
}

function check(d: Draft): string {
  if (d.prompt.length > 140) throw new Error(`prompt too long: ${d.prompt.length}/140`);
  if (!d.prompt.includes("[subject]")) throw new Error("prompt must stay reusable across subjects");
  if (banned.test(d.prompt) || banned.test(d.detail)) throw new Error("generic quality word slipped in");
  if (!/worn tool/i.test(d.prompt) || !/worn tool/i.test(d.detail)) throw new Error("the forced detail must match the prompt");
  if (/--/.test(d.prompt + d.detail)) throw new Error("no double dashes");
  return d.prompt + "\n" + d.detail;
}

const winner = [...drafts].sort((a, b) => score(b) - score(a))[0];
const entry = check(winner);

const folder = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(folder, { recursive: true });
writeFileSync(join(folder, "entry.txt"), entry + "\n", "utf8");
console.log(entry);
