// Content script that runs on approved chatbot websites

let enhanceButton = null;
let enhancePlusButton = null; // New: Enhance+ button for context-aware enhancement
let resultsOverlay = null;
let currentTextArea = null;
let savedSelection = null; // Store the actual selection object
let isDragging = false;
let isResizing = false; // Track if user is resizing
let dragStartX = 0;
let dragStartY = 0;
let overlayStartX = 0;
let overlayStartY = 0;

// Initialize the extension when the page loads
function init() {
  console.log('Prompt Enhancer: Initializing...');
  
  // Find the main text input area
  findTextArea();
  
  // Set up a mutation observer to detect when the text area appears
  const observer = new MutationObserver(() => {
    if (!currentTextArea || !isVisible(currentTextArea)) {
      findTextArea();
    }
  });
  
  observer.observe(document.body, {
    childList: true,
    subtree: true
  });
  
  // Re-check for text area periodically (helps with SPAs that dynamically load content)
  setInterval(() => {
    if (!currentTextArea || !isVisible(currentTextArea)) {
      findTextArea();
    }
  }, 2000);
}

// Find the text input area on different platforms
function findTextArea() {
  const selectors = [
    'textarea[placeholder*="Message"]',
    'textarea[placeholder*="message"]',
    'textarea[placeholder*="Ask"]',
    'textarea[placeholder*="Type"]',
    'div[contenteditable="true"]',
    'textarea',
    'input[type="text"]'
  ];
  
  for (const selector of selectors) {
    const element = document.querySelector(selector);
    if (element && isVisible(element)) {
      currentTextArea = element;
      setupEnhanceButton();
      attachEventListeners();
      console.log('Prompt Enhancer: Text area found!');
      return;
    }
  }
}

// Check if element is visible
function isVisible(element) {
  return element.offsetWidth > 0 && element.offsetHeight > 0;
}

// Create and position the enhance button(s)
function setupEnhanceButton() {
  if (enhanceButton) return;
  
  // Create regular Enhance button
  enhanceButton = document.createElement('button');
  enhanceButton.id = 'prompt-enhancer-button';
  enhanceButton.innerHTML = '✨ Enhance';
  enhanceButton.className = 'prompt-enhancer-btn';
  enhanceButton.addEventListener('click', (e) => handleEnhanceClick(e, false));
  document.body.appendChild(enhanceButton);
  
  // Create Enhance+ button (initially hidden)
  enhancePlusButton = document.createElement('button');
  enhancePlusButton.id = 'prompt-enhancer-plus-button';
  enhancePlusButton.innerHTML = '✨+ Enhance+';
  enhancePlusButton.className = 'prompt-enhancer-btn enhance-plus-btn';
  enhancePlusButton.style.display = 'none'; // Hidden until text is selected
  enhancePlusButton.addEventListener('click', (e) => handleEnhanceClick(e, true));
  document.body.appendChild(enhancePlusButton);
  
  positionEnhanceButtons();
}

// Position the enhance button(s) near the text area
function positionEnhanceButtons() {
  if (!currentTextArea || !enhanceButton) return;
  
  const rect = currentTextArea.getBoundingClientRect();
  const scrollY = window.scrollY || window.pageYOffset;
  const scrollX = window.scrollX || window.pageXOffset;
  
  // Check if text is selected
  const hasSelection = savedSelection && savedSelection.text && savedSelection.text.trim();
  
  if (hasSelection) {
    // Show both buttons when text is selected
    enhancePlusButton.style.display = 'block';
    
    // Position Enhance+ button to the RIGHT of text area (top button)
    enhancePlusButton.style.position = 'absolute';
    enhancePlusButton.style.top = `${rect.top + scrollY}px`;
    enhancePlusButton.style.left = `${rect.right + scrollX + 10}px`;
    enhancePlusButton.style.zIndex = '10000';
    
    // Position Enhance button below Enhance+
    enhanceButton.style.position = 'absolute';
    enhanceButton.style.top = `${rect.top + scrollY + 45}px`; // 45px = button height + margin
    enhanceButton.style.left = `${rect.right + scrollX + 10}px`;
    enhanceButton.style.zIndex = '10000';
  } else {
    // Hide Enhance+ and show only Enhance button when no selection
    enhancePlusButton.style.display = 'none';
    
    // Position single Enhance button to the RIGHT of text area
    enhanceButton.style.position = 'absolute';
    enhanceButton.style.top = `${rect.top + scrollY}px`;
    enhanceButton.style.left = `${rect.right + scrollX + 10}px`;
    enhanceButton.style.zIndex = '10000';
  }
}

// Legacy function name for compatibility
function positionEnhanceButton() {
  positionEnhanceButtons();
}

// Attach event listeners to text area
function attachEventListeners() {
  if (!currentTextArea) return;
  
  // Show button when user types
  currentTextArea.addEventListener('input', () => {
    if (currentTextArea.value || currentTextArea.textContent) {
      enhanceButton.style.display = 'block';
      positionEnhanceButtons();
    }
  });
  
  // Handle text selection
  currentTextArea.addEventListener('mouseup', handleTextSelection);
  currentTextArea.addEventListener('keyup', handleTextSelection);
  
  // Reposition button on scroll/resize
  window.addEventListener('scroll', positionEnhanceButtons);
  window.addEventListener('resize', positionEnhanceButtons);
}

// Handle text selection
function handleTextSelection() {
  // For textarea/input elements
  if (currentTextArea.tagName === 'TEXTAREA' || currentTextArea.tagName === 'INPUT') {
    const start = currentTextArea.selectionStart;
    const end = currentTextArea.selectionEnd;
    
    if (start !== end) {
      // User has selected text
      savedSelection = {
        text: currentTextArea.value.substring(start, end),
        start: start,
        end: end,
        fullText: currentTextArea.value
      };
    } else {
      savedSelection = null;
    }
  } 
  // For contenteditable divs
  else {
    const selection = window.getSelection();
    const selectedText = selection.toString();
    
    if (selectedText) {
      savedSelection = {
        text: selectedText,
        range: selection.getRangeAt(0).cloneRange(),
        fullText: currentTextArea.textContent
      };
    } else {
      savedSelection = null;
    }
  }
  
  // Update button positions based on selection
  positionEnhanceButtons();
  
  console.log('Selection saved:', savedSelection ? savedSelection.text : 'none');
}

// Handle enhance button click
function handleEnhanceClick(e, isContextAware = false) {
  e.preventDefault();
  e.stopPropagation();
  
  // Update selection right before enhancing
  handleTextSelection();
  
  let textToEnhance;
  let fullContext = null;
  
  // Determine what to send based on button type and selection
  if (isContextAware && savedSelection && savedSelection.text.trim()) {
    // Enhance+ with selection: send selected text + full context
    textToEnhance = savedSelection.text;
    fullContext = savedSelection.fullText;
    console.log('Context-aware enhancement - Selected:', textToEnhance, 'Context:', fullContext);
  } else if (savedSelection && savedSelection.text.trim()) {
    // Regular Enhance with selection: send only selected text
    textToEnhance = savedSelection.text;
    console.log('Enhancing selected text:', textToEnhance);
  } else {
    // No selection: send full text (same for both buttons)
    textToEnhance = currentTextArea.value || currentTextArea.textContent;
    console.log('Enhancing full text:', textToEnhance);
  }
  
  if (!textToEnhance || !textToEnhance.trim()) {
    showError('Please enter some text first!');
    return;
  }
  
  // Show loading state on clicked button
  const clickedButton = isContextAware ? enhancePlusButton : enhanceButton;
  const originalHTML = clickedButton.innerHTML;
  clickedButton.innerHTML = '⏳ Enhancing...';
  clickedButton.disabled = true;
  if (isContextAware) {
    enhanceButton.disabled = true; // Disable both buttons
  } else if (enhancePlusButton) {
    enhancePlusButton.disabled = true;
  }
  
  // Send to background script
  chrome.runtime.sendMessage(
    { 
      action: 'enhancePrompt', 
      text: textToEnhance.trim(),
      fullContext: fullContext ? fullContext.trim() : null
    },
    (response) => {
      // Reset buttons
      clickedButton.innerHTML = originalHTML;
      clickedButton.disabled = false;
      enhanceButton.disabled = false;
      if (enhancePlusButton) {
        enhancePlusButton.disabled = false;
      }
      
      handleEnhanceResponse(response);
    }
  );
}

// Handle response from background script
function handleEnhanceResponse(response) {
  if (response.success) {
    showResults(response.suggestions);
  } else {
    const errorMsg = response.error || 'Failed to enhance prompt';
    
    if (errorMsg.includes('No API key')) {
      showError('Please configure your Gemini API key in the extension options.');
    } else if (errorMsg.includes('Server')) {
      showError('Backend server is not running. Please start it first.');
    } else {
      showError(errorMsg);
    }
  }
}

// Show results overlay
function showResults(suggestions) {
  // Remove existing overlay if present
  if (resultsOverlay) {
    resultsOverlay.remove();
  }
  
  resultsOverlay = document.createElement('div');
  resultsOverlay.id = 'prompt-enhancer-overlay';
  resultsOverlay.className = 'prompt-enhancer-overlay';
  
  const header = document.createElement('div');
  header.className = 'overlay-header';
  header.innerHTML = `
    <h3>✨ Enhanced Suggestions</h3>
    <button class="close-btn" id="close-overlay">×</button>
  `;
  
  const suggestionsList = document.createElement('div');
  suggestionsList.className = 'suggestions-list';
  
  suggestions.forEach((suggestion, index) => {
    const item = document.createElement('div');
    item.className = 'suggestion-item';
    
    const text = document.createElement('p');
    text.className = 'suggestion-text';
    text.textContent = suggestion;
    
    const actions = document.createElement('div');
    actions.className = 'suggestion-actions';
    
    const replaceBtn = document.createElement('button');
    replaceBtn.className = 'action-btn replace-btn';
    replaceBtn.innerHTML = '🔄 Replace';
    replaceBtn.onclick = () => replaceSuggestion(suggestion);
    
    const copyBtn = document.createElement('button');
    copyBtn.className = 'action-btn copy-btn';
    copyBtn.innerHTML = '📋 Copy';
    copyBtn.onclick = () => copySuggestion(suggestion);
    
    const saveBtn = document.createElement('button');
    saveBtn.className = 'action-btn save-btn';
    saveBtn.innerHTML = '⭐ Save';
    saveBtn.onclick = () => saveSuggestion(suggestion);
    
    actions.appendChild(replaceBtn);
    actions.appendChild(copyBtn);
    actions.appendChild(saveBtn);
    
    item.appendChild(text);
    item.appendChild(actions);
    suggestionsList.appendChild(item);
  });
  
  resultsOverlay.appendChild(header);
  resultsOverlay.appendChild(suggestionsList);
  document.body.appendChild(resultsOverlay);
  
  // Make draggable
  makeDraggable(resultsOverlay, header);
  
  // Better resize detection - track mousedown on overlay edges
  resultsOverlay.addEventListener('mousedown', (e) => {
    const rect = resultsOverlay.getBoundingClientRect();
    const threshold = 20; // Larger threshold for easier detection
    
    const nearRight = Math.abs(e.clientX - rect.right) < threshold;
    const nearBottom = Math.abs(e.clientY - rect.bottom) < threshold;
    const nearLeft = Math.abs(e.clientX - rect.left) < threshold;
    const nearTop = Math.abs(e.clientY - rect.top) < threshold;
    
    // If near any edge, user is resizing
    if (nearRight || nearBottom || nearLeft || nearTop) {
      isResizing = true;
      e.stopPropagation(); // Prevent click from bubbling
    }
  });
  
  // Reset resize flag on mouseup
  document.addEventListener('mouseup', () => {
    setTimeout(() => {
      isResizing = false;
    }, 100);
  });
  
  // Track resize state using ResizeObserver to prevent accidental closing
  let resizeTimeout;
  const resizeObserver = new ResizeObserver(() => {
    isResizing = true;
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
      isResizing = false;
    }, 300); // Keep isResizing true for 300ms after resize stops
  });
  resizeObserver.observe(resultsOverlay);
  
  // Position overlay beside the text area
  positionOverlay();
  
  // Add close button handler
  document.getElementById('close-overlay').addEventListener('click', closeOverlay);
  
  // DISABLED: Outside click closing (was interfering with resize)
  // Users must use the X button to close
  // setTimeout(() => {
  //   document.addEventListener('click', handleOutsideClick);
  // }, 300);
}

// Make overlay draggable and resizable
function makeDraggable(overlay, handle) {
  let isDragging = false;
  let currentX;
  let currentY;
  let initialX;
  let initialY;
  
  handle.style.cursor = 'move';
  
  handle.addEventListener('mousedown', dragStart);
  document.addEventListener('mousemove', drag);
  document.addEventListener('mouseup', dragEnd);
  
  function dragStart(e) {
    if (e.target.classList.contains('close-btn')) return;
    
    initialX = e.clientX - overlay.offsetLeft;
    initialY = e.clientY - overlay.offsetTop;
    
    if (e.target === handle || handle.contains(e.target)) {
      isDragging = true;
    }
  }
  
  function drag(e) {
    if (isDragging) {
      e.preventDefault();
      
      currentX = e.clientX - initialX;
      currentY = e.clientY - initialY;
      
      // Keep within viewport bounds
      const maxX = window.innerWidth - overlay.offsetWidth;
      const maxY = window.innerHeight - overlay.offsetHeight;
      
      currentX = Math.max(0, Math.min(currentX, maxX));
      currentY = Math.max(0, Math.min(currentY, maxY));
      
      overlay.style.left = currentX + 'px';
      overlay.style.top = (currentY + window.scrollY) + 'px';
    }
  }
  
  function dragEnd() {
    isDragging = false;
  }
}

// Position overlay beside text area
function positionOverlay() {
  if (!currentTextArea || !resultsOverlay) return;
  
  const rect = currentTextArea.getBoundingClientRect();
  const scrollY = window.scrollY || window.pageYOffset;
  
  resultsOverlay.style.position = 'fixed'; // Use fixed positioning
  resultsOverlay.style.top = `${rect.top}px`;
  
  // Position to the right of text area if there's space
  const overlayDefaultWidth = 600; // Just for positioning logic
  const spaceOnRight = window.innerWidth - rect.right;
  
  if (spaceOnRight > overlayDefaultWidth + 20) {
    // Enough space on right
    resultsOverlay.style.left = `${rect.right + 10}px`;
  } else if (rect.left > overlayDefaultWidth + 20) {
    // Position on left
    resultsOverlay.style.left = `${rect.left - overlayDefaultWidth - 10}px`;
  } else {
    // Center on screen
    resultsOverlay.style.left = '50%';
    resultsOverlay.style.transform = 'translateX(-50%)';
    // REMOVED: maxWidth constraint - let user resize freely!
  }
  
  // REMOVED: maxHeight constraint - let user resize freely!
  // User can resize the overlay as big as they want now
}

// Replace text with suggestion
function replaceSuggestion(suggestion) {
  if (!currentTextArea) return;
  
  // For textarea/input elements
  if (currentTextArea.tagName === 'TEXTAREA' || currentTextArea.tagName === 'INPUT') {
    if (savedSelection && savedSelection.start !== undefined) {
      // Replace only selected portion
      const before = currentTextArea.value.substring(0, savedSelection.start);
      const after = currentTextArea.value.substring(savedSelection.end);
      currentTextArea.value = before + suggestion + after;
      
      // Set cursor position after replaced text
      const newCursorPos = savedSelection.start + suggestion.length;
      currentTextArea.setSelectionRange(newCursorPos, newCursorPos);
      
      console.log('Replaced selection:', savedSelection.text, '→', suggestion);
    } else {
      // Replace entire text
      currentTextArea.value = suggestion;
      console.log('Replaced entire text');
    }
  } 
  // For contenteditable divs
  else {
    if (savedSelection && savedSelection.range) {
      // Replace only selected portion
      const range = savedSelection.range;
      range.deleteContents();
      range.insertNode(document.createTextNode(suggestion));
      console.log('Replaced selection in contenteditable:', savedSelection.text, '→', suggestion);
    } else {
      // Replace entire text
      currentTextArea.textContent = suggestion;
      console.log('Replaced entire contenteditable text');
    }
  }
  
  // Trigger input event to notify the website
  currentTextArea.dispatchEvent(new Event('input', { bubbles: true }));
  currentTextArea.dispatchEvent(new Event('change', { bubbles: true }));
  currentTextArea.focus();
  
  // Clear saved selection
  savedSelection = null;
  
  closeOverlay();
  showNotification('✅ Text replaced!');
}

// Copy suggestion to clipboard
function copySuggestion(suggestion) {
  navigator.clipboard.writeText(suggestion).then(() => {
    showNotification('📋 Copied to clipboard!');
  }).catch(err => {
    console.error('Failed to copy:', err);
    showNotification('❌ Failed to copy');
  });
}

// Save suggestion to favorites
function saveSuggestion(suggestion) {
  chrome.runtime.sendMessage(
    { action: 'savePrompt', text: suggestion },
    (response) => {
      if (response.success) {
        showNotification('⭐ Saved to favorites!');
      } else {
        showNotification('❌ Failed to save');
      }
    }
  );
}

// Close overlay
function closeOverlay() {
  if (resultsOverlay) {
    resultsOverlay.remove();
    resultsOverlay = null;
    document.removeEventListener('click', handleOutsideClick);
  }
}

// Handle clicks outside overlay
function handleOutsideClick(e) {
  // Don't close if user is resizing
  if (isResizing) {
    return;
  }
  
  if (resultsOverlay && !resultsOverlay.contains(e.target) && 
      e.target !== enhanceButton && e.target !== enhancePlusButton) {
    closeOverlay();
  }
}

// Show error message
function showError(message) {
  showNotification(`❌ ${message}`);
}

// Show notification
function showNotification(message) {
  const notification = document.createElement('div');
  notification.className = 'prompt-enhancer-notification';
  notification.textContent = message;
  document.body.appendChild(notification);
  
  setTimeout(() => {
    notification.classList.add('show');
  }, 10);
  
  setTimeout(() => {
    notification.classList.remove('show');
    setTimeout(() => notification.remove(), 300);
  }, 3000);
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
