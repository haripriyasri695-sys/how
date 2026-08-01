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
