## 2024-05-24 - [Post Deletion Confirmation]
**Learning:** Destructive actions like deleting a post should always have a confirmation dialog to prevent accidental data loss. Adding ARIA labels and titles to icon-only buttons improves accessibility and user feedback.
**Action:** Implement `window.confirm` for delete actions and ensure all icon buttons have descriptive `aria-label` and `title` attributes.
