# Hyperliquid perps

Three tools, each a prepare step that `execute_intent` runs after the person confirms.

## Opening: `prepare_perp_open`

- A market order, long or short, on `coin` (for example `"ETH"`, or a builder-dex perp such as `"xyz:SPCX"`).
- `usd_notional` is the position size in USD before leverage, at least `"10"`, with at most two decimals. For "risk $X at N times leverage", pass X times N.
- `leverage` (1 to 50) and `margin_mode` (`cross` or `isolated`) are set on the coin before the order and Hyperliquid keeps them. Pass `margin_mode` only when the person asked for one. Omit either to keep the current setting.
- `take_profit_price` and `stop_loss_price`: only when the person named one. Take profit sits above the mark price for a long and below it for a short; stop loss is the reverse. One on the wrong side would close the position at once, so it is refused.

**What it costs against the daily limit.** The whole `usd_notional` is charged, because a cross position can lose more than its margin. Only an isolated order with a leverage is charged its margin (`usd_notional` divided by `leverage`). If Hyperliquid rejects the order when it runs, the charge still counts for the day. Tell the person the charge before they confirm.

## Closing: `prepare_perp_close`

A reduce-only market order for the full size of the open position on `coin`. Not charged to the daily limit.

## Cancelling a take profit or stop loss: `prepare_perp_cancel_tpsl`

Cancels the take profit, the stop loss, or both (`legs`). When none rests, it succeeds with nothing cancelled. Not charged to the daily limit.

## Checking the result

The result's `next` says where to look. In general:

- Positions and balances: the `hyperliquid` section of `get_positions`.
- Resting take-profit, stop-loss and limit orders: `get_open_orders`. If `incompleteDexes` is not empty, orders on those dexes are unknown, not absent.
- Fills, with price, size and realised PnL: `hyperliquidFills` in `get_activity`.
