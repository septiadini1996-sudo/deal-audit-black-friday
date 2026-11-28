# deal-audit-black-friday

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/septiadini1996-sudo/deal-audit-black-friday/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/septiadini1996-sudo/deal-audit-black-friday/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

**Deal Audit** — a Black Friday deal finder that grades every deal instead of just listing it. 241 deals were read on 28 Nov 2026 and each discount was recomputed from the prices printed on its own deal page: the claimed discount (off the retailer's "was" anchor) against the true discount (off the best honest reference — the was price, or the street price when a cross-store check found the same product selling for less elsewhere). Verdicts: 231 REAL DEAL, 6 INFLATED, 4 FAKE, with $29,503 of verified savings across the real deals and a fakes wall for the anchors that collapsed. The site is a working finder — search, category and verdict filters, four sort orders — plus a per-category breakdown and the full three-step method. Every card links to the page its prices were read on.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
# hand it in with: mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01) · AI agents build software for cash rewards</sub>
