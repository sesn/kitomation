# Kitomation — Open-Source 3D Brick Builder

An interactive, kid-friendly 3D LEGO step-by-step & virtual builder website for all **18 Architect 3128 models** (from `Architect_3128_18_Models` / `Architect_3128_18_Builds_A4 (1).pdf`).

## Features
- **All 18 models** parsed from the original `.ldr` files + `Parts by model.csv` into `web/models-data.json`
- **Two kid-friendly modes**:
  - **Step Guide**: Play/Pause/Prev/Next/Slider, speed selector (🐢 / 🚶 / 🐆), section jump pills (Chassis, Body, etc.), bouncy drop-in brick animations, pop-apart view, and Web Audio snap sounds
  - **Virtual Build**: Glowing pulsing ghost preview of the next brick — pick the matching brick from the tray (or click the ghost directly!) to snap it on and earn stars + confetti
- **Parts drawer** showing every brick and color count per model
- **Blood language scaffold** (`blood.toml` and `src/main.blood`) targeting [blood-lang.org](https://blood-lang.org/)

## Run Locally Right Now
Because the Blood compiler (`blood`) is early pre-alpha and not yet installed on this machine, you can launch the website immediately with Python:

```bash
python3 -m http.server 8080 --directory web
```

Then open **http://localhost:8080** in your browser!

## Install Blood (optional)
```bash
curl -fsSL https://blood-lang.org/install.sh | sh
export PATH="$HOME/.blood/bin:$PATH"
blood check
blood run
```

## Regenerate Model Data
```bash
python3 scripts/build_data.py
```

## Support
If Kitomation helps you or your kids build and learn, you can support it here:
[☕ Buy Me a Coffee](https://buymeacoffee.com/sesn)
