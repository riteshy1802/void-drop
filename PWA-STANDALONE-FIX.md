# PWA Standalone Mode - Troubleshooting

## Why It Opens in Chrome Instead of Standalone

### Common Causes:

1. **Not using HTTPS** (most common)
   - PWAs require HTTPS in production
   - Exception: `localhost` on desktop Chrome
   - Mobile Chrome requires HTTPS even for local testing

2. **Invalid icons**
   - Current icons are .ico files renamed to .png
   - Chrome needs proper PNG files

3. **Manifest not loaded**
   - Check browser console for errors

## Fix It Now

### Step 1: Generate Proper Icons (REQUIRED)

Your current icons are invalid. Do this:

**Option A: Online (Fastest)**
1. Go to: https://realfavicongenerator.net/
2. Upload `src/app/favicon.ico`
3. Download package
4. Extract and copy these to `/public/`:
   - `android-chrome-192x192.png` → `icon-192.png`
   - `android-chrome-512x512.png` → `icon-512.png`
   - `apple-touch-icon.png` → `apple-touch-icon.png`

**Option B: Use This Script**
```bash
# Install sharp (if not installed)
npm install sharp-cli -g

# Generate icons
npx sharp -i src/app/favicon.ico -o public/icon-192.png resize 192 192
npx sharp -i src/app/favicon.ico -o public/icon-512.png resize 512 512
npx sharp -i src/app/favicon.ico -o public/apple-touch-icon.png resize 180 180
```

### Step 2: Test Locally (Desktop)

```bash
npm run dev
```

1. Open Chrome: `http://localhost:3000`
2. Open DevTools → Application → Manifest
3. Check for errors (should show no errors)
4. Look for install button in address bar
5. Click install - should open in standalone window

### Step 3: Test on Mobile (Requires HTTPS)

**Option A: Deploy to Vercel/Netlify**
```bash
# Deploy to get HTTPS URL
vercel deploy
# or
netlify deploy
```

**Option B: Use ngrok for local testing**
```bash
# Install ngrok
npm install -g ngrok

# In terminal 1:
npm run dev

# In terminal 2:
ngrok http 3000

# Use the https:// URL on your phone
```

**Option C: Use Vercel dev with HTTPS**
```bash
npm install -g vercel
vercel dev --listen 3000
```

### Step 4: Install on Mobile

1. Open the HTTPS URL in Chrome mobile
2. Tap menu (⋮) → "Add to Home screen"
3. Tap "Add"
4. Find "VoidDrop" icon on home screen
5. Tap it - should open WITHOUT Chrome UI

## Verify It's Working

### Desktop Chrome
- Install button appears in address bar
- After install, opens in separate window
- No browser UI (address bar, tabs)
- App icon in taskbar/dock

### Mobile Chrome
- "Add to Home screen" option available
- After adding, icon appears on home screen
- Tapping icon opens app WITHOUT Chrome UI
- Full screen experience
- Status bar matches theme color

## Debug Checklist

Run through this:

```bash
# 1. Check manifest is valid
curl http://localhost:3000/manifest.json

# 2. Check icons exist
ls -la public/icon-*.png

# 3. Check service worker
curl http://localhost:3000/sw.js

# 4. Start dev server
npm run dev
```

Then in Chrome DevTools:
1. Application → Manifest (should show no errors)
2. Application → Service Workers (should register)
3. Lighthouse → PWA audit (should pass)

## Still Not Working?

### Clear Everything
```javascript
// In browser console:
navigator.serviceWorker.getRegistrations().then(r => r.forEach(reg => reg.unregister()))
```

Then:
1. Clear browser cache
2. Close all tabs
3. Restart browser
4. Try again

### Check Console Errors
Look for:
- Manifest parsing errors
- Icon loading errors
- Service worker registration errors

### Verify HTTPS
```bash
# Must see https:// (not http://)
echo "Current URL must be HTTPS for mobile"
```

## Quick Test Command

```bash
# Generate icons + start server
npm install sharp-cli -g && \
npx sharp -i src/app/favicon.ico -o public/icon-192.png resize 192 192 && \
npx sharp -i src/app/favicon.ico -o public/icon-512.png resize 512 512 && \
npx sharp -i src/app/favicon.ico -o public/apple-touch-icon.png resize 180 180 && \
npm run dev
```

Then test at `http://localhost:3000`

## Expected Behavior

✅ **Desktop**: Install button → Opens in app window
✅ **Mobile (HTTPS)**: Add to home → Opens standalone
❌ **Mobile (HTTP)**: Won't work in standalone mode

## The Real Fix

**You MUST have:**
1. ✅ Valid PNG icons (not .ico renamed)
2. ✅ HTTPS (for mobile testing)
3. ✅ Valid manifest.json
4. ✅ Service worker registered

**Current status:**
- ✅ Manifest is correct
- ✅ Service worker is correct
- ❌ Icons are invalid (need proper PNGs)
- ❓ HTTPS status unknown

**Next step:** Generate proper icons using the methods above.
