## 2025-05-22 - [Import Path Correction]
**Learning:** In a flat directory structure where imports point to non-existent subdirectories, correcting these is mandatory for the build to pass but can be perceived as out-of-scope structural refactoring.
**Action:** Group mandatory build fixes separately and justify them clearly in the PR description, and minimize changes to only what is strictly necessary for a successful build of the feature.
