# SnapRec Studio

Free, unlimited Windows Screen & Camera Studio built with Electron + FFmpeg — featuring a crafted multi-theme studio UI, live camera controls, floating overlays, and a built-in **Auto-Edit & AI Example Visualizer** post-production suite.

## Key Features

### Studio UI & Themes
- **4 Curated Themes** synced live across all 6 windows and the Windows System Tray:
  - **Obsidian Signal** — Warm matte carbon + Signal Orange
  - **Studio Paper** — Daylight alabaster + Deep Pine
  - **Forest Brass** — Deep pine charcoal + Champagne Gold
  - **Graphite & Acid Lime** — Neutral graphite + Acid Chartreuse

### Live Recording & Camera Controls
- Direct-to-disk crash-safe recording (up to 4K 60fps, 16:9 or 9:16 vertical)
- **5 Live Layouts** (`Alt+1..5`): Circle Corner, Rounded PiP, Side-by-Side, Screen Only, Camera Only
- **Camera Size (`10%–52%`) & Camera Lens Zoom (`1.0×–2.5×`)** with quick presets (`S / M / L`), scroll-to-resize, and `Ctrl+Scroll` lens zoom right on the preview canvas
- Floating always-on-top **Webcam Bubble** (`XS / S / M / L`, synced zoom & border), **Floating Controls Pill**, **Custom Region Selector**, **Live Screen Annotations** (pen, marker, arrow, box, laser, text), and **Hidden Teleprompter** (invisible in recordings)
- **Studio Audio DSP**: real-time noise gate, dynamics compressor, EQ voice presets, smart auto-ducking, and segmented LED VU meters

### Post-Production: Studio Library & Auto-Edit Suite
- **Visual Dual-Range Timeline Trimmer** (keep range or cut middle) + 1-click export to **MP4**, **HD GIF**, **9:16 Reels**, and **MP3**
- **Auto Dead-Silence Remover (100% Offline)**: FFmpeg `silencedetect` with visual silence cut map, adjustable dB threshold, min pause, and breath padding
- **AI Example Visualizer & Auto-Captions (Gemini Audio)**: Understands Hindi, Hinglish, and English voiceovers to detect spoken examples, generate timed slide-in motion cards (**Flow Diagram**, **Comparison**, **Steps**, **Callout**, **Concept Note**), burn in styled `.ass` captions, and export `.srt` subtitles
- **Offline Manual Motion Cards**: Add and edit timed visual cards at any playhead position with live preview over the video player
- **Built-in Studio SFX & Auto-Ducked Background Music**: Synthesized `Whoosh`, `Pop`, `Ding`, `Click` SFX and a built-in Studio Ambient Bed (or custom MP3/WAV) with 1-click preview and `sidechaincompress` voice ducking
- **External Video Import**: Import any `.mp4`, `.webm`, `.mkv`, or `.mov` file into the Library to edit and export

## Getting Started

```bash
npm install
npm start
```

Or double-click `Start Recorder.bat` on Windows.

## Build Windows Installer

```bash
npm run build:win
```
