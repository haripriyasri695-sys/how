# Vyapari Voice Support

Multilingual customer-support demo for neighbourhood Indian businesses. It works immediately with built-in demo logic, and becomes AI-powered when an OpenAI API key is available.

## Run it

1. Open PowerShell in this folder.
2. Run `node server.js`.
3. Open `http://localhost:3000`.

## Enable AI replies (optional)

In the same PowerShell window, run:

```powershell
$env:OPENAI_API_KEY="your_api_key"
node server.js
```

The key stays on your computer's server and is never sent to the browser. The default model is `gpt-5.6-luna`; change it by setting `OPENAI_MODEL` before starting the server.

## Demo data

Try `ORD-1024` or `ORD-2048`. An unknown request produces an owner escalation ticket.

## Project Overview

Vyapari Voice Support is a multilingual customer-support assistant for neighbourhood businesses. It helps customers track orders, check product availability, request returns, and escalate complex queries to the shop owner.

## Design and Architecture

The project follows a simple customer-support flow:

Customer → Web Chat Interface → Server → Demo Order/Product Data → Response

The interface provides quick actions for order tracking, availability checks, and returns. Complex or unknown requests can be escalated to the shop owner.

## Tools and Development Process

- Planning and feature design: ChatGPT / Codex
- Application development: Codex-assisted coding
- Frontend: HTML, CSS, JavaScript
- Backend: Node.js
- Deployment: Render
- Version control: GitHub

## Codex Usage

Codex was used to generate, iterate, debug, and refine the application code and core functionality during development.

## Demo Proof

The deployed application was tested successfully with demo order `ORD-1024`. The assistant returns the order status and expected delivery information.

## Submission Notes

The project is deployed and available as a working demo. The repository contains the source code, README documentation, and submission information.
