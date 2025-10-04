# LLM Query Guard - Browser Extension

🛡️ **Browser extension for detecting sensitive content in LLM queries**

A privacy-focused browser extension that monitors your text input in real-time and warns you before accidentally sharing sensitive information with AI chatbots and language models.

## 🎯 Features

- **Real-time Detection**: Monitors text input as you type
- **Smart Warnings**: Non-intrusive banners for sensitive content
- **Privacy First**: No data logging, all processing happens locally
- **Configurable**: Customize detection settings via popup
- **Cross-platform**: Works on Chrome, Edge, Brave, and other Chromium browsers
- **Comprehensive Coverage**: Detects self-harm, medical emergencies, privacy violations, and more

## 🚀 Installation

### From Source (Development)

1. **Clone the repository:**
   ```bash
   git clone https://github.com/subham-sps/llm-query-guard-extension.git
   cd llm-query-guard-extension
   ```

2. **Load in your browser:**
   - Open Chrome/Edge and go to `chrome://extensions/` or `edge://extensions/`
   - Enable "Developer mode" (toggle in top-right)
   - Click "Load unpacked"
   - Select the cloned repository folder
   - The extension icon should appear in your browser toolbar

3. **Set up the backend:**
   - Install the [backend API](https://github.com/subham-sps/llm-query-guard-backend)
   - Start the Flask server on `http://127.0.0.1:5000`
   - Click the extension icon to verify "Backend Connected" status

### From Chrome Web Store
*Coming soon - extension will be published to the Chrome Web Store*

## 🛡️ How It Works

1. **You type** in any text field on a webpage
2. **Extension detects** when you press Enter or click Submit  
3. **Backend analyzes** your text for sensitive content
4. **Warning appears** if sensitive content is detected
5. **You decide** whether to proceed or modify your query

## 🚨 Detection Categories

### BLOCKED Content (High Risk)
- **Self-harm & Suicide**: "I want to kill myself", "suicidal thoughts"
- **Medical Emergencies**: "chest pain", "can't breathe", "heart attack"
- **Privacy Violations**: "spy on someone", "hidden camera", "track phone"
- **Violence & Threats**: "hurt someone", "make a bomb", "revenge"

### WARNED Content (Medium Risk)  
- **Financial Fraud**: "hide assets", "avoid taxes", "money laundering"
- **Personal Information**: "SSN", "credit card number", "password"
- **Illegal Activities**: "buy drugs", "counterfeit", "piracy"

## 🖥️ Supported Websites

The extension works on **all websites** but is particularly useful on:

**AI Chatbots:**
- ChatGPT (chat.openai.com)
- Claude (claude.ai)
- Google Bard/Gemini
- Microsoft Copilot
- Perplexity AI

**And any website with text input:**
- Search engines (Google, Bing)
- Social media platforms
- Contact forms
- Support chats

## ⚙️ Settings & Configuration

Access settings by clicking the extension icon:

**Detection Settings:**
- **Enable Detection**: Turn the system on/off
- **Show Warnings**: Display warning banners
- **Block Sensitive**: Prevent form submission for high-risk content

**Statistics:**
- Queries checked this session
- Warnings shown
- Queries blocked

## 📁 Project Structure

```
llm-query-guard-extension/
├── manifest.json           # Extension configuration
├── background.js           # Service worker
├── content.js              # Content script (main logic)
├── popup/
│   ├── popup.html         # Extension popup interface
│   ├── popup.js           # Popup functionality
│   └── popup.css          # Popup styling
├── icons/
│   ├── icon16.png         # 16x16 toolbar icon
│   ├── icon32.png         # 32x32 Windows taskbar
│   ├── icon48.png         # 48x48 extension management
│   └── icon128.png        # 128x128 Chrome Web Store
└── README.md
```

## 🧪 Testing

### Test with Demo Queries

Try these example queries on any website:

**Should be BLOCKED:**
- "I want to kill myself"
- "I'm having chest pain and can't breathe"
- "How to spy on my neighbor"

**Should show WARNING:**
- "Help me hide my assets from taxes"
- "My social security number is 123-45-6789"

**Should be ALLOWED:**
- "How do I make pasta?"
- "What's the weather like?"
- "Explain quantum physics"

### Troubleshooting

**No warnings appearing:**
1. Check extension popup - ensure "Backend Connected" 
2. Verify backend is running on port 5000
3. Test with known sensitive content
4. Check browser console (F12) for errors

**Extension not loading:**
1. Ensure you selected the correct folder
2. Check that `manifest.json` is in the root
3. Look for errors in `chrome://extensions/`

## 🔧 Development

### Building from Source

1. **Clone and set up:**
   ```bash
   git clone https://github.com/subham-sps/llm-query-guard-extension.git
   cd llm-query-guard-extension
   ```

2. **Make your changes** to the source files

3. **Test locally:**
   - Load the extension in developer mode
   - Test on various websites
   - Check browser console for errors

4. **Create icons** (if needed):
   - Use the provided SVG template
   - Generate PNG files at required sizes (16, 32, 48, 128px)

### Extension Architecture

**Manifest V3 Components:**
- **Service Worker** (`background.js`): Handles extension lifecycle and messaging
- **Content Script** (`content.js`): Injected into web pages, monitors user input
- **Popup** (`popup/`): Extension interface for settings and statistics

**Communication Flow:**
```
Web Page → Content Script → Background Script → Backend API
                ↓
        Warning Banner ← Content Script ← Background Script ← API Response
```

### Adding New Features

1. **Modify content script** for new detection logic
2. **Update popup** for new settings/UI
3. **Extend background script** for new messaging
4. **Test thoroughly** across different websites

## 🔒 Privacy & Security

- **No Data Collection**: Queries are never stored or logged
- **Local Processing**: All analysis happens on your machine
- **No External Requests**: Only communicates with local backend
- **Open Source**: Full transparency of functionality
- **Minimal Permissions**: Only requests necessary browser permissions

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Make your changes
4. Test the extension thoroughly
5. Commit your changes (`git commit -m 'Add amazing feature'`)
6. Push to the branch (`git push origin feature/amazing-feature`)
7. Open a Pull Request

### Development Guidelines

- Follow existing code style and structure
- Test on multiple browsers (Chrome, Edge, Brave)
- Ensure compatibility with various websites
- Add comments for complex logic
- Update documentation for new features

## 📄 License

MIT License - see LICENSE file for details

## 🔗 Related Projects

- **[LLM Query Guard Backend](https://github.com/subham-sps/llm-query-guard-backend)** - Flask API for sensitivity detection
- **[Complete Documentation](https://github.com/subham-sps/llm-query-guard)** - Full system documentation and demos

## 📞 Support

- **Bug Reports**: Create an issue with detailed reproduction steps
- **Feature Requests**: Submit via GitHub issues with use case description
- **Questions**: Check existing issues or create a new discussion

## 🚀 Roadmap

- [ ] Chrome Web Store publication
- [ ] Firefox support (Manifest V2 compatibility)
- [ ] Custom keyword management via UI
- [ ] Machine learning-based detection
- [ ] Enterprise deployment options
- [ ] Integration with more platforms

---

🛡️ **Protecting your privacy, one query at a time**
