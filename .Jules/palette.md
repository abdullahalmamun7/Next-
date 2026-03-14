## 2024-05-20 - [Textarea Auto-Expansion and Accessibility]
**Learning:** For social media feeds, textareas should auto-expand to accommodate content, and interactive divs must be made accessible with proper ARIA roles and keyboard handlers.
**Action:** Always include 'role="button"', 'tabIndex={0}', and an 'onKeyDown' handler (Enter/Space) for clickable divs, and use a 'ref' with 'useEffect' to sync textarea height with its 'scrollHeight'.
