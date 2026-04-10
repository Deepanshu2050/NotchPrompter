# 🎬 NotchPrompter (macOS Electron App)

<div align="center">
  <h3>The ultimate, invisible teleprompter that lives right inside your screen notch or dynamic island.</h3>
  <p>Deliver presentations flawlessly without taking your eyes off the camera. Featuring continuous scrolling, a beautiful frosted-glass Control Panel, and advanced hotkeys.</p>
</div>

---

## ✨ Features

- **📸 Perfect Eye Contact**: Sits inside the macOS notch or as a clean floating pill right under your camera, ensuring you maintain eye contact while reading.
- **🎛️ Elegant Control Panel**: A vibrant, frosted-glass control window designed natively for macOS.
- **🔄 Antigravity Scrolling**: Smooth, distraction-free continuous text scrolling.
- **💾 Auto-Sync Persistence**: Never lose your scripts. Features real-time state saving using `electron-store`.
- **🖥️ Dual Modes**: 
  - **Notch Mode**: Seamless fit (`y=0`, `h=38`) for MacBook standard notches.
  - **Pill Mode**: Floating capsule (`y=8`, `h=80`) perfectly suited for the M2 MacBook Air design.

## ⌨️ Global Shortcuts

Control the prompter globally without switching away from your active apps:

- <kbd>Cmd</kbd> + <kbd>Shift</kbd> + <kbd>P</kbd> — Play/Pause Script
- <kbd>Cmd</kbd> + <kbd>Shift</kbd> + <kbd>R</kbd> — Reset to Top
- <kbd>Cmd</kbd> + <kbd>Shift</kbd> + <kbd>H</kbd> — Hide/Show Prompter Window

## 🛠️ Built With

- **Electron** (Backend orchestration and native OS integration)
- **Vite** (Rapid building and bundling)
- **React.js** (Dynamic UI rendering)
- **Tailwind CSS** (Beautiful system styling)

---

## 🚀 Getting Started

### Prerequisites
Make sure you have Node.js and npm installed on your system.

### Development

1. Clone or download the repository.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server (runs both Vite and Electron simultaneously):
   ```bash
   npm run dev
   ```

### Packaging (.dmg)

Want to share the app or install it permanently? Build a production `.dmg` installer using `electron-builder`:

```bash
npm run build
```
*(The generated installer will be found inside the `/dist-electron` folder).*

---

## 🤝 Contributing

Contributions, issues, and feature requests are always welcome! Feel free to check the issues page or submit PRs.

## 📄 License
This project is open source and available for personal or professional use!

---

<div align="center">
  <i>Developed to make your presentations seamless. If you like it, give this repository a ⭐!</i>
</div>
