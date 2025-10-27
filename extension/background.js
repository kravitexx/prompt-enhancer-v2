// Background service worker for handling API requests

const API_BASE_URL = 'http://127.0.0.1:5000';

// Listen for messages from content scripts and popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'enhancePrompt') {
    handleEnhancePrompt(request.text, sendResponse, request.fullContext);
    return true; // Will respond asynchronously
  } else if (request.action === 'getSites') {
    handleGetSites(sendResponse);
    return true;
  } else if (request.action === 'saveSites') {
    handleSaveSites(request.sites, sendResponse);
    return true;
  } else if (request.action === 'getSavedPrompts') {
    handleGetSavedPrompts(sendResponse);
    return true;
  } else if (request.action === 'savePrompt') {
    handleSavePrompt(request.text, sendResponse);
    return true;
  } else if (request.action === 'deletePrompt') {
    handleDeletePrompt(request.id, sendResponse);
    return true;
  } else if (request.action === 'testApiKey') {
    handleTestApiKey(request.apiKey, sendResponse);
    return true;
  }
});

// Enhance prompt via backend
async function handleEnhancePrompt(text, sendResponse, fullContext = null) {
  try {
    // Get API key from storage
    const result = await chrome.storage.sync.get(['geminiApiKey']);
    const apiKey = result.geminiApiKey;
    
    if (!apiKey) {
      sendResponse({ 
        success: false, 
        error: 'No API key configured. Please set your Gemini API key in the extension options.' 
      });
      return;
    }
    
    // Prepare request body
    const requestBody = { text, apiKey };
    if (fullContext) {
      requestBody.fullContext = fullContext;
    }
    
    const response = await fetch(`${API_BASE_URL}/enhance`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody)
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    sendResponse({ success: true, suggestions: data.suggestions });
  } catch (error) {
    console.error('Error enhancing prompt:', error);
    sendResponse({ success: false, error: error.message });
  }
}

// Get approved sites
async function handleGetSites(sendResponse) {
  try {
    const response = await fetch(`${API_BASE_URL}/sites`);
    const data = await response.json();
    sendResponse({ success: true, sites: data.sites });
  } catch (error) {
    console.error('Error getting sites:', error);
    sendResponse({ success: false, error: error.message });
  }
}

// Save approved sites
async function handleSaveSites(sites, sendResponse) {
  try {
    const response = await fetch(`${API_BASE_URL}/sites`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ sites })
    });

    const data = await response.json();
    sendResponse({ success: true });
  } catch (error) {
    console.error('Error saving sites:', error);
    sendResponse({ success: false, error: error.message });
  }
}

// Get saved prompts
async function handleGetSavedPrompts(sendResponse) {
  try {
    const response = await fetch(`${API_BASE_URL}/saved_prompts`);
    const data = await response.json();
    sendResponse({ success: true, prompts: data.prompts });
  } catch (error) {
    console.error('Error getting saved prompts:', error);
    sendResponse({ success: false, error: error.message });
  }
}

// Save a prompt
async function handleSavePrompt(text, sendResponse) {
  try {
    const response = await fetch(`${API_BASE_URL}/save_prompt`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ text })
    });

    const data = await response.json();
    sendResponse({ success: true, id: data.id });
  } catch (error) {
    console.error('Error saving prompt:', error);
    sendResponse({ success: false, error: error.message });
  }
}

// Delete a prompt
async function handleDeletePrompt(id, sendResponse) {
  try {
    const response = await fetch(`${API_BASE_URL}/delete_prompt`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ id })
    });

    const data = await response.json();
    sendResponse({ success: true });
  } catch (error) {
    console.error('Error deleting prompt:', error);
    sendResponse({ success: false, error: error.message });
  }
}

// Test API key
async function handleTestApiKey(apiKey, sendResponse) {
  try {
    const response = await fetch(`${API_BASE_URL}/test_api_key`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ apiKey })
    });

    const data = await response.json();
    sendResponse({ success: true, valid: data.valid, message: data.message });
  } catch (error) {
    console.error('Error testing API key:', error);
    sendResponse({ success: false, valid: false, message: error.message });
  }
}
