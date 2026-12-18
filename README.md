# CoinFello for AI agents

Give your AI agent a crypto wallet and an onchain agent. This repo installs two things into your agent:

- **The CoinFello MCP server** (`https://app.coinfello.com/api/mcp`): typed tools for balances, positions, prices, yields, quotes, swaps, bridges, sends, earn deposits, Hyperliquid perps and automations.
- **The CoinFello skill**: the playbook for those tools. It tells your agent which tool fits a job, the order to call them in, and the mistakes that cost people money.

Your agent acts on your CoinFello Wallet inside a daily limit you set. Docs: [docs.coinfello.com/agent/mcp](https://docs.coinfello.com/agent/mcp).

## Install

### Claude Code

```
/plugin marketplace add CoinFello/coinfello
/plugin install coinfello@coinfello
```

Then run `/mcp`, choose **coinfello** and sign in.

### Codex

```bash
codex plugin marketplace add CoinFello/coinfello
codex plugin add coinfello@coinfello
```

### Gemini CLI

```bash
gemini extensions install https://github.com/CoinFello/coinfello
```

### Hermes Agent

Use the Hermes Wallet plugin, which adds a wallet pane and Hermes approval prompts:

```bash
hermes plugins install hermes-wallet
```

### Any other agent

Add a remote MCP server (Streamable HTTP) with this URL:

```
https://app.coinfello.com/api/mcp
```

If your agent loads [Agent Skills](https://agentskills.io), add the skill too:

```bash
npx skills add CoinFello/coinfello
```

## Sign in and set your limit

Your agent gives you a link to CoinFello. Sign in, choose read only or a daily limit, and approve. You can turn it off anytime.

- **Read only:** your agent can see balances, positions, activity, prices, yields and quotes. It cannot move funds.
- **A daily limit:** your agent can also swap, bridge, send, deposit and set up automations, up to the limit you chose.

Within your daily limit, your agent can move funds from your CoinFello Wallet without asking you again. Your agent can lower its own limit at any time. Raising it needs your approval in the browser.

Network and swap fees apply to every action, as they do in the CoinFello app.

## What is in this repo

| Path | What it is |
| --- | --- |
| `skills/coinfello/` | The skill, in the open [Agent Skills](https://agentskills.io/specification) format |
| `plugin.json`, `mcp.json` | The portable [Agent Plugins](https://agent-plugins.org) package: the skill plus the remote MCP server |
| `.claude-plugin/`, `.mcp.json` | The Claude Code plugin and its marketplace entry |
| `.agents/plugins/marketplace.json` | The Codex marketplace entry |
| `gemini-extension.json` | The Gemini CLI extension |
| `server.json` | The entry published to the [MCP Registry](https://registry.modelcontextprotocol.io) as `com.coinfello/coinfello` |

The MCP server itself is not in this repo. It runs at `app.coinfello.com`, and nothing here contains a key or a credential: your agent signs in with OAuth.

## Keeping the skill honest

A skill that names a tool the server no longer has is worse than no skill. So the skill here is checked against the live server on every change and once a week: it may name only tools the server lists, and it must name every tool that prepares a money action.

```bash
node scripts/check.mjs --live
```

## Releasing

1. Change the version in `plugin.json`, `.claude-plugin/plugin.json`, `gemini-extension.json`, `server.json` and the skill's `metadata.version`. `node scripts/check.mjs` fails if they differ.
2. Merge to `main` and tag `v<version>`.
3. Run the **Publish to the MCP Registry** workflow for that tag. It needs an approval, since it uses the key that proves CoinFello owns `com.coinfello`.

## Privacy and terms

[Privacy policy](https://coinfello.com/privacy-policy) · [Terms of use](https://coinfello.com/terms-of-use)

## License

MIT
