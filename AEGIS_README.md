# AEGIS — AI Emergency Guardian Intelligence System

> A real-time multi-hazard crisis command center where AI detects and analyzes threats at machine speed, but humans decide when to warn people.

## The Problem

Every year, natural disasters kill tens of thousands of people — many of whom could have been warned in time. Current alert systems are either too slow (manual) or too noisy (automated with no judgment). AEGIS solves this by combining AI-speed threat detection with human-judgment alert authorization.

## How It Works

```
Live Data Feeds ──→ AEGIS Hazard Engine ──→ AI Analysis (Groq) ──→ Human Review ──→ Multi-Channel Dispatch
 • USGS Earthquakes     Normalizes &            Assesses severity,      Operator reviews,    • Voice Call (Twilio)
 • NASA EONET            classifies events       estimates impact,       edits draft,         • SMS (Vonage)
 • NWS Severe Weather    by severity             drafts alert message    authorizes send      • Email (Resend)
                                                                                              • Audio Brief (ElevenLabs)
```

## Core Thesis

**AI should never unilaterally warn the public about emergencies.** AEGIS enforces a hard gate: every alert must be explicitly authorized by a human operator who has reviewed the AI's analysis and can edit the message before dispatch. This is Human-in-the-Loop AI applied to the highest-stakes domain imaginable.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 14+ (App Router, TypeScript, Tailwind) |
| Map | Mapbox GL JS (Dark theme) |
| AI | Groq (Llama 3.3 70B) |
| Voice | Twilio Programmable Voice |
| SMS | Vonage REST API |
| Email | Resend |
| Audio | ElevenLabs TTS |
| Data | USGS, NASA EONET, NWS (free, no keys) |

## Design

Dark command center aesthetic. Severity-coded color system (red/orange/yellow/green/blue). Monospace data typography. Full-screen Mapbox map with glowing hazard markers.

## Hackathon Track

**Choose Your Own** — Human-in-the-Loop AI for Emergency Management

## Team

Built by Navelan Muthusamy at The AI Collective Tri-Valley Hackathon, June 7, 2026.

## License

MIT
