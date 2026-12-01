---
name: 高質感工程流程圖與狀態機
security_level: L1
description: "當使用者需要將 Mermaid 圖表渲染為 SVG、生成高質感視覺化工程圖表，或繪製流程圖（flowchart）、循序圖（sequence diagram）、狀態機圖（state diagram）、類別圖（class diagram）、實體關聯圖（ER diagram）與 XY 圖表時使用。適用於圖表視覺化、主題配色調整與簡報等級的高品質圖表輸出。"
---

## Preflight

Before rendering, verify the CLI dependency is available:

```bash
node -e "require('beautiful-mermaid'); console.log('ok')"
```

If that fails, ask the user before installing globally. Explain that this installs the `beautiful-mermaid` package on their system via npm:

```bash
npm install -g beautiful-mermaid
```

If the user declines installation, stop. Do not proceed with inline render scripts until preflight passes.

## Setup

Use via inline Node scripts. The library exposes two main functions:

- `renderMermaidSVG(mermaidCode)` — returns SVG string synchronously
- `renderMermaidASCII(mermaidCode)` — returns ASCII art string

## Usage

Create a temp Node script to render diagrams:

```js
const { renderMermaidSVG, renderMermaidASCII } = require('beautiful-mermaid')

const diagram = `graph TD
  A[Start] --> B{Decision}
  B -->|Yes| C[OK]
  B -->|No| D[End]`

const svg = renderMermaidSVG(diagram)
console.log(svg)
```

Run with `node <file>`.

## Theming

Pass theme options as second argument:

```js
renderMermaidSVG(code, { theme: 'tokyo-night' })
renderMermaidSVG(code, { bg: '#1e1e2e', fg: '#cdd6f4' })
```

Built-in themes: `tokyo-night`, `catppuccin`, `nord`, `dracula`, `github`, `solarized`, and more (15 total).

Minimal config: just `bg` and `fg` — rest derived via CSS `color-mix()`.

For terminals, use ASCII rendering:

```js
const ascii = renderMermaidASCII(code)
console.log(ascii)
```

## Output handling

SVG output can be saved to file:

```js
const fs = require('fs')
fs.writeFileSync('diagram.svg', svg)
```

Then display to user or reference the file path.

## Supported diagram types

| Type | Mermaid syntax |
|------|---------------|
| Flowchart | `graph TD`, `graph LR`, `graph RL` |
| State diagram | `stateDiagram-v2` |
| Sequence diagram | `sequenceDiagram` |
| Class diagram | `classDiagram` |
| ER diagram | `erDiagram` |
| XY Chart | `xychart` (bar, line, combined) |
