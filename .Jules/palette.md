## 2024-05-22 - [Post and Message Deletion Confirmation]
**Learning:** Destructive actions like deleting posts or messages should always have a confirmation step to prevent accidental loss of data, improving user confidence. Accessibility for icon-only buttons requires both ARIA labels and focus-visible states.
**Action:** Always implement `window.confirm` for delete actions and ensure icon buttons have `aria-label`, `title`, and proper focus indicators.
