## 2025-05-14 - [Accessible Hover Actions]
**Learning:** When interactive elements (like delete buttons) are hidden by default using 'opacity-0' and only revealed on parent hover, they remain invisible and effectively unreachable for keyboard users unless explicitly handled.
**Action:** Always include 'focus-visible:opacity-100' and a high-contrast focus ring (e.g., 'focus-visible:ring-[#1877F2]') to ensure these actions are discoverable and usable via keyboard navigation.
