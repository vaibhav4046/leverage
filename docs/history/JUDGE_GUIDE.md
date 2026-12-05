# Judge Leverage in three minutes

Everything below is checkable. Nothing on this page is a claim you have to take on trust.

---

## If you have three minutes and no terminal

Everything below can be checked without cloning anything. These are live. One page
executes; everything else is a recording, and every other mutating route answers 403.

| What | Where |
|---|---|
| A real mission, run while you watch | <https://useleverage.vercel.app/app/live> |
| The recorded mission, event by event | <https://useleverage.vercel.app/app/missions/LVR-f8f72d56> |
| The mission a model planned, not a committed plan | <https://useleverage.vercel.app/app/missions/LVR-31eacf88> |
| The handoff, scrubbable | the replay on the landing page, under "A worker fails. The work does not." |
| What free models built, playable | <https://useleverage.vercel.app/demo> |
| Every measured number and its methodology | <https://useleverage.vercel.app/benchmarks> |
| What the deployment thinks of itself | <https://useleverage.vercel.app/api/v1/health> |
| Source | <https://github.com/vaibhav4046/leverage> |

The deployment hires from a hosted pool of free-tier models and executes their work
as RocketRide pipelines. The live page runs one bounded mission per visitor; every
other mission on the site is a recording, and the pages say which is which.

---

## 0 · The idea, in ten seconds

Your best model should decide the architecture. It should not spend the same premium
compute writing the fortieth boilerplate test.

Leverage sits under a frontier host model and gives it a workforce: it decomposes the
mission, hires the cheapest *capable* model for each task, verifies every result, and when
a worker fails it transfers that worker's understanding to a replacement instead of
starting over.

---

## 1 · See a real mission (60 seconds)

```bash
npm install
npm run dev
```

Open <http://localhost:3000/app/missions> and open the recorded run, **or** run one live:

```bash
npm run fixture:reset
npm run mission -- --inject-429
```

The benchmark fixture is a receipt-splitting library where **the tests exist and the
implementation does not**. Test files are outside every task's write scope, so a worker
physically cannot pass by weakening an assertion.

What you should see in the timeline:

```
auction.completed   Winner: Pool · best-free — 72 task fit · 70 verified success over 28 prior jobs · free route, no spend
worker.hired        Hired Pool · best-free as Backend Engineer
provider.rate_limit Pool · best-free: INJECTED 429 rate limit
checkpoint.created  Checkpoint cp_e79faf1d95be: 196 tokens captured from 453 of context (57% smaller)
worker.hired        Hired kodro-tutor as Backend Engineer
verification.passed "Implement money helpers" verified — quality 100
mission.completed   Mission verified: 4/4 tasks passed
```

The 429 is **injected and labelled as injected**, everywhere: in the event stream, in the
UI and in this document. We are demonstrating recovery, not luck. A genuine 429 also
occurs in the recorded probe data (`pool:auto/coding:free`).

---

## 2 · Check the proof (30 seconds)

The Proof panel at the bottom of Mission Control. On a clone, the fixtures' `src/`
directories are gitignored so that every benchmark fails on a clean checkout, which
means `npm test` inside `benchmark/forge-app` fails until a mission has run. The code
the workers wrote is preserved where it can be checked: `public/arcade/src` (the arcade
run) and `demo/output/greeter/src` (the model-planned run, whose files reproduce the
`patchHash` in each proof of `demo/planned-run.json`). To run the fixture's tests
against what the models wrote:

```bash
cp demo/output/greeter/src/*.js benchmark/greeter/src/ && cd benchmark/greeter && npm test
```

```
ℹ tests 8
ℹ pass 8
ℹ fail 0
```

Those tests were failing on a clean checkout. The code that makes them pass was written by
free and local models, and Leverage refused to mark any task done until `node --test`
returned zero.

---

## 3 · Check the economics (20 seconds)

Mission Control's Usage panel, or `demo/canonical-run.json`:

```
actual paid spend        $0.00
blocked paid attempts    0
local calls              3
free cloud calls         3
```

The one derived number, "estimated frontier-equivalent cost", is labelled *estimated*
everywhere it appears and prices only the tokens actually observed. Methodology and its
limits are in [BENCHMARKS.md](../../BENCHMARKS.md).

Try to break it: set a `$0` budget and watch a paid model appear in the auction drawer
struck out with `Zero-Dollar Mode: hard budget $0.00 blocks all paid routes`. Policy runs
*before* scoring, so it never competes.

---

## 4 · Check RocketRide is load-bearing (20 seconds)

Open the run where it did the work. No terminal, no credentials:

**https://useleverage.vercel.app/app/missions/LVR-bda3ba68**

```
status              COMPLETED, 4 / 4 tasks passed
workers             6 total, 3 of them free-class
                    free-class routes through the RocketRide executor
cognitive handoffs  2, context reduced 39% and 45%
actual paid         $0.00
```

Three of the four tasks were finished by `pool:auto/best-free`. That cost class is
what sends a worker through a RocketRide pipeline rather than a local call, and
their output passed the same verification as everything else. Two local workers
failed their tests and were replaced. That is the whole product claim, executed
end to end, in one inspectable run.

If you have a RocketRide staging key and any OpenAI-compatible endpoint reachable
from the public internet (`OMNIROUTE_BASE_URL` and `OMNIROUTE_API_KEY` in
`.env.local`; the deployment's own `/api/v1/pool` is one), you can reproduce a
single inference yourself:

```bash
npm run verify:rocketride
```

If you would rather press a button than read: open
https://useleverage.vercel.app/app/live and press **Run a real mission now**. A mission
starts inside that deployment, the auction hires from the hosted pool, the workers run
as RocketRide pipelines, the fixture's tests verify each task, and the finished run
renders in the same view as the recorded ones. One to two minutes. Bounded: fixed
goal, one run per visitor every ten minutes, cancelled if you leave.

The second button on that page, **Or let a model plan one first**, runs the greeter
fixture instead: it has no committed plan, so a planner model reads the repository and
its tests, writes the task graph, the compiler validates it, and only then is anyone
hired. Three to four minutes when the planner routes are answering. One such run,
`LVR-2d4d56e0`, is transcribed in `demo/evidence/live-planned-run-LVR-2d4d56e0.sse`:
planned in 62 seconds, 3 of 3 verified on their own test files, whole suite green,
15.8 RocketRide credits, 121 seconds end to end.

If you would rather be told than read: the landing page carries a narrated
walkthrough (1:51) over untouched footage of the live site, including one real live
run recorded once, in order (`motion/compositions/walkthrough.html`, captures from
`scripts/walkthrough-record.mjs`, voiced by `scripts/narrate-film.mjs`, cut on the
narration's timestamps). The 68-second motion piece that states the thesis without
footage is at `/motion/film.mp4`. Nothing in either is a claim that is not also on a
mission page.

There is also a whole mission that ran this way. `/app/missions/LVR-719a8c22` was
started through MCP with the local runtime stopped and privacy set to
`cloud-allowed`: the auction had 13 hosted models to choose from, hired
`pool:openrouter/minimax/minimax-m3:free` for all four tasks, every worker ran as
a RocketRide pipeline through the hosted pool, all four passed verification. $0.00
paid. 84 seconds. (That run's credit cost was printed to a console and not kept; since
then every run records `usage.rocketRideCredits`, read from billing before and after.)

This is a single inference against the permanent hosted pool, from
`demo/evidence/rocketride-run.json` (captured 2026-09-05T16:50:20Z by
`npm run verify:rocketride`):

```
endpoint  https://staging.rocketride.ai
pool      https://useleverage.vercel.app/api/v1/pool
model     openrouter/minimax/minimax-m2.7:free
credits   4188.6 / 5000 before, 4186.3 after
answer    "READY"
latency   19356ms
engine    1.9 tokens
consumed  2.3 credits

RocketRide execution path verified.
```

The same script fails loudly, and says why, when the pipeline runs but the worker
cannot reach the pool. It did exactly that one run earlier, when the pool served
`v1/chat/completions` but RocketRide's component, like every OpenAI client, asked
for `chat/completions` under the base URL. `docs/ROCKETRIDE_FINDINGS.md` has it.

Every cloud worker's inference is a real RocketRide pipeline execution —
`validate → use → chat → getTaskStatus → terminate` — using
`webhook → llm_openai_api → response` with the auction's chosen model patched into the LLM
node at deploy time. That is the mechanism by which model *selection* becomes model
*execution*. The pipeline is committed at `rocketride/leverage-worker.pipe`.

Credit consumption is read from `billing.getCreditBalance`, so the cost-per-run figures are
measured. When that API cannot answer, the UI shows `unavailable` rather than a guess.

Three things in the RocketRide docs are wrong and cost real time to discover; they are
written up in [docs/ROCKETRIDE_FINDINGS.md](../ROCKETRIDE_FINDINGS.md).

---

## 5 · Try it from your own host (30 seconds)

```bash
claude mcp add leverage -- node /abs/path/to/leverage/mcp/server.ts
```

> Use Leverage. Finish this application. Budget $0. Quality production.

---

## 6 · Check the invariants

```bash
npm run verify
```

84 tests. The ones that matter:

- a hard budget cannot be overshot, including by concurrent reservations
- a paid model is *ineligible* at `$0`, not merely out-ranked
- no task runs before every dependency has PASSED
- a failed dependency blocks permanently rather than being retried forever
- a checkpoint is materially smaller than the context it replaces
- a credential never reaches the event log, in text or by key name
- a path that escapes the repository is refused
- a model with one observation never reports a confident success rate

---

## What is honest about the limits

- **The task graph for the benchmark is committed, not planner-generated.** A benchmark
  whose plan changes per run measures the planner, not the workforce. A mission given a
  repository path (`--repo` on the CLI, the Repository field in the composer, `repositoryRoot`
  over the API and MCP) is planned by a model in `src/server/planner.ts`, and that plan goes
  through `parseTaskPlan`, which rejects cycles, dangling edges, escaping paths and tasks with
  no check. A rejected plan fails the mission with the reason; nothing falls back to the
  fixture silently. The planner may only name test commands in a few fixed shapes, because the
  goal text reaches it and a command it proposes is as trusted as the goal.
- **No baseline comparison is claimed.** Running the same mission on one frontier model
  would need a paid key this build does not have, so BENCHMARKS.md reports Leverage's own
  numbers and no speedup multiple.
- **Privy and Supabase have no credentials here.** Auth runs in a dev identity that
  *refuses to start in production*, or — on the deployed instance — an explicit read-only
  public demo. Persistence goes through `MissionRepository` (`src/db/`): the filesystem
  implementation is what produced every recorded run, and the Postgres one matches the
  committed migrations but **has never been executed against a live database**. Both are in
  [BLOCKERS_REQUIRING_HUMAN.md](BLOCKERS_REQUIRING_HUMAN.md) with what is needed.
- **Small local models fail often.** That is visible in the run rather than hidden: the
  capability probe (`demo/proof/capability-probe.json`) found 8 of 22 models completing every
  probe, one on one of two, and the failures are what the handoff machinery exists for.
