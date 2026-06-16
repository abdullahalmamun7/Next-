## 2025-05-15 - [Accessible Hidden Actions]
**Learning:** Interactive elements that are only visible on hover (e.g., `opacity-0 group-hover:opacity-100`) are completely inaccessible to keyboard users and screen readers unless explicit focus styles (like `focus:opacity-100`) are also provided.
**Action:** Always pair hover-based visibility with `focus` and `focus-visible` utility classes to ensure all users can discover and interact with the elements.
