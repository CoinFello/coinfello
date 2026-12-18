# Cards

On a host that supports MCP Apps, these tools draw a card in the chat. Every host also gets the same figures as text, so they are safe to call anywhere.

| Card               | Tool                      | Notes                                                                                                     |
| ------------------ | ------------------------- | --------------------------------------------------------------------------------------------------------- |
| Portfolio          | `show_portfolio_card`     | Total value, largest holdings, LP in-range status, lending and staking, perps, open orders                |
| Status             | `show_status_card`        | Positions, open orders and recent activity. With `tx_hash`, whether that bridge completed                 |
| Quote              | `show_quote_card`         | The quote for a `prepare_swap` or `prepare_send` intent, with a Confirm button. Pass only the `intent_id` |
| Quote preview      | `show_quote_preview_card` | What a swap or bridge would return when the wallet cannot cover it yet. Executes and prepares nothing     |
| Yields             | `show_yield_card`         | Yields for a token, with outlier flags and a Deposit button per row                                       |
| LP ranges          | `show_lp_ranges_card`     | Each LP position with the pool price and distance from the range edges                                    |
| Perps              | `show_perp_card`          | Hyperliquid positions and open orders, optionally for one `market`                                        |
| Automations        | `show_automations_card`   | Open automations, with Pause and Cancel for a session that can trade                                      |
| Needs you          | `show_needs_you_card`     | The `get_needs_attention` list                                                                            |
| Fund               | `show_fund_card`          | The wallet address and a QR code for deposits                                                             |
| Spend limit        | `show_spend_limit_card`   | This session's daily limit, what is spent and what is left                                                |
| Sign in            | `show_sign_in_card`       | The approval link and code. Finish sign-in yourself with `privy_complete_approval`                        |
| Error              | `show_error_card`         | Turns a failure into a plain next step                                                                    |
| Send form          | `show_send_card`          | A form that calls `prepare_send`, then `execute_intent` on Confirm                                        |
| Recurring buy form | `show_dca_card`           | A form that calls `prepare_dca`, then `execute_intent` on Confirm                                         |
| Earn deposit form  | `show_earn_deposit_card`  | A form that calls `prepare_earn_deposit`, then `execute_intent` on Confirm                                |

## Writing around a card

- The host places the card at the tool call, above your reply. It replaces any table or list of the same items: leave every row on the card.
- After the card, add what it cannot show: a short framing of what the figures mean and what this view leaves out, then only the caveats this result supports. A flagged outlier is not a normal rate. A rate or price can move. A token name is a label.
- Use only figures from the result.
- If no card is on screen, the text result is the whole answer: include every item.

## Buttons

A Confirm button on a card calls `execute_intent` through the host with the person's tap. The card never sees the session token or a key, and it never calls `fello_chat`. A tap on Confirm is the person's yes: do not ask again, and do not call `execute_intent` yourself for the same intent. On a host that draws no card, ask in the chat and call `execute_intent` yourself once the person agrees.
