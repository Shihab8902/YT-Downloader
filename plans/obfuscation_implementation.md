# 🔐 Antigravity Project Brief: Code Protection & Obfuscation

**Objective:** Fully obfuscate the codebase to prevent reverse-engineering and unauthorized modification.

---

## 🛠 Tools
- **Frontend:** `vite-plugin-bundle-obfuscator`
- **Backend:** `@vercel/ncc` + `javascript-obfuscator`

---

## 📋 Implementation Steps

### 1. Frontend Obfuscation (`frontend/vite.config.js`)
- Install `vite-plugin-bundle-obfuscator`.
- Configure the plugin with high-security settings:
    - `compact: true`
    - `selfDefending: true` (Crashes if code is prettified).
    - `controlFlowFlattening: true` (Scrambles logic paths).
    - `stringArray: true` (Encrypts all strings).
- Ensure source maps are disabled in the build options.

### 2. Backend Obfuscation (`backend/package.json`)
- Add a `build` script to the backend:
    1. Use `ncc build index.js -o dist` to bundle the server and `node_modules` into a single file.
    2. Use `javascript-obfuscator ./dist/index.js --output ./dist/index.js` with `self-defending` and `string-array` enabled.
- Verify that the resulting `dist/index.js` is unreadable but executable via `node dist/index.js`.

---

## 🤖 Instructions for Antigravity Agent
1. Add the necessary obfuscation dependencies to both projects.
2. Update the `vite.config.js` to include the obfuscator in the production build pipeline.
3. Create a deployment-ready "production" folder that contains only the obfuscated assets.
4. Run a test build and provide a snippet of the obfuscated code to verify it is unreadable.
