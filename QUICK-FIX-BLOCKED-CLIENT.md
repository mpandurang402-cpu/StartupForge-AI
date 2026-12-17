# Fix: ERR_BLOCKED_BY_CLIENT

## Problem
```
POST https://firestore.googleapis.com/...
net::ERR_BLOCKED_BY_CLIENT
```

This means your **browser or extension** is blocking Firebase connections, NOT a Firebase issue.

---

## Quick Fix (Try These in Order)

### 1. Test in Incognito/Private Mode (Fastest)
```
Cmd + Shift + N (Chrome Mac)
Ctrl + Shift + N (Chrome Windows)
Cmd + Shift + P (Firefox/Safari)
```

**Open in incognito**: http://localhost:3000/dashboard/projects/QoaDDkAB9U18tdd6FruA

**If it works in incognito** → Your browser extension is the problem ✅

---

### 2. Disable Ad Blockers Temporarily

Look for these extensions and disable them:
- ✅ **uBlock Origin**
- ✅ **Adblock Plus**
- ✅ **Adblock**
- ✅ **Privacy Badger**
- ✅ **Ghostery**
- ✅ **DuckDuckGo Privacy Essentials**
- ✅ **HTTPS Everywhere**

**How to Disable**:
1. Click extension icon in toolbar
2. Click power button or toggle to OFF
3. Refresh your app page

---

### 3. Whitelist localhost in Your Ad Blocker

#### uBlock Origin:
1. Click uBlock icon
2. Click the **big power button** to disable for this site
3. Or click the **gear icon** → Whitelist tab
4. Add: `localhost`

#### Adblock Plus:
1. Click Adblock icon
2. Toggle "Block ads on localhost" to OFF
3. Refresh page

---

### 4. Check Browser Tracking Protection

#### Chrome:
1. Go to: `chrome://settings/privacy`
2. Under "Cookies and other site data"
3. Select **"Allow all cookies"** (temporarily)
4. Under "Security" → Use **"Standard protection"**
5. Refresh your app

#### Firefox:
1. Go to: `about:preferences#privacy`
2. Select **"Standard"** protection (not Strict)
3. Refresh your app

#### Safari:
1. Safari → Settings → Privacy
2. **Uncheck** "Prevent cross-site tracking"
3. Refresh your app

---

### 5. Whitelist Firebase Domains

Add these domains to your ad blocker's whitelist:

```
*.firebaseapp.com
*.googleapis.com
*.google.com
firestore.googleapis.com
identitytoolkit.googleapis.com
securetoken.googleapis.com
```

---

## Permanent Solution

### Option A: Whitelist localhost
Most ad blockers won't block localhost by default, but yours might be configured aggressively.

### Option B: Disable for Development
Keep ad blocker disabled while developing locally.

### Option C: Use Different Browser Profile
Create a separate Chrome profile for development:
1. Chrome → Settings → Add new profile
2. Name it "Development"
3. Don't install ad blockers in this profile
4. Use this for local development

---

## How to Test If It's Fixed

### 1. Open DevTools (F12)
Go to Console tab

### 2. Look for These Messages

**Good ✅**:
```
[ProjectPage] Project loaded
[ProjectPage] Report loaded with data
User authenticated successfully
```

**Bad ❌**:
```
ERR_BLOCKED_BY_CLIENT
net::ERR_BLOCKED_BY_CLIENT
Failed to load project
```

### 3. Check Network Tab
1. Open DevTools → Network tab
2. Refresh page
3. Look for requests to `firestore.googleapis.com`
4. They should be **green/200 status**, not **red/blocked**

---

## Still Not Working?

### Try a Different Browser
- ✅ Chrome (clean profile, no extensions)
- ✅ Firefox (private window)
- ✅ Safari (default settings)
- ✅ Edge

### Check System-Level Blockers
Do you have any of these installed?
- Little Snitch (Mac)
- Lulu (Mac)
- Pi-hole (network-level blocking)
- NextDNS
- AdGuard (system-level)

If yes, whitelist the Firebase domains in those tools.

---

## Verify Fix

After disabling ad blocker:

1. ✅ Hard refresh: `Cmd + Shift + R`
2. ✅ Open: http://localhost:3000/dashboard/projects/QoaDDkAB9U18tdd6FruA
3. ✅ Check console: Should see "Project loaded"
4. ✅ Check page: Should see all project data
5. ✅ Network tab: Firebase requests should be green/200

---

## Quick Checklist

- [ ] Tested in incognito mode
- [ ] Disabled ad blocker extensions
- [ ] Whitelisted localhost
- [ ] Checked browser tracking protection
- [ ] Hard refreshed browser
- [ ] Cleared browser cache
- [ ] Checked console for errors
- [ ] Verified Firebase requests not blocked in Network tab

---

**Most likely culprit**: uBlock Origin, Adblock Plus, or Privacy Badger

**Quick test**: Incognito mode → If works = Extension problem ✅
