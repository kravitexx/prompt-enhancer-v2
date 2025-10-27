let currentSites = [];
let apiKeyVisible = false;

const DEFAULT_SITES = [
  'https://chatgpt.com/',
  'https://gemini.google.com/',
  'https://claude.ai/',
  'https://www.perplexity.ai/'
];

document.addEventListener('DOMContentLoaded', function() {
  loadApiKey();
  loadSites();
  
  // API Key handlers
  document.getElementById('save-api-btn').addEventListener('click', saveApiKey);
  document.getElementById('test-api-btn').addEventListener('click', testApiKey);
  document.getElementById('toggle-visibility-btn').addEventListener('click', toggleApiKeyVisibility);
  document.getElementById('api-key-input').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
      saveApiKey();
    }
  });
  
  // Sites handlers
  document.getElementById('add-site-btn').addEventListener('click', addSite);
  document.getElementById('new-site-input').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
      addSite();
    }
  });
  
  document.getElementById('save-btn').addEventListener('click', saveSites);
  document.getElementById('reset-btn').addEventListener('click', resetToDefaults);
});

// API Key Management Functions

function loadApiKey() {
  chrome.storage.sync.get(['geminiApiKey'], function(result) {
    if (result.geminiApiKey) {
      document.getElementById('api-key-input').value = result.geminiApiKey;
      showApiStatus('API key loaded', 'success');
      setTimeout(() => hideApiStatus(), 2000);
    }
  });
}

function saveApiKey() {
  const apiKey = document.getElementById('api-key-input').value.trim();
  
  if (!apiKey) {
    showApiStatus('Please enter an API key', 'error');
    return;
  }
  
  if (!apiKey.startsWith('AIza')) {
    showApiStatus('API key should start with "AIza"', 'error');
    return;
  }
  
  chrome.storage.sync.set({ geminiApiKey: apiKey }, function() {
    showApiStatus('✅ API key saved successfully!', 'success');
    showNotification('API key saved! You can now use the extension.', 'success');
  });
}

function testApiKey() {
  const apiKey = document.getElementById('api-key-input').value.trim();
  
  if (!apiKey) {
    showApiStatus('Please enter an API key first', 'error');
    return;
  }
  
  showApiStatus('Testing API key...', 'testing');
  document.getElementById('test-api-btn').disabled = true;
  document.getElementById('test-api-btn').textContent = '⏳ Testing...';
  
  chrome.runtime.sendMessage(
    { action: 'testApiKey', apiKey: apiKey },
    function(response) {
      document.getElementById('test-api-btn').disabled = false;
      document.getElementById('test-api-btn').textContent = '🧪 Test API Key';
      
      if (response.success && response.valid) {
        showApiStatus('✅ ' + response.message, 'success');
        showNotification('API key is valid and working!', 'success');
      } else {
        showApiStatus('❌ ' + (response.message || 'Invalid API key'), 'error');
        showNotification('API key test failed. Please check your key.', 'error');
      }
    }
  );
}

function toggleApiKeyVisibility() {
  const input = document.getElementById('api-key-input');
  const btn = document.getElementById('toggle-visibility-btn');
  
  apiKeyVisible = !apiKeyVisible;
  input.type = apiKeyVisible ? 'text' : 'password';
  btn.textContent = apiKeyVisible ? '🙈' : '👁️';
}

function showApiStatus(message, type) {
  const statusDiv = document.getElementById('api-status');
  const messageSpan = statusDiv.querySelector('.status-message');
  
  statusDiv.className = 'api-status ' + type;
  messageSpan.textContent = message;
  statusDiv.style.display = 'flex';
}

function hideApiStatus() {
  document.getElementById('api-status').style.display = 'none';
}

// Sites Management Functions

function loadSites() {
  const sitesList = document.getElementById('sites-list');
  sitesList.innerHTML = '<div class="loading">Loading sites...</div>';
  
  chrome.runtime.sendMessage({ action: 'getSites' }, (response) => {
    if (response.success) {
      currentSites = response.sites;
      displaySites();
    } else {
      currentSites = DEFAULT_SITES;
      displaySites();
    }
  });
}

function displaySites() {
  const sitesList = document.getElementById('sites-list');
  sitesList.innerHTML = '';
  
  if (currentSites.length === 0) {
    sitesList.innerHTML = '<div class="loading">No sites configured</div>';
    return;
  }
  
  currentSites.forEach((site, index) => {
    const item = document.createElement('div');
    item.className = 'site-item';
    
    const url = document.createElement('span');
    url.className = 'site-url';
    url.textContent = site;
    
    const removeBtn = document.createElement('button');
    removeBtn.className = 'remove-btn';
    removeBtn.textContent = '🗑️ Remove';
    removeBtn.onclick = () => removeSite(index);
    
    item.appendChild(url);
    item.appendChild(removeBtn);
    sitesList.appendChild(item);
  });
}

function addSite() {
  const input = document.getElementById('new-site-input');
  const newSite = input.value.trim();
  
  if (!newSite) {
    showNotification('Please enter a URL', 'error');
    return;
  }
  
  // Basic URL validation
  try {
    const url = new URL(newSite);
    if (!url.protocol.startsWith('http')) {
      throw new Error('Invalid protocol');
    }
  } catch (e) {
    showNotification('Please enter a valid URL (e.g., https://example.com/)', 'error');
    return;
  }
  
  // Add trailing slash if not present
  const formattedSite = newSite.endsWith('/') ? newSite : newSite + '/';
  
  if (currentSites.includes(formattedSite)) {
    showNotification('This site is already in the list', 'error');
    return;
  }
  
  currentSites.push(formattedSite);
  displaySites();
  input.value = '';
  showNotification('Site added! Remember to save changes.', 'info');
}

function removeSite(index) {
  if (confirm('Are you sure you want to remove this site?')) {
    currentSites.splice(index, 1);
    displaySites();
    showNotification('Site removed! Remember to save changes.', 'info');
  }
}

function saveSites() {
  if (currentSites.length === 0) {
    if (!confirm('You are about to save an empty list. The extension will not work on any sites. Continue?')) {
      return;
    }
  }
  
  chrome.runtime.sendMessage({ action: 'saveSites', sites: currentSites }, (response) => {
    if (response.success) {
      showNotification('✅ Settings saved successfully!', 'success');
      
      // Update manifest content_scripts (requires reload)
      showNotification('Please reload the extension for changes to take effect.', 'info');
    } else {
      showNotification('❌ Failed to save settings. Make sure the backend is running.', 'error');
    }
  });
}

function resetToDefaults() {
  if (confirm('Reset to default sites? This will replace your current list.')) {
    currentSites = [...DEFAULT_SITES];
    displaySites();
    showNotification('Reset to defaults! Remember to save changes.', 'info');
  }
}

function showNotification(message, type = 'info') {
  const notification = document.getElementById('notification');
  notification.textContent = message;
  notification.className = 'notification show';
  
  if (type === 'success') {
    notification.style.background = '#48bb78';
  } else if (type === 'error') {
    notification.style.background = '#f56565';
  } else {
    notification.style.background = '#333';
  }
  
  setTimeout(() => {
    notification.classList.remove('show');
  }, 4000);
}
