## 2024-05-22 - [Directory structure mismatch]
**Learning:** The project's files are all in the root, but the imports in the code were referencing nested directories like `./components/`, `./pages/`, and `../lib/`. This caused immediate build failures.
**Action:** Always verify the build first. If imports are broken due to flat structure, fix them as code corrections but avoid structural refactoring. Keep changes minimal to stay within scope.
