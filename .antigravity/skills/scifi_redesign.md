# 🛸 Plan: Sci-Fi Terminal Redesign

**Objective:** Overhaul the UI into a futuristic terminal using the `scifi_ui_expert` skill.

## 🛠 Tasks
1. **Theme Overhaul:**
   - Set background to #000000.
   - Update `tailwind.config.js` with a `terminal-green` color and custom keyframes for `scanline` and `text-flicker`.
2. **Component Updates:**
   - **Input:** Prefix the URL input with a `user@antigravity:~$` command prompt.
   - **Preview Card:** Use a "Wireframe" look. Remove the gray background; use a transparent bg with green corner accents.
   - **Download Button:** Change to a "Holographic" style (transparent with green border, fill on hover).
3. **Animations:**
   - Implement a typing effect for the video title once metadata is fetched.
   - Add a CRT "power on" animation (scaling from center) when the app first loads.