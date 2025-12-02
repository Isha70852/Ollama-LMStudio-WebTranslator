/**
 * Ollama Translator Background Script
 * This script handles API calls to the Ollama service
 */

// Listen for messages from content scripts
chrome.runtime.onMessage.addListener(function(request, sender, sendResponse) {
  if (request.action === 'translate') {
    translateText(request, sendResponse);
    return true; // Indicates that the response will be sent asynchronously
  }
});

/**
 * Translate text using Ollama API
 * @param {Object} request - Contains text, source language, target language, and API details
 * @param {Function} sendResponse - Callback to send result back to content script
 */
async function translateText(request, sendResponse) {
  try {
    const { 
      text, 
      source, 
      target, 
      model, 
      endpoint, 
      prompt: customPrompt,
      provider = 'ollama'
    } = request;
    
    // Validate required parameters
    if (!text || !source || !target || !model || !endpoint) {
      throw new Error('Missing required parameters');
    }

    // Create prompt for translation
    const prompt = customPrompt 
      ? createCustomPrompt(customPrompt, text, source, target)
      : createTranslationPrompt(text, source, target);

    let rawTranslation;
    if (provider === 'lmstudio') {
      rawTranslation = await translateWithLmStudio(endpoint, model, prompt);
    } else {
      rawTranslation = await translateWithOllama(endpoint, model, prompt);
    }
    
    // Extract and clean up translation from model response
    const translation = cleanupTranslation(rawTranslation);
    
    console.log('Cleaned translation:', translation);
    
    sendResponse({ 
      success: true, 
      translation: translation 
    });
  } catch (error) {
    console.error('Translation error:', error);
    
    sendResponse({ 
      success: false, 
      error: error.message || 'Translation failed' 
    });
  }
}

async function translateWithOllama(endpoint, model, prompt) {
  const apiUrl = normalizeOllamaEndpoint(endpoint);
  console.log('Sending Ollama request to:', apiUrl);

  const response = await fetch(apiUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: model,
      prompt: prompt,
      stream: false
    })
  });

  console.log('Ollama response status:', response.status);

  if (!response.ok) {
    const errorText = await response.text();
    console.error('Ollama API Error:', errorText);
    throw new Error(`HTTP error! Status: ${response.status}. ${errorText}`);
  }

  const data = await response.json();
  console.log('Ollama API response:', data);

  if (!data.response) {
    throw new Error('Invalid response from Ollama API');
  }

  return data.response;
}

function normalizeOllamaEndpoint(endpoint) {
  if (!endpoint) return '';
  let normalized = endpoint.trim();
  if (normalized.endsWith('/api/generate') || normalized.endsWith('/api/generate/')) {
    return normalized.replace(/\/+$/, '');
  }
  normalized = normalized.replace(/\/+$/, '');
  if (normalized.endsWith('/generate')) {
    return normalized;
  }
  if (normalized.endsWith('/api')) {
    return `${normalized}/generate`;
  }
  return `${normalized}/api/generate`;
}

async function translateWithLmStudio(endpoint, model, prompt) {
  const apiUrl = normalizeLmStudioEndpoint(endpoint);
  console.log('Sending LM Studio request to:', apiUrl);

  const response = await fetch(apiUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: model,
      prompt: prompt,
      max_tokens: 512,
      temperature: 0.2,
      stream: false
    })
  });

  console.log('LM Studio response status:', response.status);

  if (!response.ok) {
    const errorText = await response.text();
    console.error('LM Studio API Error:', errorText);
    throw new Error(`HTTP error! Status: ${response.status}. ${errorText}`);
  }

  const data = await response.json();
  console.log('LM Studio API response:', data);

  const choice = data?.choices?.[0];
  const text = choice?.text ?? choice?.message?.content;

  if (!text) {
    throw new Error('Invalid response from LM Studio API');
  }

  return text;
}

function normalizeLmStudioEndpoint(endpoint) {
  if (!endpoint) return '';
  let normalized = endpoint.trim().replace(/\/+$/, '');
  const lower = normalized.toLowerCase();

  if (lower.endsWith('/v1/completions') || lower.endsWith('/v1/chat/completions')) {
    return normalized;
  }

  if (lower.endsWith('/completions')) {
    return normalized;
  }

  if (lower.endsWith('/v1')) {
    return `${normalized}/completions`;
  }

  return `${normalized}/v1/completions`;
}

/**
 * Create a clear prompt for the translation model
 */
function createTranslationPrompt(text, sourceLanguage, targetLanguage) {
  return `You are a translator. Translate the following ${sourceLanguage} text to ${targetLanguage}. Only return the translation, no explanations:
  
"${text}"`;
}

/**
 * Create a prompt using the custom template
 */
function createCustomPrompt(template, text, sourceLanguage, targetLanguage) {
  return template
    .replace(/{text}/g, text)
    .replace(/{source}/g, sourceLanguage)
    .replace(/{target}/g, targetLanguage);
}

/**
 * Clean up the translation result from the model
 * Removes any prefixes, explanations, or formatting issues
 */
function cleanupTranslation(text) {
  // Remove any "Translation:" prefix
  let cleaned = text.replace(/^(Translation:|Translated text:|Result:)/i, '').trim();
  
  // Remove quotes if the model added them
  cleaned = cleaned.replace(/^["'](.+)["']$/s, '$1');
  
  // Remove additional explanations that might follow the translation
  const explanationMarkers = [
    'Note:', 
    'Explanation:', 
    'Additional information:',
    'I have translated',
    'This translates to'
  ];
  
  for (const marker of explanationMarkers) {
    const index = cleaned.indexOf(marker);
    if (index > 0) {
      cleaned = cleaned.substring(0, index).trim();
    }
  }
  
  return cleaned;
}
