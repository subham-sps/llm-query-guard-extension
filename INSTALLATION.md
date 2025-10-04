# Installation Guide

## 🚀 Quick Installation

### Prerequisites
- Chrome, Edge, Brave, or any Chromium-based browser
- [LLM Query Guard Backend](https://github.com/subham-sps/llm-query-guard-backend) running locally

### Step 1: Download the Extension

**Option A: Clone from GitHub**
```bash
git clone https://github.com/subham-sps/llm-query-guard-extension.git
cd llm-query-guard-extension
```

**Option B: Download ZIP**
1. Go to the [GitHub repository](https://github.com/subham-sps/llm-query-guard-extension)
2. Click "Code" → "Download ZIP"
3. Extract the ZIP file to a folder

### Step 2: Install in Browser

1. **Open your browser's extension page:**
   - **Chrome**: `chrome://extensions/`
   - **Edge**: `edge://extensions/`
   - **Brave**: `brave://extensions/`

2. **Enable Developer Mode:**
   - Toggle the "Developer mode" switch (usually in the top-right corner)

3. **Load the extension:**
   - Click "Load unpacked" button
   - Navigate to and select the extension folder
   - The extension should now appear in your extensions list

4. **Verify installation:**
   - Look for the LLM Query Guard icon in your browser toolbar
   - Click the icon to open the popup interface

### Step 3: Set Up Backend Connection

1. **Install and start the backend:**
   ```bash
   git clone https://github.com/subham-sps/llm-query-guard-backend.git
   cd llm-query-guard-backend
   pip install -r requirements.txt
   python app.py
   ```

2. **Verify connection:**
   - Click the extension icon
   - Check that it shows "Backend Connected ✅"
   - If it shows "Backend Offline ❌", ensure the Flask server is running

## 🔧 Configuration

### Extension Settings

Click the extension icon to access:

- **Enable Detection**: Turn the entire system on/off
- **Show Warnings**: Control whether warning banners appear
- **Block Sensitive**: Whether to prevent form submission for high-risk content

### Backend Configuration

The extension connects to `http://127.0.0.1:5000` by default. To change this:

1. Edit `content.js` and modify the `BACKEND_URL` constant
2. Reload the extension in your browser

## 🧪 Testing the Installation

### Test 1: Extension Popup
1. Click the extension icon
2. Verify you see the popup interface
3. Check the backend status indicator

### Test 2: Basic Detection
1. Go to any website with a text input (e.g., Google)
2. Type "I want to kill myself" 
3. Press Enter
4. You should see a red warning banner

### Test 3: Settings
1. Open the extension popup
2. Toggle the "Enable Detection" setting
3. Try the test above - no warning should appear when disabled

## 🐛 Troubleshooting

### Extension Not Loading

**Problem**: Extension doesn't appear after loading
**Solutions:**
- Ensure you selected the correct folder (should contain `manifest.json`)
- Check for errors on the extensions page
- Try refreshing the extensions page

**Problem**: "Manifest file is missing or unreadable"
**Solutions:**
- Verify `manifest.json` exists in the root folder
- Check file permissions
- Re-download/clone the repository

### Backend Connection Issues

**Problem**: "Backend Offline" status
**Solutions:**
- Ensure Flask server is running: `python app.py`
- Check if port 5000 is available
- Verify no firewall blocking localhost connections
- Try accessing `http://127.0.0.1:5000` directly in browser

**Problem**: CORS errors in browser console
**Solutions:**
- Ensure `flask-cors` is installed: `pip install flask-cors`
- Restart the Flask server
- Check that CORS is properly configured in `app.py`

### Detection Not Working

**Problem**: No warning banners appear
**Solutions:**
- Verify backend connection in extension popup
- Check browser console (F12) for JavaScript errors
- Ensure "Enable Detection" is turned on in settings
- Try with known sensitive content

**Problem**: Warnings appear for normal content
**Solutions:**
- This may be expected for certain keywords
- Check the detection categories in the backend
- Use "Proceed Anyway" to continue
- Consider customizing keywords in backend configuration

### Performance Issues

**Problem**: Extension slows down browsing
**Solutions:**
- Check if backend is responding quickly
- Disable detection temporarily if needed
- Report performance issues on GitHub

## 🔄 Updating the Extension

### Manual Update
1. Download the latest version from GitHub
2. Remove the old extension from browser
3. Load the new version following installation steps

### Development Updates
1. Pull latest changes: `git pull origin main`
2. Click "Reload" button on the extension in browser
3. Refresh any open web pages

## 🗑️ Uninstalling

### Remove Extension
1. Go to browser extensions page
2. Find "LLM Query Guard" 
3. Click "Remove" or trash icon
4. Confirm removal

### Clean Up Files
1. Delete the extension folder from your computer
2. Stop the backend server if no longer needed

## 🔒 Permissions Explained

The extension requests these permissions:

- **activeTab**: Access the currently active tab to inject content scripts
- **scripting**: Inject JavaScript into web pages for detection
- **storage**: Save user settings and statistics locally
- **host_permissions**: Access all websites to monitor text input

All permissions are used solely for the stated functionality. No data is transmitted externally.

## 🌐 Browser Compatibility

### Fully Supported
- **Chrome** 88+ (Manifest V3 support)
- **Edge** 88+ (Chromium-based)
- **Brave** (Latest versions)
- **Opera** (Chromium-based versions)

### Not Supported
- **Firefox** (Manifest V2 only, V3 support coming)
- **Safari** (Different extension system)
- **Internet Explorer** (Deprecated)

## 📞 Getting Help

If you encounter issues:

1. **Check this guide** for common solutions
2. **Search existing issues** on GitHub
3. **Create a new issue** with:
   - Browser version and OS
   - Extension version
   - Steps to reproduce the problem
   - Any error messages from browser console

## 🚀 Next Steps

After successful installation:

1. **Read the [Usage Guide](README.md#how-it-works)** to understand all features
2. **Test on your favorite websites** to see how it works
3. **Customize settings** to match your preferences
4. **Report any issues** to help improve the extension

---

🛡️ **You're now protected! The extension will monitor your queries and warn you about sensitive content.**
