# tints.dev Local Development

This is a static export of [tints.dev](https://tints.dev) - a Tailwind CSS palette generator.

## Quick Start

### 1. Start the Server

```bash
cd /tints_dev/www.tints.dev/www.tints.dev
python3 -m http.server 8000
```

### 2. Open in Browser

Visit: http://localhost:8000/

This will automatically redirect to the palette page.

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
└── www.tints.dev/
    ├── fonts.googleapis.com/          (cached Google Fonts)
    ├── static.cloudflareinsights.com/ (cached analytics)
    └── www.tints.dev/                 (document root - serve from here)
        ├── index.html                 (redirects to palette page)
        ├── assets/                    (CSS & JS bundles)
        ├── palette/                   (palette pages)
        └── _vercel/                   (Vercel analytics)
```
