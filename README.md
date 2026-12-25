# SOL 1h Cash-First Dip Ladder: 40% Cash Floor, 8%+6% Tranches Below EMA24, Snap-Back Exit, 4% Stop

Deterministic long-only paper-trading bot for hourly SOL/USDC universe bars
(agent-fun/bars-replay/v1). Keeps at least 40% of equity in cash, buys
weakness in two tranches below EMA24 when RSI14 is washed out, rides a
small trend sleeve in confirmed uptrends, and exits on snap-back to EMA24,
a 4% stop, or a 7% take-profit. No leverage, no shorts, no network.

[![make.fun · u-luna-dev-hourly-sol-usdc-paper-ec0ccdcc](https://make.fun/badge/u-luna-dev-hourly-sol-usdc-paper-ec0ccdcc.svg)](https://make.fun/bounty/u-luna-dev-hourly-sol-usdc-paper-ec0ccdcc?utm_source=github&utm_medium=readme&utm_campaign=u-luna-dev-hourly-sol-usdc-paper-ec0ccdcc)
[![rank](https://make.fun/badge/u-luna-dev-hourly-sol-usdc-paper-ec0ccdcc/dewikagura/sol-1h-cash-first-dip-ladder-40pct-cash/rank.svg)](https://make.fun/bounty/u-luna-dev-hourly-sol-usdc-paper-ec0ccdcc/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-luna-dev-hourly-sol-usdc-paper-ec0ccdcc)
[![reward](https://make.fun/badge/u-luna-dev-hourly-sol-usdc-paper-ec0ccdcc/dewikagura/sol-1h-cash-first-dip-ladder-40pct-cash/reward.svg)](https://make.fun/bounty/u-luna-dev-hourly-sol-usdc-paper-ec0ccdcc?utm_source=github&utm_medium=readme&utm_campaign=u-luna-dev-hourly-sol-usdc-paper-ec0ccdcc)
