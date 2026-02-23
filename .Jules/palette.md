## 2024-05-22 - [Keyboard Accessibility for Custom Components]
**Learning:** Custom interactive elements (like `div`s used as buttons) must have `role="button"`, `tabIndex={0}`, and `onKeyDown` handlers to be accessible to keyboard users.
**Action:** Always include these attributes when making non-button elements clickable.
