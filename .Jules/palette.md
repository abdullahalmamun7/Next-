## 2025-05-15 - [Navbar Accessibility and Keyboard Navigation]
**Learning:** Icon-only buttons and links lack sufficient context for screen readers and visual feedback for keyboard users. Notification badges can create redundant or confusing output if not handled with `aria-hidden`.
**Action:** Always provide `aria-label` and `title` for icon-only elements. Use `aria-hidden="true"` on decorative badges while including their status in the parent's label. Apply high-contrast focus rings using brand colors for consistent keyboard navigation feedback.
