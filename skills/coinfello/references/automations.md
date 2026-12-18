# Automations

An automation runs without the person: a recurring buy, a price or time trigger, or an alert when an LP position leaves its range.

## Which tool

- **A recurring buy the person confirms on a summary:** `prepare_dca`, then `execute_intent`. Prefer this for plain recurring buys.
- **Anything else:** `create_trigger_watch`.

## `create_trigger_watch` has no confirm step

It is armed the moment it returns. So before you call it, tell the person exactly what it will do, when, and what it can spend, and get a clear yes. The account owner is emailed about every automation set up this way that runs Fello.

What fires it (`conditionType`, with its matching block):

| Type              | Fires                                        | Block                                                                                                                                                               |
| ----------------- | -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `price_threshold` | A price rises above or falls below a level   | `priceThreshold`: `chainId`, `symbol`, `direction` (`above` or `below`), `threshold` (USD, as a string). `priceSource: "hyperliquid_mark"` uses the perp mark price |
| `time_based`      | Once, at a time                              | `timeBased`: `fireAt` (ISO 8601, in the future)                                                                                                                     |
| `recurring`       | Every interval                               | `recurring`: `intervalMinutes` (at least 120; 1440 is daily, 10080 weekly), and `startAt` when the person named a time of day                                       |
| `range_exit`      | An LP position's pool price leaves its range | `rangeExit`: `chainId`, `poolId`, `tickLower`, `tickUpper`                                                                                                          |

What it does (`action`):

- `notify` tells the person (email, push or both) and runs nothing.
- `agent_followup` (the default) hands `followupPrompt` to Fello, which runs with its own tools every time the automation fires.

Rules for `agent_followup`:

- **`followupPrompt` must stand alone.** Fello does not see this conversation. Name every amount, token, chain and recipient, for example: "Swap $25 of USDC for WETH on Base, then tell the person the result."
- **Set `executesTransactions` honestly:** `true` when a run sends, swaps, deposits, withdraws or trades; `false` for alerts, checks and reports.
- **Each run spends from this session's daily limit** and is refused past it. Contract calls and LP actions are refused when it runs.
- Pass `time_zone` (an IANA name) so the result's `nextRunLocal` is in the person's time.

## Changing and stopping

- `list_trigger_watches` lists open automations. `armedBy` says who set each one up: `this_session`, `another_session` or `app`.
- `modify_trigger_watch` with `status: "paused"` pauses any automation on the account. Edits work only on active automations this session set up. A new `followupPrompt` needs `executesTransactions` restated.
- **Resuming is refused for every automation.** The person resumes one in the CoinFello app.
- `cancel_trigger_watch` stops one for good. Ask the person first; pause it instead if they may want it back.
- `pause_automation` and `cancel_automation` do the same by `trigger_id` and are what the automations card's buttons call.
- A read-only session can list automations but cannot pause, edit or cancel them.

## What did it do?

- `get_automations_list` lists every automation, finished and cancelled ones included, with its latest run.
- `get_automation_runs` shows what one automation did each time it fired: status, headline, detail and error.
- `get_needs_attention` lists stopped guards, runs paused after repeated failures, and LP positions that left their range.
