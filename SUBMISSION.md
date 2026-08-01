# Vyapari Voice Support

## One-line pitch

Vyapari Voice Support is a multilingual AI agent that helps small Indian businesses answer customer questions, look up orders, and safely escalate complex issues to the owner.

## Problem

Neighbourhood shops often receive repetitive customer questions about order delivery, stock availability, and returns, but cannot provide instant support in customers' preferred Indian languages.

## Solution

Customers can type or speak in English, Telugu, or Hindi. The AI assistant handles common support requests, uses business order records for verified status updates, and creates an owner-facing escalation when a request needs human help.

## How Codex was used

OpenAI Codex was used to design and implement the full-stack prototype: the multilingual interface, voice input flow, order-data handling, secure server-side OpenAI integration, escalation dashboard, and deployment configuration.

## Demo flow

1. Ask: “Where is ORD-1024?” to show grounded order tracking.
2. Select Telugu and ask a support question to show multilingual assistance.
3. Ask an unsupported question to show the safe owner escalation.

## Tech stack

HTML, CSS, JavaScript, Node.js HTTP server, Web Speech API, and the OpenAI Responses API.
