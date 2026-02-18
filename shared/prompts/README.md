# System Prompts

This folder contains system prompt templates for each agent.

💡 **LEARNING: Why separate prompts from code?**

Treating prompts as first-class artifacts (versioned, documented, tested)
is what separates amateur AI development from professional.

When a prompt is embedded in Python code, you need a developer to change it.
When it's in a text file, even non-technical coordinators can improve it.

## Files

- `alma_system.txt` — Alma Q&A bot persona and constraints
- `newsletter_system.txt` — Newsletter writer voice and format
- `social_system.txt` — Social media caption styles per platform
- `grants_system.txt` — Grant application writer instructions
- `records_system.txt` — Records agent safety constraints and output format

## Prompt Versioning Convention

Name prompts with versions when you're iterating:
- `alma_system_v1.txt` → initial
- `alma_system_v2.txt` → added citation format
- `alma_system_v3.txt` → reduced hallucination on medical questions

Keep old versions — you can always roll back if a new prompt performs worse.

## Eval Before You Change

Before changing any system prompt in production:
1. Save 20 real questions that were answered well
2. Make your change
3. Run all 20 questions through both old and new prompt
4. Only ship if new ≥ old on all 20

This is a basic "eval harness" — the foundation of prompt engineering at scale.
