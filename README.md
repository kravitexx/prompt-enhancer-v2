# Prompt Enhancer Chrome Extension

**Enhance your chatbot prompts with AI-powered suggestions using Google's Gemini API**

A Chrome extension with Python backend that helps you improve your chatbot prompts by providing intelligent, context-aware suggestions.

**🆕 Version 1.1.0 - Now with Enhance+ for context-aware partial enhancements!**

---

## ✨ Features

- **🆕 Context-Aware Enhance+**: Select specific text portions and enhance them while maintaining full prompt context
- **AI-Powered Enhancement**: Uses Google Gemini 2.0 Flash to generate 5 improved versions of your prompts
- **Dual Enhancement Modes**: 
  - **Enhance**: Standard enhancement (selected text or full prompt)
  - **Enhance+**: Context-aware enhancement (analyzes full text while enhancing selection)
- **Seamless Integration**: Works on ChatGPT, Claude, Gemini, Perplexity, and custom sites
- **Smart UI**: Non-intrusive buttons positioned beside your input area (doesn't cover text or buttons)
- **Partial Enhancement**: Select specific text portions to enhance, or enhance the entire prompt
- **Movable & Resizable Overlay**: Drag and resize the suggestions panel to your preference
- **Save Favorites**: Store your best prompts for future use
- **Easy Management**: Popup interface to view, copy, and delete saved prompts
- **User API Keys**: Each user provides their own FREE Gemini API key (no .env file needed!)
- **Configurable Sites**: Add or remove websites where the extension activates

---

## 🚀 Quick Start

### Prerequisites

- **Python 3.8+** installed
- **Google Chrome** browser
- **Gemini API Key** (FREE from Google)

---

## 📦 Setup Instructions

### Step 1: Install Backend Dependencies

```powershell
cd backend
pip install -r requirements.txt
```

This installs:
- Flask (web server)
- Flask-CORS (Chrome extension support)
- google-genai (Gemini AI SDK)

**Note:** No .env file needed! Users configure API keys in the extension.

---

### Step 2: Start Backend Server

**Option A:** Double-click `start_backend.bat`

**Option B:** Run manually:
```powershell
cd backend
python app.py
```

You should see:
```
🚀 Starting Prompt Enhancer Backend...
📍 Server running at http://127.0.0.1:5000
```

**Keep this terminal open** - the extension needs it running.

---

### Step 3: Install Chrome Extension

1. Open Chrome and go to: `chrome://extensions/`

2. Enable "Developer mode" (toggle in top-right)

3. Click "Load unpacked"

4. Select the `extension` folder from this project

5. Extension icon appears in Chrome toolbar ✅

---

### Step 4: Configure Your API Key

1. **Get FREE API Key:**
   - Visit: https://aistudio.google.com/app/apikey
   - Sign in with Google account
   - Click "Create API Key"
   - Copy the key (starts with `AIza...`)

2. **Add to Extension:**
   - Click extension icon in Chrome toolbar
   - Go to "Settings" tab or right-click → "Options"
   - Paste your API key in the "API Key Configuration" section
   - Click "🧪 Test API Key" (should show green checkmark ✅)
   - Click "💾 Save API Key"

**Done!** Your API key is stored securely in Chrome.

---

## 🎯 Usage

### Enhancing Prompts

1. **Visit a supported chatbot website**:
   - ChatGPT: https://chatgpt.com/
   - Claude: https://claude.ai/
   - Gemini: https://gemini.google.com/
   - Perplexity: https://www.perplexity.ai/

2. **Type your prompt** in the input area

3. **Choose your enhancement mode:**
   - **No selection**: Click "✨ Enhance" button (appears to the RIGHT)
   - **With selection**: See both buttons (read below)

4. **View suggestions** in the overlay panel

5. **Move/Resize the panel:**
   - Drag the purple header to move it anywhere on screen
   - Drag the bottom-right corner to resize
   - Panel stays within viewport boundaries

6. **Choose an action** for each suggestion:
   - **🔄 Replace**: Replace your original text (or just selected text) with this suggestion
   - **📋 Copy**: Copy the suggestion to clipboard
   - **⭐ Save**: Save to your favorites

### 🆕 Enhancement Modes Explained

#### Mode 1: Full Text Enhancement (No Selection)
**When you see:** One button (✨ Enhance)

1. Don't select any text
2. Click "✨ Enhance" 
3. Entire prompt is enhanced

**Example:**
```
Your text: "I want to learn programming"
→ Enhances entire sentence
→ Replace replaces everything
```

#### Mode 2: Standard Partial Enhancement (With Selection)
**When you see:** Two buttons stacked:
- ✨+ **Enhance+** (top, pink gradient)
- ✨ **Enhance** (bottom, purple gradient)

**Using Regular Enhance:**
1. Select specific text (e.g., "Python" in "I want to learn Python programming")
2. Click "✨ Enhance" (bottom button)
3. Only selected text is sent to API (no context)
4. Suggestions enhance just the selection
5. Replace updates only the selected portion

**Example:**
```
Your text: "I want to learn Python programming"
Select: "Python"
Click: ✨ Enhance
→ Suggestions: "Python 3", "modern Python", "Python fundamentals"
→ Replace changes only "Python" part
```

#### Mode 3: 🆕 Context-Aware Enhancement (Enhance+)
**When you see:** Two buttons (after selecting text)

**Using Enhance+:**
1. Select specific text to improve
2. Click "✨+ Enhance+" (top button, pink gradient)
3. API receives BOTH:
   - Your selected text (to enhance)
   - Full text (for context)
4. Suggestions fit seamlessly into your full prompt
5. Replace updates only the selected portion

**Example:**
```
Your text: "I want to learn Python programming and build web applications"
Select: "Python programming"
Click: ✨+ Enhance+

AI sees BOTH:
- Selected: "Python programming"
- Context: "...and build web applications"

→ Context-aware suggestions:
  • "Python web development" (knows about web apps!)
  • "Python backend programming" (understands context!)
  • "Flask/Django Python programming" (web-focused!)
→ Replace changes only "Python programming" part
```

**Key Difference:**
- **Enhance**: Treats selection in isolation
- **Enhance+**: Considers full prompt context for better suggestions

### When to Use Each Mode

| Scenario | Use This | Why |
|----------|----------|-----|
| Improve entire prompt | ✨ Enhance (no selection) | Full rewrite needed |
| Fix a specific word/phrase | ✨ Enhance | Selection doesn't need context |
| Improve part while keeping context | ✨+ Enhance+ | Best of both worlds! |

**Pro Tip:** When in doubt with a selection, try Enhance+ first! It usually gives more relevant suggestions.

### Managing Saved Prompts

1. **Click the extension icon** in Chrome toolbar
2. View all your saved prompts in the "Saved Prompts" tab
3. **Copy** or **Delete** any saved prompt
4. Click **🔄 Refresh** to reload the list

### Configuring Sites

1. **Click the extension icon** in Chrome toolbar
2. Click "Options Page" or right-click extension icon → "Options"
3. **Manage API Key**: Test and update your Gemini API key
4. **Add new sites**: Enter a URL and click "➕ Add Site"
5. **Remove sites**: Click "🗑️ Remove" next to any site
6. Changes are saved automatically

---

## 📁 Project Structure

```
promptenhnacev3/
├── START_HERE.md              # Quick start guide (read this first!)
├── README.md                  # Full documentation (this file)
├── NO_ENV_FILE.md             # Explains API key management
├── GET_STARTED.md             # Detailed setup guide
├── FIXES_APPLIED.md           # Recent bug fixes and improvements
├── start_backend.bat          # Quick start script for backend
│
├── backend/
│   ├── app.py                 # Flask server with API endpoints
│   ├── database.py            # SQLite database operations
│   ├── gemini_service.py      # Gemini API integration
│   ├── requirements.txt       # Python dependencies (3 packages)
│   └── ENV_FILE_INFO.md       # Why .env is not needed
│
└── extension/
    ├── manifest.json          # Extension configuration (Manifest V3)
    ├── background.js          # Service worker for API calls
    ├── content_script.js      # Injected script for page interaction
    ├── content_styles.css     # Styles for enhance button & overlay
    ├── popup.html             # Extension popup interface
    ├── popup.css              # Popup styles
    ├── popup.js               # Popup logic
    ├── options.html           # Options page (API key + sites)
    ├── options.css            # Options page styles
    ├── options.js             # Options page logic
    └── icons/                 # Extension icons (16, 32, 48, 128px)
```

---

## 🔧 API Endpoints

The Python backend provides these endpoints:

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/enhance` | POST | Generate enhanced prompt suggestions (requires apiKey in body) |
| `/test_api_key` | POST | Validate Gemini API key |
| `/sites` | GET | Get list of approved sites |
| `/sites` | POST | Save list of approved sites |
| `/saved_prompts` | GET | Get all saved prompts |
| `/save_prompt` | POST | Save a prompt to favorites |
| `/delete_prompt` | DELETE | Delete a saved prompt |
| `/health` | GET | Health check endpoint |

---

## 🛠️ Troubleshooting

### Enhance button doesn't appear
- Wait 2-3 seconds after page loads (extension monitors for text areas)
- Reload the webpage (Ctrl+R or F5)
- Check that the site is in your approved list (Options page)
- Verify the extension is enabled in `chrome://extensions/`
- Check Chrome DevTools Console (F12) for errors

### "No API key configured" error
- Click extension icon → Options
- Add your Gemini API key in the "API Key Configuration" section
- Click "🧪 Test API Key" to verify
- Click "💾 Save API Key"

### "Server offline" error
- Verify backend is running: `python backend/app.py`
- Check terminal shows "Server running at http://127.0.0.1:5000"
- Check that your firewall isn't blocking port 5000
- Look for errors in the terminal

### "Invalid API key" or "API quota exhausted"
- Test your key in Options page (🧪 Test API Key button)
- Visit https://aistudio.google.com/app/apikey to check quota
- Create a NEW API key if quota is exhausted (they're FREE!)
- Update the key in extension Options

### Replace button replaces entire text (even when text is selected)
- This is now FIXED! ✅
- Highlight text → Enhance → Replace = Only highlighted text changes
- No highlight → Enhance → Replace = Entire text changes

### Suggestions panel appears off-screen
- This is now FIXED! ✅
- Panel appears beside input box
- Drag the purple header to move it
- Drag bottom-right corner to resize

---

## 🔐 Security Notes

- **Your API key is stored encrypted in Chrome** (sync storage)
- No .env file needed for users
- Backend runs locally on your machine (127.0.0.1)
- No data sent to external servers except Gemini API
- All saved prompts stored locally in SQLite database
- Each user uses their own API key (not shared)

---

## 📝 Dependencies

### Backend (Python)
- **Flask 3.1.2** - Web framework
- **Flask-CORS 6.0.1** - Cross-origin resource sharing
- **google-genai 1.46.0** - Google Generative AI SDK

**Note:** python-dotenv removed (no longer needed)

### Frontend (Chrome Extension)
- Manifest V3
- Vanilla JavaScript (no frameworks required)
- Chrome Storage API (sync storage)

---

## 🎨 Customization

### Adding Custom Sites
1. Go to Options page
2. Enter the full URL (e.g., `https://example.com/`)
3. Click "Add Site" and save

### Changing Number of Suggestions
Edit `backend/gemini_service.py`:
```python
def generate_suggestions(self, user_prompt, num_suggestions=5):
```
Change `num_suggestions=5` to your desired number.

### Modifying UI Colors
Edit `extension/content_styles.css` to customize colors, sizes, and positioning.

---

## 📄 License

This project is provided as-is for educational and personal use.

---

## 🤝 Support

If you encounter issues:
1. Check the Troubleshooting section above
2. Verify all setup steps were completed
3. Check backend terminal for error messages
4. Review Chrome DevTools console for extension errors

---

## 🌟 Tips for Best Results

- **Be specific**: More detailed prompts get better enhancements
- **Use context**: Include relevant background information
- **Experiment**: Try different suggestion styles for various tasks
- **Save favorites**: Build a library of effective prompts
- **Iterate**: Use enhanced prompts as starting points for further refinement

---

**Enjoy enhanced prompting! ✨**
