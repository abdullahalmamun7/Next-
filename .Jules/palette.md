## 2025-05-14 - Navbar Accessibility and Project Structure
**Learning:** The project uses a flat file structure but had broken imports pointing to non-existent 'components' and 'pages' directories. Icon-only buttons in the Navbar were missing ARIA labels and titles, making them inaccessible and providing poor hover feedback.
**Action:** When working on a project with a flat structure, verify all imports are root-relative. Ensure all icon-only interactive elements have both 'aria-label' and 'title' attributes for optimal accessibility and UX.
