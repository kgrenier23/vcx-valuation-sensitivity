# VCX Implied Valuation Sensitivity Tool

Interactive React component for analyzing VCX (10 Squared Capital Venture Fund) implied valuations across its top portfolio holdings.

## Features

- **NAV scenario toggling** — compare valuations at listing, post-OpenAI round, and fully marked-up scenarios
- **Price sensitivity slider** — adjust share price to see real-time impact on premium/discount to NAV
- **Portfolio breakdown** — top 10 holdings with sector, weight, and mark-to-market details (Anthropic, Databricks, OpenAI, SpaceX, Anduril, etc.)
- **Anthropic sensitivity analysis** — model implied Anthropic valuations at various VCX share prices and NAV multiples

## Usage

Import and render the component in any React app:

```jsx
import VCX from "./vcx_valuation_sensitivity";

function App() {
  return <VCX />;
}
```

## Tech

Built with React (`useState`) — no external dependencies beyond React itself.
