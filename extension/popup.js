document.addEventListener('DOMContentLoaded', function() {
  // Tab switching
  const tabBtns = document.querySelectorAll('.tab-btn');
  const savedTab = document.getElementById('saved-tab');
  const settingsTab = document.getElementById('settings-tab');
  
  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      tabBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      
      const tab = btn.dataset.tab;
      if (tab === 'saved') {
        savedTab.style.display = 'block';
        settingsTab.style.display = 'none';
      } else {
        savedTab.style.display = 'none';
        settingsTab.style.display = 'block';
        checkServerStatus();
        checkApiKeyStatus();
      }
    });
  });
  
  // Load saved prompts
  loadSavedPrompts();
  
  // Refresh button
  document.getElementById('refresh-btn').addEventListener('click', () => {
    loadSavedPrompts();
  });
  
  // Open options page
  document.getElementById('open-options').addEventListener('click', (e) => {
    e.preventDefault();
    chrome.runtime.openOptionsPage();
  });
  
  // Add current site button
  document.getElementById('add-current-site-btn').addEventListener('click', () => {
    addCurrentSite();
  });
  
  // Check server status and API key on load
  checkServerStatus();
  checkApiKeyStatus();
});

function loadSavedPrompts() {
  const promptsList = document.getElementById('prompts-list');
  const emptyState = document.getElementById('empty-state');
  
  promptsList.innerHTML = '<div class="loading">Loading saved prompts...</div>';
  emptyState.style.display = 'none';
  
  chrome.runtime.sendMessage({ action: 'getSavedPrompts' }, (response) => {
    if (response.success && response.prompts.length > 0) {
      displayPrompts(response.prompts);
    } else {
      promptsList.innerHTML = '';
      emptyState.style.display = 'block';
    }
  });
}

function displayPrompts(prompts) {
  const promptsList = document.getElementById('prompts-list');
  promptsList.innerHTML = '';
  
  prompts.forEach(prompt => {
    const item = document.createElement('div');
    item.className = 'prompt-item';
    
    const text = document.createElement('p');
    text.className = 'prompt-text';
    text.textContent = prompt.text;
    
    const meta = document.createElement('div');
    meta.className = 'prompt-meta';
    meta.textContent = `Saved: ${formatDate(prompt.created_at)}`;
    
    const actions = document.createElement('div');
    actions.className = 'prompt-actions';
    
    const copyBtn = document.createElement('button');
    copyBtn.className = 'btn-small btn-copy';
    copyBtn.textContent = '📋 Copy';
    copyBtn.onclick = () => copyPrompt(prompt.text);
    
    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'btn-small btn-delete';
    deleteBtn.textContent = '🗑️ Delete';
    deleteBtn.onclick = () => deletePrompt(prompt.id);
    
    actions.appendChild(copyBtn);
    actions.appendChild(deleteBtn);
    
    item.appendChild(text);
    item.appendChild(meta);
    item.appendChild(actions);
    
    promptsList.appendChild(item);
  });
}

function copyPrompt(text) {
  navigator.clipboard.writeText(text).then(() => {
    showNotification('Copied to clipboard!');
  }).catch(err => {
    console.error('Failed to copy:', err);
    showNotification('Failed to copy');
  });
}

function deletePrompt(id) {
  if (confirm('Are you sure you want to delete this prompt?')) {
    chrome.runtime.sendMessage({ action: 'deletePrompt', id }, (response) => {
      if (response.success) {
        showNotification('Prompt deleted!');
        loadSavedPrompts();
      } else {
        showNotification('Failed to delete');
      }
    });
  }
}

function formatDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
}

function checkServerStatus() {
  const statusIndicator = document.getElementById('status-indicator');
  const statusText = document.getElementById('status-text');
  
  statusText.textContent = 'Checking...';
  statusIndicator.classList.remove('online', 'offline');
  
  fetch('http://127.0.0.1:5000/health')
    .then(response => {
      if (response.ok) {
        statusIndicator.classList.add('online');
        statusText.textContent = 'Server is running';
      } else {
        statusIndicator.classList.add('offline');
        statusText.textContent = 'Server error';
      }
    })
    .catch(() => {
      statusIndicator.classList.add('offline');
      statusText.textContent = 'Server offline - Please start the backend';
    });
}

function checkApiKeyStatus() {
  chrome.storage.sync.get(['geminiApiKey'], function(result) {
    const statusText = document.getElementById('status-text');
    
    if (!result.geminiApiKey) {
      statusText.textContent += ' | ⚠️ No API key set';
    } else {
      statusText.textContent += ' | ✅ API key configured';
    }
  });
}

function showNotification(message) {
  // Simple alert for popup - could be enhanced
  const notification = document.createElement('div');
  notification.style.cssText = `
    position: fixed;
    top: 10px;
    right: 10px;
    background: #333;
    color: white;
    padding: 10px 15px;
    border-radius: 6px;
    font-size: 12px;
    z-index: 10000;
  `;
  notification.textContent = message;
  document.body.appendChild(notification);
  
  setTimeout(() => {
    notification.remove();
  }, 2000);
}

async function addCurrentSite() {
  const button = document.getElementById('add-current-site-btn');
  const statusDiv = document.getElementById('add-site-status');
  
  // Disable button
  button.disabled = true;
  button.textContent = '⏳ Adding...';
  statusDiv.style.display = 'none';
  
  try {
    // Get current tab URL
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    
    if (!tab || !tab.url) {
      showStatusMessage('error', 'Could not get current tab URL');
      return;
    }
    
    // Extract base URL (protocol + hostname + trailing slash)
    const url = new URL(tab.url);
    const baseUrl = `${url.protocol}//${url.hostname}/`;
    
    // Check if it's a valid http/https URL
    if (!url.protocol.startsWith('http')) {
      showStatusMessage('error', 'Cannot add this type of URL (must be http/https)');
      return;
    }
    
    // Get current sites list
    chrome.runtime.sendMessage({ action: 'getSites' }, (response) => {
      if (response.success) {
        const sites = response.sites;
        
        // Check if site already exists
        if (sites.includes(baseUrl)) {
          showStatusMessage('info', `✅ ${baseUrl} is already in your sites list!`);
          button.disabled = false;
          button.textContent = '➕ Add This Site';
          return;
        }
        
        // Add the new site
        sites.push(baseUrl);
        
        // Save updated sites list
        chrome.runtime.sendMessage({ action: 'saveSites', sites }, (saveResponse) => {
          if (saveResponse.success) {
            showStatusMessage('success', `✅ Added ${baseUrl} successfully!`);
            showNotification('Site added! Reload the page to activate.');
          } else {
            showStatusMessage('error', 'Failed to save site. Check if backend is running.');
          }
          
          button.disabled = false;
          button.textContent = '➕ Add This Site';
        });
      } else {
        showStatusMessage('error', 'Failed to load sites. Check if backend is running.');
        button.disabled = false;
        button.textContent = '➕ Add This Site';
      }
    });
  } catch (error) {
    showStatusMessage('error', `Error: ${error.message}`);
    button.disabled = false;
    button.textContent = '➕ Add This Site';
  }
}

function showStatusMessage(type, message) {
  const statusDiv = document.getElementById('add-site-status');
  statusDiv.className = `status-message ${type}`;
  statusDiv.textContent = message;
  statusDiv.style.display = 'block';
  
  // Auto-hide after 5 seconds
  setTimeout(() => {
    statusDiv.style.display = 'none';
  }, 5000);
}
