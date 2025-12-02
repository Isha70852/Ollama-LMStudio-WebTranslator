document.addEventListener('DOMContentLoaded', function() {
  const settingsForm = document.getElementById('settings-form');
  const providerSelect = document.getElementById('provider');
  const ollamaEndpoint = document.getElementById('ollama-endpoint');
  const ollamaModel = document.getElementById('ollama-model');
  const lmstudioEndpoint = document.getElementById('lmstudio-endpoint');
  const lmstudioModel = document.getElementById('lmstudio-model');
  const sourceLanguage = document.getElementById('source-language');
  const targetLanguage = document.getElementById('target-language');
  const translationPrompt = document.getElementById('translation-prompt');
  const autoTranslate = document.getElementById('auto-translate');
  const saveBtn = document.getElementById('save-btn');
  const testConnectionBtn = document.getElementById('test-connection-btn');
  const statusMessage = document.getElementById('status-message');
  const providerSections = document.querySelectorAll('.provider-section');
  updateProviderSections();

  // Load saved settings
  chrome.storage.sync.get([
    'provider',
    'ollamaEndpoint', 
    'ollamaModel', 
    'lmStudioEndpoint',
    'lmStudioModel',
    'sourceLanguage', 
    'targetLanguage',
    'translationPrompt',
    'autoTranslate'
  ], function(result) {
    if (result.provider) {
      providerSelect.value = result.provider;
    }
    if (result.ollamaEndpoint) ollamaEndpoint.value = result.ollamaEndpoint;
    if (result.ollamaModel) ollamaModel.value = result.ollamaModel;
    if (result.lmStudioEndpoint) lmstudioEndpoint.value = result.lmStudioEndpoint;
    if (result.lmStudioModel) lmstudioModel.value = result.lmStudioModel;
    if (result.sourceLanguage) sourceLanguage.value = result.sourceLanguage;
    if (result.targetLanguage) targetLanguage.value = result.targetLanguage;
    if (result.translationPrompt) {
      translationPrompt.value = result.translationPrompt;
    } else {
      translationPrompt.value = 'You are a translator. Translate the following {source} text to {target}. Only return the translation, no explanations:\n\n"{text}"';
    }
    if (typeof result.autoTranslate === 'boolean') {
      autoTranslate.checked = result.autoTranslate;
    }
    updateProviderSections();
  });

  providerSelect.addEventListener('change', updateProviderSections);

  function updateProviderSections() {
    const currentProvider = providerSelect.value || 'ollama';
    providerSections.forEach(section => {
      section.classList.toggle('active', section.id === `${currentProvider}-settings`);
    });
  }

  // Save settings
  settingsForm.addEventListener('submit', function(e) {
    e.preventDefault();
    
    const currentProvider = providerSelect.value || 'ollama';

    // Validate form
    const baseFieldsMissing = !sourceLanguage.value || !targetLanguage.value || !translationPrompt.value;
    const ollamaFieldsMissing = !ollamaEndpoint.value || !ollamaModel.value;
    const lmstudioFieldsMissing = !lmstudioEndpoint.value || !lmstudioModel.value;

    if (baseFieldsMissing) {
      showStatus('Please fill in language and prompt fields', 'error');
      return;
    }

    if (currentProvider === 'ollama' && ollamaFieldsMissing) {
      showStatus('Please provide the Ollama endpoint and model name', 'error');
      return;
    }

    if (currentProvider === 'lmstudio' && lmstudioFieldsMissing) {
      showStatus('Please provide the LM Studio server URL and model name', 'error');
      return;
    }
    
    // Save to Chrome storage
    chrome.storage.sync.set({
      provider: currentProvider,
      ollamaEndpoint: ollamaEndpoint.value,
      ollamaModel: ollamaModel.value,
      lmStudioEndpoint: lmstudioEndpoint.value,
      lmStudioModel: lmstudioModel.value,
      sourceLanguage: sourceLanguage.value,
      targetLanguage: targetLanguage.value,
      translationPrompt: translationPrompt.value,
      autoTranslate: autoTranslate.checked
    }, function() {
      showStatus('Settings saved successfully!', 'success');
    });
  });

  // Test connection to the selected provider
  testConnectionBtn.addEventListener('click', function() {
    showStatus('Testing connection...', 'pending');
    const currentProvider = providerSelect.value || 'ollama';

    if (currentProvider === 'lmstudio') {
      testLmStudioConnection();
    } else {
      testOllamaConnection();
    }
  });

  function testOllamaConnection() {
    if (!ollamaEndpoint.value || !ollamaModel.value) {
      showStatus('Please enter the Ollama endpoint and model name', 'error');
      return;
    }

    const sanitizedEndpoint = ollamaEndpoint.value.replace(/\/+$/, '');
    const endpoint = sanitizedEndpoint.endsWith('/api') 
      ? sanitizedEndpoint 
      : `${sanitizedEndpoint}/api`;
    
    const apiUrl = `${endpoint}/generate`;
    
    fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: ollamaModel.value,
        prompt: 'Hello, this is a test.',
        stream: false
      })
    })
    .then(response => {
      if (!response.ok) {
        throw new Error(`Status: ${response.status}`);
      }
      return response.json();
    })
    .then(() => {
      showStatus('Connection successful! Ollama API is working.', 'success');
    })
    .catch(error => {
      showStatus(`Connection failed: ${error.message}. Make sure Ollama is running and the model is available.`, 'error');
    });
  }

  function testLmStudioConnection() {
    if (!lmstudioEndpoint.value || !lmstudioModel.value) {
      showStatus('Please enter the LM Studio server URL and model name', 'error');
      return;
    }

    const endpoint = lmstudioEndpoint.value.replace(/\/+$/, '');
    const apiUrl = endpoint.endsWith('/v1/completions')
      ? endpoint
      : endpoint.endsWith('/v1')
        ? `${endpoint}/completions`
        : `${endpoint}/v1/completions`;

    fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: lmstudioModel.value,
        prompt: 'Hello, this is a translation test.',
        max_tokens: 50,
        temperature: 0.2,
        stream: false
      })
    })
    .then(response => {
      if (!response.ok) {
        throw new Error(`Status: ${response.status}`);
      }
      return response.json();
    })
    .then(() => {
      showStatus('Connection successful! LM Studio API is working.', 'success');
    })
    .catch(error => {
      showStatus(`Connection failed: ${error.message}. Make sure LM Studio Dev Server is running.`, 'error');
    });
  }

  // Display status message
  function showStatus(message, type) {
    statusMessage.textContent = message;
    statusMessage.className = 'status-message';
    
    if (type === 'success') {
      statusMessage.classList.add('success');
    } else if (type === 'error') {
      statusMessage.classList.add('error');
    } else {
      statusMessage.style.opacity = 1;
      statusMessage.style.height = 'auto';
    }
    
    // Auto-hide success messages after 3 seconds
    if (type === 'success') {
      setTimeout(() => {
        statusMessage.classList.remove('success');
      }, 3000);
    }
  }
});
