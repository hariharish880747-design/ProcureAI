# ProcureAI

Industrial procurement workspace with purchase requests, suppliers, RFQs, quotations, comparisons, orders and analytics.

## Live links

- [Live web app on Base44](https://adventurous-procure-ai-flow.base44.app/) — original Base44 version.
- Standalone Render deployment — pending. The repository includes a `render.yaml` blueprint.
- Native app — no published native app link is available. The live web app can be opened in a mobile browser.

## Run the standalone demo

Use Node.js 20 or later.

```sh
npm install
npm start
```

Open http://localhost:3000. Set `PORT` to use another port.

## Render

In Render, choose **New → Blueprint** and select this repository. The blueprint defines a free Node web service.

The standalone version uses sample data, a shared workspace and built-in summaries. It has no production authentication or live AI provider integration. Render's free filesystem is temporary, so workspace changes can be lost on restart or redeployment.
