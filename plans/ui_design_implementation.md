# 🎨 Antigravity Project Brief: UI Design & Aesthetics

**Objective:** Apply a clean, high-contrast YouTube-themed design to the React application. The aesthetic should be flat, professional, and minimalist, avoiding heavy shadows and rounded corners.

---

## 🎨 Design Language
- **Palette:** - **YouTube Red:** `#FF0000` (Buttons, Accents, Progress Bar)
    - **Primary White:** `#FFFFFF` (Main Background)
    - **Soft Gray:** `#F9F9F9` (Secondary Background / Card backgrounds)
    - **Border Gray:** `#E5E5E5` (Thin, clean separators)
    - **Deep Text:** `#0F0F0F` (Headings and Primary Text)
- **Geometry:** - **Border Radius:** `4px` maximum (Sharp, modern look)
    - **Shadows:** `none` (Strictly flat design)
    - **Borders:** `1px solid #E5E5E5`

---

## 📋 Implementation Steps

### 1. Global Styles (Tailwind Configuration)
- Set the default background to White (`#FFFFFF`).
- Define the custom YouTube Red in the `tailwind.config.js` theme.
- Reset the global radius utility to be minimal.

### 2. Main Layout (`App.jsx`)
- **Background:** Pure white background for the entire viewport.
- **Header:** A thin top bar with a `#FF0000` logo text and a subtle bottom border (`1px solid #E5E5E5`).
- **Input Section:** - A flat, wide search bar with a `1px` border. 
    - On focus, change border color to YouTube Red, but keep the shadow `none`.
    - Button should be solid YouTube Red with white bold text and a sharp `2px` radius.

### 3. Video Preview Card
- Remove all default card shadows.
- Background should be a very soft gray (`#F9F9F9`).
- Use a simple `1px` border to separate the card from the white background.
- Thumbnail should have sharp corners (no radius).

### 4. Progress Bar & Buttons
- **Progress Bar:** A thin (4px) background bar in light gray with the active fill in YouTube Red.
- **Action Buttons:** - "Download Video" should be high-contrast Red.
    - "Download Thumbnail" should be a ghost-style button (White background, gray border, black text).

---

## 🤖 Instructions for Antigravity Agent
1. Apply the color palette and geometric constraints (radius < 4px, no shadows) to all components.
2. Ensure the UI looks clean and "Industrial" rather than "Bubbly."
3. Use a clean Sans-Serif font (like Roboto or Inter) for that professional YouTube aesthetic.
4. Refactor the existing React components to follow this minimalist flat design.
