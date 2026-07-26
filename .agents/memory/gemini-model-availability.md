---
name: Gemini model availability
description: Compatibility lesson for Google GenAI model IDs in API-key-backed server routes.
---

Use a currently supported Gemini model ID when adding Google GenAI calls. Some older model IDs can return a 404 for new API-key users even though the SDK accepts the string. Prefer the supported model list from the Gemini integration guidance and validate with a live request.

**Why:** A live request showed that `gemini-2.5-flash` was no longer available to new users, while the current flash preview model succeeded.

**How to apply:** When implementing or debugging Gemini generation, check the supported model list before coding and verify the route with a real request after changing the model.