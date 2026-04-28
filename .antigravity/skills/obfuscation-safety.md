# Skill: Code Protection & Obfuscation
# ID: obfuscation_expert

## Context
Protect the intellectual property of the local Express and React codebase.

## Protocol
1. For Frontend: Use `vite-plugin-bundle-obfuscator` with `selfDefending: true` and `stringArray: true`.
2. For Backend: Use `@vercel/ncc` to create a standalone `dist/index.js` before running `javascript-obfuscator`.
3. NEVER include `.map` files in the `dist` or `build` folders.
4. Always verify the "Self-Defending" feature by attempting to run the obfuscated code in the terminal to ensure it doesn't crash during normal execution.