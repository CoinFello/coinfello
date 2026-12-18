# Accounts, modes and phone wallets

## Accounts

`list_accounts` returns every wallet this session can use: the CoinFello Wallet first (the default), then phone wallets linked over WalletConnect. Pass an account's address as `account` to the balance, position, activity, quote and prepare tools. Omit `account` for the CoinFello Wallet.

## Who signs

- **The CoinFello Wallet** (`signing: "server"`): CoinFello signs after `execute_intent`, inside the session's daily limit.
- **A phone wallet** (`signing: "external"`): the phone signs every transaction and CoinFello never holds its key.

For a phone wallet, `prepare_send` and `prepare_swap` return `transactions` in order (an ERC-20 approval first when one is needed, then the action). Then:

1. Have the wallet sign and send each transaction, in order.
2. Call `record_external_execution` with the `intent_id` and the hashes, in the same order. Report only the ones that were sent: if the person rejected a later one, pass the ones before it.

`execute_intent` refuses an external intent. Recurring buys, yield deposits, perps and automations run from the CoinFello Wallet only.

## Linking a phone wallet

1. `start_wallet_link` with the wallet's address returns a `message` to sign.
2. The wallet signs `message` exactly as given, with `personal_sign`.
3. `complete_wallet_link` with the `challenge_id` and the signature links it.

Signing proves the person holds the wallet. It moves no funds and gives no spending permission. The challenge is used up either way: after a failure, start again. `unlink_wallet` removes a linked wallet and moves no funds. These need a session that can trade.

## Modes

Each account has a mode:

- **Manual:** every transaction needs the person's approval and nothing signs in the background.
- **Automation:** automations may run within the limits. Phone wallets support Manual only.

`set_wallet_mode` to `manual` applies at once. To `automation` it returns an `approval_url` for the person to approve in a browser; poll `get_mode_change` with the `change_id` every 5 to 10 seconds.

## Funding the CoinFello Wallet

`get_deposit_options` returns the wallet's address and the chains that share it. The person sends funds to that address on one of those chains. CoinFello only sees and moves funds on its supported chains.
