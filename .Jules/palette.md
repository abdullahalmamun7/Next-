## 2025-05-15 - Accessibility for hover-only interactive elements
**Learning:** Elements that are hidden with `opacity-0` until hovered (e.g., delete buttons in lists) are inaccessible to keyboard users unless they are also made visible on `focus`.
**Action:** When using `opacity-0` for hover-only visibility, always add `focus:opacity-100` and `focus-visible:ring-2` to ensure keyboard accessibility.
