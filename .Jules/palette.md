## 2025-05-14 - Dynamic Badge ARIA Labels
**Learning:** Hardcoding dynamic values (like unread counts) in ARIA labels (e.g., "2 unread messages") creates a stale experience if the actual data changes but the label doesn't.
**Action:** Use generic labels or ensure they are dynamically bound to the same data source as the visual badge. For micro-UX improvements where full data binding isn't available, a generic descriptive label is safer.
