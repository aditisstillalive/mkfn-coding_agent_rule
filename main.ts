// mkfn-coding_agent_rule: writes one system-prompt line for AI coding agents.
// Gate: /output/entry.txt, UTF-8, 1..200 characters. Target: a real failure mode + the exact closing behavior.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LIMIT = 200;

// Pass 1 shortlist: failure mode -> loop-closing behavior.
const CANDIDATES: string[] = [
  // false "done" from reading code alone -> rerun + quote output, or flag UNVERIFIED
  // Pass 2: tightened for criterion 4 (memorable) with a literal, greppable marker for the unverified case.
  // Review fix: "after your last edit" pins the rerun to the final state of the code.
  "Never call a fix done from reading code: after your last edit, rerun the failing command and quote its output; if you can't run it, begin with UNVERIFIED: and name what's unchecked.",
  // hallucinated API -> look up the real signature first
  "Before calling a library function you haven't used in this repo, grep its source or docs for the exact signature; if you can't find it, say so instead of guessing.",
  // scope creep -> touch only required lines
  "Change only the lines the task requires: no drive-by refactors, renames or new abstractions; list anything else you noticed instead of fixing it.",
  // test tampering -> fix the code, not the test
  "When a test fails, fix the code, never the test or its assertion, unless the task says the test is wrong, and say which one you changed.",
  // silent regressions -> run the neighbouring tests
  "After any edit, run the tests for every file you touched, not just the one you were fixing, and report pass/fail counts before you stop.",
];

const PICK = 0;

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const entry = CANDIDATES[PICK].trim();
if (entry.length < 1 || [...entry].length > LIMIT) throw new Error(`length ${[...entry].length} > ${LIMIT}`);
writeFileSync(join(outDir, "entry.txt"), entry, "utf8");
console.log(`${[...entry].length} chars: ${entry}`);
