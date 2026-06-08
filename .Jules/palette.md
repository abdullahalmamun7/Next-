## 2025-06-08 - Accessible Hover Actions
**Learning:** Interactive elements hidden by default (e.g., `opacity-0`) for hover-only visibility are inaccessible to keyboard users unless explicitly made visible on focus.
**Action:** Always include `focus:opacity-100` and `focus-visible:opacity-100` along with clear focus indicators (e.g., `ring`) when using hover-only visibility patterns.
