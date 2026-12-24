# Mockaa

Put your screenshots inside realistic device mockups, then export them as images. Mockaa runs in the browser and as a desktop app.

![The Mockaa editor](public/landing/editor.png)

**Try it:** [mockaa.vercel.app](https://mockaa.vercel.app) · **Mac downloads:** [mockaa-releases](https://github.com/zaane-co/mockaa-releases/releases/latest)

## What it does

- Draws phones, tablets, laptops, desktops, watches and browser windows, including many real models with their factory colors
- Shows one, two or three devices in a single image
- Turns devices in 3D: drag to change the angle, Shift + drag to rotate, double-click to reset
- Takes screenshots by upload, paste or drag and drop
- Captures a live website straight into a device, visible area or full page (desktop app only)
- Exports PNG or JPG at 1x, 2x or 3x, or copies to the clipboard
- Has undo and redo, saved styles, and light and dark themes

Your screenshots are processed on your own device.

## Run it locally

You need [Node.js](https://nodejs.org) 22 or newer.

```bash
git clone https://github.com/zaane-co/mockaa.git
cd mockaa
npm install
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Web version. Open http://localhost:3030/app.html for the editor |
| `npm run app` | Desktop app with live reload |
| `npm run build` | Type-check and build into `dist/` |
| `npm run dist:mac` | Build unsigned Mac installers into `release/` |
| `npm run dist:win` | Build Windows installers into `release/` |

No environment variables or accounts are needed.

## Tech stack

React, TypeScript, Vite, Canvas 2D, WebGL and Electron.

| Path | What is there |
| --- | --- |
| `src/App.tsx` | The editor |
| `src/render.ts` | Draws the devices |
| `src/gl3d.ts` | 3D angles |
| `src/models.ts` | The device model catalog |
| `src/Capture.tsx`, `electron/` | Website capture and the desktop app |
| `index.html`, `src/home.*` | The website |

## Contributing

Bug reports, new device models and pull requests are welcome. Start with [CONTRIBUTING.md](CONTRIBUTING.md) and the [Code of Conduct](CODE_OF_CONDUCT.md).

## License

[MIT](LICENSE), Copyright (c) 2026 Zaane Technologies.

The license covers the code. It does not grant rights to the Mockaa or Zaane names and logos, or to the third-party logos and brand names that appear in screenshots. Device names belong to their owners, and Mockaa is not affiliated with them.
