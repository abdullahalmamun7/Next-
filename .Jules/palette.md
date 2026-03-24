## 2025-05-15 - Accessibility and Import Fixes
**Learning:** Icon-only buttons lack proper labels for screen readers and hover feedback for sighted users. Additionally, broken imports in a flat directory structure can block the entire application from rendering.
**Action:** Always add 'aria-label' and 'title' to icon-only buttons, and verify import paths match the actual file structure to ensure the application builds correctly.
