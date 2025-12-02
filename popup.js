document.addEventListener('DOMContentLoaded', function() {
  const connectionStatus = document.getElementById('connection-status');
  const modelName = document.getElementById('model-name');
  const languagePair = document.getElementById('language-pair');
  const translatePageBtn = document.getElementById('translate-page-btn');
  const settingsBtn = document.getElementById('settings-btn');

  // Load and display saved settings
  chrome.storage.sync.get([
    'provider',
    'ollamaModel',
    'ollamaEndpoint',
    'lmStudioModel',
    'lmStudioEndpoint',
    'sourceLanguage',
    'targetLanguage'
  ], function(result) {
    const provider = result.provider || 'ollama';
    const providerLabel = provider === 'lmstudio' ? 'LM Studio' : 'Ollama';
    const ollamaReady = Boolean(result.ollamaEndpoint && result.ollamaModel);
    const lmStudioReady = Boolean(result.lmStudioEndpoint && result.lmStudioModel);
    const providerReady = provider === 'lmstudio' ? lmStudioReady : ollamaReady;

    if (providerReady) {
      connectionStatus.textContent = `Configured (${providerLabel})`;
      connectionStatus.style.color = '#16a34a'; // Success green
      const activeModel = provider === 'lmstudio' ? result.lmStudioModel : result.ollamaModel;
      modelName.textContent = activeModel;
    } else {
      connectionStatus.textContent = `Not configured (${providerLabel})`;
      connectionStatus.style.color = '#ef4444'; // Error red
      modelName.textContent = 'Not set';
    }

    if (result.sourceLanguage && result.targetLanguage) {
      languagePair.textContent = `${result.sourceLanguage} -> ${result.targetLanguage}`;
    } else {
      languagePair.textContent = 'Not set';
    }
  });

  // Handle full page translation
  translatePageBtn.addEventListener('click', async function() {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab.id) {
      chrome.tabs.sendMessage(tab.id, { action: 'translateFullPage' });
    }
  });

  // Open settings page when button is clicked
  settingsBtn.addEventListener('click', function() {
    chrome.runtime.openOptionsPage();
  });
});
