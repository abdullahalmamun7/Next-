## 2025-05-14 - [Confirmation for Destructive Actions]
**Learning:** In social media feeds with dense interaction patterns, users are prone to accidental clicks on destructive actions like 'Delete'. Implementing a simple confirmation dialog provides a critical safety net without requiring complex state management or new UI components.
**Action:** Always wrap 'Delete' or 'Remove' functionality in a confirmation check (e.g., `window.confirm`) to ensure intentionality.

## 2025-05-14 - [Accessibility for Icon-Only Actions]
**Learning:** Icon-only buttons (like the Trash icon) are invisible to screen readers and lack hover feedback for sighted users if they don't have descriptive attributes.
**Action:** Every icon-only button must include both `aria-label` for screen readers and `title` for visual tooltips.
