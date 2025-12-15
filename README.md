# tints.dev with Supporting Colors

Enhanced [tints.dev](https://tints.dev) palette generator with mathematically derived supporting colors.

## Quick Start

```bash
cd ~/tints_dev/www.tints.dev/www.tints.dev && python3 -m http.server 8000
```

Then open: **http://localhost:8000/**

## Features

### Supporting Color Palettes

When you select a primary color, the system automatically generates 11 palettes:

- **Primary** - Your chosen brand color
- **Warning** (yellow-orange) - For caution messages and alerts
- **Danger** (red) - For errors and destructive actions
- **Success** (green) - For positive feedback and confirmations
- **Info** (blue) - For informational messages
- **6 Grey variants** - Tinted neutrals for backgrounds, borders, and text

### Algorithm Highlights

**Supporting Color Generation (500 swatches):**
- **Golden ratio seeding** (φ = 1.618) with prime offsets ensures different primaries produce different supporting hues
- **Exact perceived brightness matching** using `√(0.299r² + 0.587g² + 0.114b²) / 255`
- Semantic hue ranges: warning (30-55°), danger (350-25°), success (100-145°), info (205-235°)

**Full Palette Generation (all swatches 50-950):**
- Uses the **exact tints.dev algorithm** reverse-engineered from the original
- **HSLuv color space** for perceptually uniform lightness distribution
- **Perceived brightness matching** across all stops - every swatch at a given stop (e.g., all 200s) has the same perceived brightness
- **RGB spread matching** for chromatic colors - ensures visual saturation consistency across different hues (prevents green from looking more vivid than blue at the same stop)
- **Preserved low saturation** for grey palettes - neutrals stay properly grey instead of being forced to match chromatic saturation

**Why RGB Spread Matching?**
Different hues at the same HSLuv saturation appear visually different - green looks more "vivid" than blue at the same saturation percentage. RGB spread (max channel - min channel) correlates better with perceived saturation, so we match this value across all chromatic supporting colors.

## Running Tests

```bash
node test-algorithm.js
```

This runs comprehensive tests including:
- Hue range verification (each supporting color stays in its semantic range)
- Perceived brightness matching (all swatches at each stop match within tolerance)

## Pages

| URL | Description |
|-----|-------------|
| http://localhost:8000/ | Redirects to test page |
| http://localhost:8000/test-palettes.html | Supporting colors interface |
| http://localhost:8000/palette/... | Original tints.dev UI |

## Stopping the Server

### Option 1: Ctrl+C
If the server is running in your terminal, press `Ctrl+C` to stop it.

### Option 2: Kill by Port
If the port is occupied or you need to kill a background server:

```bash
# Find and kill process on port 8000
lsof -ti:8000 | xargs kill -9
```

### Option 3: Kill by Process Name
```bash
pkill -f "python3 -m http.server"
```

## Troubleshooting

### CSS/JS Not Loading

**Problem**: Page loads but looks unstyled (no CSS) or is non-interactive (no JS).

**Cause**: The HTML files use absolute paths like `/assets/...`. These only work when served from the correct document root.

**Solution**: Make sure you're running the server from the `www.tints.dev/www.tints.dev/` directory, NOT the project root.

```bash
# Correct
cd /tints_dev/www.tints.dev/www.tints.dev && python3 -m http.server 8000

# Wrong - assets won't load
cd /tints_dev && python3 -m http.server 8000
```

### Port Already in Use

**Problem**: `OSError: [Errno 48] Address already in use`

**Solution**: Kill the existing process on that port:
```bash
lsof -ti:8000 | xargs kill -9
```

Or use a different port:
```bash
python3 -m http.server 8080
```

### Alternative: Use npx serve

If you have Node.js installed:
```bash
cd /tints_dev/www.tints.dev/www.tints.dev
npx serve -p 8000
```

## Directory Structure

```
tints_dev/
├── README.md                          (this file)
├── test-algorithm.js                  (Node.js test script)
└── www.tints.dev/
    ├── fonts.googleapis.com/          (cached Google Fonts)
    ├── static.cloudflareinsights.com/ (cached analytics)
    └── www.tints.dev/                 (document root - serve from here)
        ├── index.html                 (redirects to test-palettes.html)
        ├── test-palettes.html         (supporting colors interface)
        ├── assets/
        │   ├── supporting-colors.js   (golden ratio hue generation + perceived brightness)
        │   ├── palette-integration.js (exact tints.dev swatch algorithm + HSLuv)
        │   ├── load-supporting-colors.js (loader script)
        │   └── Generator-*.js         (original tints.dev code)
        ├── palette/                   (original tints.dev palette pages)
        └── _vercel/                   (Vercel analytics)
```

## Key Files

| File | Purpose |
|------|---------|
| `supporting-colors.js` | Generates supporting color hues using golden ratio seeding, matches perceived brightness at 500 stop |
| `palette-integration.js` | Generates 11-swatch palettes using exact tints.dev algorithm with HSLuv, plus perceived brightness and RGB spread matching across all stops |
| `test-algorithm.js` | Node.js test script - verifies hue ranges and perceived brightness matching |
