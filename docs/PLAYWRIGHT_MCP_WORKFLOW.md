# Playwright MCP & Context Engineering Workflow

## Why Playwright MCP Matters

Traditional AI code generation guesses DOM selectors from memory or stale screenshots, leading to brittle tests ("vibe testing"). **Playwright MCP** (`@playwright/mcp`) connects an AI agent to a live browser session via the Model Context Protocol so the agent inspects the real **accessibility tree** and `data-test` attributes before proposing code.

## Setup

The repository ships with `.mcp.json` preconfigured for headless execution:

```json
{
  "mcpServers": {
    "playwright": {
      "command": "npx",
      "args": ["@playwright/mcp@latest", "--headless"]
    }
  }
}
```
