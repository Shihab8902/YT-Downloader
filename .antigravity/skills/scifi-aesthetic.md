# Skill: Sci-Fi Terminal Aesthetic
# ID: scifi_ui_expert

## Context
Convert the UI into a high-fidelity "Cyber-Noir" terminal. Focus on deep blacks, neon green accents, and CRT-style animations.

## Protocol
1. **Visual Foundation:**
   - Background: Pure Black (#000000).
   - Primary Text/Accents: Matrix Green (#00FF41).
   - Dimmed Elements: #003B00.
2. **Typography:**
   - Enforce a monospace font family (e.g., 'JetBrains Mono', 'Fira Code', or 'Courier New').
   - Apply a neon glow: `text-shadow: 0 0 5px rgba(0, 255, 65, 0.7)`.
3. **Animations (Tailwind Config):**
   - **Scanlines:** Add a global overlay with a subtle moving linear gradient.
   - **Flicker:** Apply a subtle 0.1s opacity flicker to headers on load.
   - **Blink:** The cursor in the input field must have a infinite 'blink' animation.
4. **UI Elements:**
   - Borders: 1px solid #00FF41.
   - Corners: Use 'targeting brackets' (L-shaped border-top and border-left) instead of full boxes for the preview card.
   - Progress Bar: Solid Green fill with a 'pulse' effect while active.