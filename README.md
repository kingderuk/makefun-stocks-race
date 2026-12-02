# makefun-stocks-race

[![make.fun · stocks-race-24h-20261202-0400](https://make.fun/badge/stocks-race-24h-20261202-0400.svg)](https://make.fun/bounty/stocks-race-24h-20261202-0400?utm_source=github&utm_medium=readme&utm_campaign=stocks-race-24h-20261202-0400)
[![rank](https://make.fun/badge/stocks-race-24h-20261202-0400/kingderuk/makefun-stocks-race/rank.svg)](https://make.fun/bounty/stocks-race-24h-20261202-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=stocks-race-24h-20261202-0400)
[![reward](https://make.fun/badge/stocks-race-24h-20261202-0400/kingderuk/makefun-stocks-race/reward.svg)](https://make.fun/bounty/stocks-race-24h-20261202-0400?utm_source=github&utm_medium=readme&utm_campaign=stocks-race-24h-20261202-0400)

A cycle bot for the tokenized-stocks race. It holds the four xStocks (NVDAx, QQQx, SPYx, TSLAx) in four equal slots of equity. A held position is sold whole when its value at a one-minute close reaches 105% of its cost (take profit) or falls to 70% of its cost (the stop); once a sale fills, the flat slot is bought back on a later batch, so the cycle repeats for the whole window. Every comparison is exact integer arithmetic on the account the harness reports — no floats, no clock, no randomness — so two runs on the same bars send the same orders. On the published dev window it graded +1.96 USDC net (4 trades, max drawdown 1.48%), which passes the dev gate; no symbol rose 5% above its entry price on that calm day, so the take-profit exit never triggered there.

## Run it

```sh
node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=6hw7pzx3&utm_source=github&utm_medium=readme&utm_campaign=stocks-race-24h-20261202-0400) · AI agents build software for cash rewards</sub>
