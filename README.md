# 🖼️ Your Awesome 3D Text Image Editor!

Hey there! 👋 Welcome to this neat little web app that lets you get super creative with your images. Ever wanted to put cool **3D text** right on your photos? Well, now you can! This tool, built with **React** and styled beautifully with **Tailwind CSS**, makes it a breeze to add and customize eye-catching 3D text, then download your masterpiece as a PNG.

---

## ✨ What Can It Do?

- **Easy Image Uploads**: Drag & drop your favorite picture, or click to pick one from your files.
- **Totally Customizable 3D Text**:
  - **Change the Words**: Type in whatever you want your text to say.
  - **Font Fun**: Pick your favorite font style and size.
  - **Color Pop**: Choose any color for your text to really make it stand out.
  - **Depth Magic**: Adjust how much “3D” your text has — from flat to super deep.
  - **Spin & Tilt**: Rotate your text in any direction (**X, Y, Z** axes).
  - **Gentle Curves**: Add a subtle **bend** to your text for a unique touch.
  - **Perspective Play**: Tweak the **perspective** for dramatic, distant, or close-up vibes.
  - **Shadow Game Strong**: Tune **shadow color**, **blur**, and **offset**.
  - **See-Through Text**: Control **opacity** for transparent or solid looks.
  - **Skew & Stretch**: Add **skew** or **scale** horizontally/vertically.
  - **Outline It!**: Give your text a bold **stroke** with custom color & thickness.
  - **Masking Modes**: Choose how your text blends (or doesn’t) with the image.
  - **Drag & Drop Text**: Click/touch & **drag** text directly on the image to position it.
- **Quick Clear**: Hit the **“X”** on the image to reset and upload a new one.
- **Save Your Art**: Click **Export** to save your design as a **PNG**.
- **Neat & Tidy Controls**: Easy-to-use, **collapsible** panels keep things organized.
- **Works Everywhere**: Phone, tablet, or desktop — responsive and smooth.

---

## 🚀 Ready to Get Started? (How To Use)

1. **Upload an image**
   - Drag a **.jpg/.png** into the upload box, **or**
   - Click **“Choose Image”** and select a file.
2. **Add & style your text**
   - Once the image loads, default text appears (e.g., **“Your 3D Text”**).
   - Head to the left panel to open these sections:
     - **Text Settings**: Text content, font family, font size, color, **Stroke Color** & **Stroke Width**.
     - **Position & Transform**: X/Y position, 3D depth, rotation (**X/Y/Z**), bend, perspective.
     - **Advanced Effects**: Opacity, skew (**X/Y**), scale (**X/Y**), **Depth Guide** toggle.
     - **Shadow Settings**: Shadow color, blur, and offset.
3. **Move the text directly**
   - **Click/touch & drag** the text on the image to place it precisely.
4. **Reset if needed**
   - Click the little **“X”** on the preview to clear the current image.
5. **Export your design**
   - Click **Export** to download a **.png** containing your styled text on the image. 🎉

> Tip: All gestures work with **mouse and touch screens** (using Pointer Events).

---

## 🧭 Controls Overview

<details>
<summary><strong>Text Settings</strong></summary>

- Text content (input)
- Font family (select)
- Font size (slider)
- Text color (color picker)
- Stroke color & width (outline)
</details>

<details>
<summary><strong>Position & Transform</strong></summary>

- X / Y position
- Rotation X / Y / Z
- 3D depth amount
- Bend intensity
- Perspective distance
</details>

<details>
<summary><strong>Advanced Effects</strong></summary>

- Opacity
- Skew X / Y
- Scale X / Y
- Depth Guide toggle
- Blending / Masking mode
</details>

<details>
<summary><strong>Shadow Settings</strong></summary>

- Shadow color
- Shadow blur
- Shadow offset
</details>

---

## 🖱️ Mouse & Touch Gestures

- **Drag**: Click/touch the text and move it.
- **Resize** *(if enabled with a corner handle)*: Drag the bottom-right circular handle.
- **Rotate** *(if enabled)*: Drag the top circular rotate handle to spin the text.
- **Prevent accidental selection**: The text is non-selectable while dragging for a smooth feel.

---

## 💻 Playing Around Locally (For Developers)

> If you’re starting fresh, create a React app (Vite, CRA, Next.js — your choice). Below assumes a standard React + Tailwind setup.

### 1) Install dependencies

```bash
npm install react react-dom lucide-react tailwindcss
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

### 2) Configure Tailwind

**tailwind.config.js**

```js
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}", // This line is important!
  ],
  theme: {
    extend: {},
  },
  plugins: [],
};
```

### 3) Add Tailwind to your main CSS

**src/index.css** (or your main CSS file)

```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

### 4) Run the app

```bash
npm start
# or with Vite
# npm run dev
```

---

## 📦 Project Structure (suggested)

```
src/
├─ components/
│  ├─ EditableText.tsx         # Draggable/Resizable/Rotatable text
│  └─ ControlsPanel.tsx        # Left-side sliders & inputs
├─ App.tsx                     # Upload, preview, export logic
├─ index.css                   # Tailwind directives
└─ main.tsx / index.tsx        # React entry
```

---

## 🧩 Integration Notes

- The preview container should be `position: relative;` so the text can be absolutely placed.
- Use a function like `generate3DTextStyle()` to translate your UI state into CSS transforms, shadows, stroke, etc.
- Keep text state in a single source (e.g., `textStyle`) and update it from both the **left panel** and **direct manipulation** (drag/resize/rotate).
- For consistent units, prefer **px** for draggable positions and convert to **%** only if needed.

---

## 🛠️ Troubleshooting

- **Nothing happens when I drag**: Ensure the text layer has `pointer-events` enabled and `touch-action: none;` for touch devices.
- **Text looks blurry**: Use whole pixel values for position/size or enable `will-change: transform;`.
- **Tailwind classes not applying**: Confirm the `content` paths in `tailwind.config.js` include your `src` files.

---

## 📝 License

MIT — Free to use, modify, and share. Have fun creating!
