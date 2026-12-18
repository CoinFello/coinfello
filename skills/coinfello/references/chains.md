# Chains and gas tokens

CoinFello supports these EVM chains. The CoinFello Wallet has the same address on all of them. Any other chain is refused.

| Chain           | Chain ID | Gas token |
| --------------- | -------- | --------- |
| Ethereum        | 1        | ETH       |
| Optimism        | 10       | ETH       |
| BNB Chain       | 56       | BNB       |
| Unichain        | 130      | ETH       |
| Polygon         | 137      | POL       |
| Monad           | 143      | MON       |
| Mantle          | 5000     | MNT       |
| Base            | 8453     | ETH       |
| Arbitrum        | 42161    | ETH       |
| Avalanche       | 43114    | AVAX      |
| Ink             | 57073    | ETH       |
| Linea           | 59144    | ETH       |
| Scroll          | 534352   | ETH       |
| Katana          | 747474   | ETH       |
| Robinhood Chain | 4663     | ETH       |

- ETH on one chain does not pay gas on another. Holding ETH on Base does nothing for a transaction on Arbitrum.
- Polygon's gas token is POL. WETH on Polygon is an ordinary token and pays no gas.
- Hyperliquid and Polymarket are not chains in this list. Their positions come back in `get_positions`, and perps go through the `prepare_perp_*` tools.
- `get_gas_price` gives current gas prices for a chain ID.
