/*
========================================================================
   AuraStudy AI — Application Logic & API Orchestrator
========================================================================
*/

document.addEventListener('DOMContentLoaded', () => {
  // ---------------------------------------------------------
  // 1. Application State
  // ---------------------------------------------------------
  let state = {
    apiKey: localStorage.getItem('aurastudy-api-key') || '',
    theme: localStorage.getItem('aurastudy-theme') || 'dark',
    fileContent: '',
    generatedData: null,
    activeTab: 'tab-flashcards',
    studyMode: false,
    carouselIndex: 0
  };

  // ---------------------------------------------------------
  // 2. DOM Elements
  // ---------------------------------------------------------
  // Global / Header
  const themeToggle = document.getElementById('theme-toggle');
  const settingsBtn = document.getElementById('settings-btn');
  const apiStatusBadge = document.getElementById('api-status-badge');
  const apiStatusBadgeText = apiStatusBadge.querySelector('.text');
  
  // Left Panel (Input / Controls)
  const textarea = document.getElementById('lesson-content');
  const charCounter = document.getElementById('char-counter');
  const clearInputBtn = document.getElementById('clear-input-btn');
  const dropZone = document.getElementById('drop-zone');
  const fileInput = document.getElementById('file-input');
  const uploadedFileBadge = document.getElementById('uploaded-file-badge');
  const fileNameDisplay = document.getElementById('file-name');
  const fileSizeDisplay = document.getElementById('file-size');
  const removeFileBtn = document.getElementById('remove-file-btn');
  const generateBtn = document.getElementById('generate-btn');

  // Right Panel (States & Outputs)
  const emptyState = document.getElementById('empty-state');
  const loadingState = document.getElementById('loading-state');
  const loadingTitle = document.getElementById('loading-status-title');
  const loadingSubtitle = document.getElementById('loading-status-subtitle');
  const resultsTabs = document.getElementById('results-tabs');
  const setupKeyNowBtn = document.getElementById('setup-key-now-btn');
  
  // Results Container Tabs
  const tabFlashcards = document.getElementById('tab-flashcards');
  const tabConcepts = document.getElementById('tab-concepts');
  const tabRevision = document.getElementById('tab-revision');
  
  // Flashcards Specific
  const flashcardsGrid = document.getElementById('flashcards-grid');
  const flashcardsCarousel = document.getElementById('flashcards-carousel');
  const carouselCardSlot = document.getElementById('carousel-card-slot');
  const layoutGridBtn = document.getElementById('layout-grid-btn');
  const layoutCarouselBtn = document.getElementById('layout-carousel-btn');
  const carouselPrev = document.getElementById('carousel-prev');
  const carouselNext = document.getElementById('carousel-next');
  const carouselIndexDisplay = document.getElementById('carousel-index');
  const carouselProgressBar = document.getElementById('carousel-progress-bar-fill');
  
  // Concepts & Revision Specific
  const conceptsContainer = document.getElementById('concepts-container');
  const revisionContainer = document.getElementById('revision-container');
  
  // Badge Count Counters
  const flashcardCountBadge = document.getElementById('flashcard-count');
  const conceptsCountBadge = document.getElementById('concepts-count');
  const revisionCountBadge = document.getElementById('revision-count');

  // Actions Bar
  const copyBtn = document.getElementById('copy-btn');
  const downloadBtn = document.getElementById('download-btn');

  // Settings Modal Elements
  const settingsModal = document.getElementById('settings-modal');
  const closeModalBtn = document.getElementById('close-modal-btn');
  const cancelSettingsBtn = document.getElementById('cancel-settings-btn');
  const saveKeyBtn = document.getElementById('save-key-btn');
  const deleteKeyBtn = document.getElementById('delete-key-btn');
  const apiKeyInput = document.getElementById('api-key-input');
  const toggleKeyVisibility = document.getElementById('toggle-key-visibility');
  const eyeShow = toggleKeyVisibility.querySelector('.eye-show');
  const eyeHide = toggleKeyVisibility.querySelector('.eye-hide');

  // Toast System Container
  const toastContainer = document.getElementById('toast-container');

  // ---------------------------------------------------------
  // 3. Application Initialization
  // ---------------------------------------------------------
  function init() {
    // 1. Render UI Icons
    lucide.createIcons();
    
    // 2. Set Theme
    document.documentElement.setAttribute('data-theme', state.theme);
    
    // 3. Update API key status badge
    updateAPIStatusBadge();
    
    // 4. Initial event attachments
    registerEvents();
  }

  // ---------------------------------------------------------
  // 4. API & Status Management
  // ---------------------------------------------------------
  function updateAPIStatusBadge() {
    if (state.apiKey && state.apiKey.trim().length > 10) {
      apiStatusBadge.className = 'api-badge badge-configured';
      apiStatusBadgeText.textContent = 'API Key Active';
      apiStatusBadge.setAttribute('title', 'API Key configured click to modify');
    } else {
      apiStatusBadge.className = 'api-badge badge-missing';
      apiStatusBadgeText.textContent = 'API Key Missing';
      apiStatusBadge.setAttribute('title', 'API Key missing click to configure');
    }
  }

  // ---------------------------------------------------------
  // 5. Toast Notification System
  // ---------------------------------------------------------
  function showToast(title, description, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    // Get icon name based on type
    let iconName = 'check-circle';
    if (type === 'warning') iconName = 'alert-triangle';
    if (type === 'error') iconName = 'alert-circle';
    
    toast.innerHTML = `
      <div class="toast-icon">
        <i data-lucide="${iconName}"></i>
      </div>
      <div class="toast-content">
        <div class="toast-title">${title}</div>
        <div class="toast-desc">${description}</div>
      </div>
    `;
    
    toastContainer.appendChild(toast);
    lucide.createIcons(); // Initialize the new icon
    
    // Auto-remove after 4 seconds
    setTimeout(() => {
      toast.classList.add('removing');
      toast.addEventListener('transitionend', () => {
        toast.remove();
      });
    }, 4000);
  }

  // ---------------------------------------------------------
  // 6. UI Theme Management
  // ---------------------------------------------------------
  function toggleTheme() {
    const nextTheme = state.theme === 'dark' ? 'light' : 'dark';
    state.theme = nextTheme;
    localStorage.setItem('aurastudy-theme', nextTheme);
    document.documentElement.setAttribute('data-theme', nextTheme);
    
    showToast(
      `${nextTheme.charAt(0).toUpperCase() + nextTheme.slice(1)} Mode Enabled`,
      `The interface has switched to ${nextTheme} mode.`,
      'success'
    );
  }

  // ---------------------------------------------------------
  // 7. Modal Settings Window
  // ---------------------------------------------------------
  function openSettingsModal() {
    apiKeyInput.value = state.apiKey;
    settingsModal.classList.add('active');
  }

  function closeSettingsModal() {
    settingsModal.classList.remove('active');
    // Always obscure API key value after closing
    apiKeyInput.type = 'password';
    eyeShow.classList.remove('hidden');
    eyeHide.classList.add('hidden');
  }

  function saveApiKey() {
    const key = apiKeyInput.value.trim();
    if (!key) {
      showToast('Validation Error', 'API key cannot be empty. If you want to remove it, click Delete Key.', 'warning');
      return;
    }
    
    state.apiKey = key;
    localStorage.setItem('aurastudy-api-key', key);
    updateAPIStatusBadge();
    closeSettingsModal();
    showToast('Settings Saved', 'Your Gemini API Key has been updated and securely stored.', 'success');
  }

  function deleteApiKey() {
    state.apiKey = '';
    localStorage.removeItem('aurastudy-api-key');
    apiKeyInput.value = '';
    updateAPIStatusBadge();
    closeSettingsModal();
    showToast('API Key Deleted', 'Your Gemini API Key has been removed from this browser.', 'warning');
  }

  function handlePasswordVisibility() {
    if (apiKeyInput.type === 'password') {
      apiKeyInput.type = 'text';
      eyeShow.classList.add('hidden');
      eyeHide.classList.remove('hidden');
    } else {
      apiKeyInput.type = 'password';
      eyeShow.classList.remove('hidden');
      eyeHide.classList.add('hidden');
    }
  }

  // ---------------------------------------------------------
  // 8. Text Inputs & File Reader Operations
  // ---------------------------------------------------------
  function updateCharCount() {
    const textLength = textarea.value.length;
    charCounter.textContent = `${textLength.toLocaleString()} character${textLength !== 1 ? 's' : ''}`;
  }

  function handleFileSelection(file) {
    if (!file) return;
    
    // Check type (.txt)
    if (!file.name.endsWith('.txt') && file.type !== 'text/plain') {
      showToast('Invalid File Type', 'Only standard text files (.txt) are supported.', 'error');
      return;
    }
    
    // Check size (max 2MB)
    const maxSizeBytes = 2 * 1024 * 1024;
    if (file.size > maxSizeBytes) {
      showToast('File Too Large', 'Maximum file size allowed is 2MB.', 'error');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target.result;
      if (!text.trim()) {
        showToast('Empty File', 'The uploaded text file does not contain any readable content.', 'warning');
        return;
      }
      
      state.fileContent = text;
      textarea.value = text;
      updateCharCount();
      
      // Update UI File Badge
      fileNameDisplay.textContent = file.name;
      fileSizeDisplay.textContent = formatBytes(file.size);
      uploadedFileBadge.classList.remove('hidden');
      dropZone.classList.add('hidden');
      
      showToast('File Loaded Successfully', `${file.name} is ready for processing.`, 'success');
    };
    reader.onerror = () => {
      showToast('File Load Error', 'Could not read the contents of this file.', 'error');
    };
    reader.readAsText(file);
  }

  function formatBytes(bytes, decimals = 2) {
    if (!bytes) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
  }

  function removeFile() {
    state.fileContent = '';
    fileInput.value = '';
    uploadedFileBadge.classList.add('hidden');
    dropZone.classList.remove('hidden');
    showToast('File Removed', 'Source material has been updated.', 'success');
  }

  function clearAllInputs() {
    textarea.value = '';
    state.fileContent = '';
    fileInput.value = '';
    updateCharCount();
    
    uploadedFileBadge.classList.add('hidden');
    dropZone.classList.remove('hidden');
    
    // Reset output display if desired, back to empty-state
    state.generatedData = null;
    hideAllViews();
    emptyState.classList.add('active');
    resultsTabs.classList.add('hidden');
    
    showToast('Workspace Cleared', 'All text inputs and loaded files have been reset.', 'success');
  }

  // ---------------------------------------------------------
  // 9. AI Generation Orchestration (Gemini API)
  // ---------------------------------------------------------
  async function generateStudyDeck() {
    const rawText = textarea.value.trim();
    
    // Validation 1: Text Length
    if (rawText.length < 50) {
      showToast('Content Insufficient', 'Please enter at least 50 characters of study material for quality generation.', 'warning');
      textarea.focus();
      return;
    }
    
    // Validation 2: API Key Configuration
    if (!state.apiKey) {
      showToast('Configuration Required', 'Please set up your Gemini API Key first to generate contents.', 'warning');
      openSettingsModal();
      return;
    }
    
    // Activate loading mode
    hideAllViews();
    loadingState.classList.add('active');
    
    // Shuffling loading text intervals to make process interactive
    const loadingTexts = [
      { title: "Uploading Lesson Material", subtitle: "Connecting with Google Gemini APIs..." },
      { title: "Analyzing Content Structure", subtitle: "Deconstructing core subject matters..." },
      { title: "Generating Flashcard Decks", subtitle: "Formulating interactive retrieval items..." },
      { title: "Defining Core Concepts", subtitle: "Isolating high-impact definitions..." },
      { title: "Compiling Revision Bullets", subtitle: "Synthesizing quick-glance exam pointers..." }
    ];
    
    let textIndex = 0;
    const loadingTimer = setInterval(() => {
      textIndex = (textIndex + 1) % loadingTexts.length;
      loadingTitle.textContent = loadingTexts[textIndex].title;
      loadingSubtitle.textContent = loadingTexts[textIndex].subtitle;
    }, 2500);

    try {
      const parsedData = await requestGeminiFlashcards(rawText);
      
      // Store state
      state.generatedData = parsedData;
      state.carouselIndex = 0;
      
      // Render components
      renderFlashcardsGrid();
      renderFlashcardsCarousel();
      renderKeyConcepts();
      renderRevisionCards();
      
      // Transition out of loader
      clearInterval(loadingTimer);
      hideAllViews();
      
      // Show default flashcard tab
      setActiveTab('tab-flashcards');
      resultsTabs.classList.remove('hidden');
      
      showToast(
        'Deck Ready!', 
        `Successfully generated ${parsedData.flashcards.length} flashcards, ${parsedData.keyConcepts.length} concepts, and ${parsedData.revisionCards.length} summaries.`, 
        'success'
      );
      
    } catch (err) {
      clearInterval(loadingTimer);
      console.error(err);
      hideAllViews();
      emptyState.classList.add('active');
      showToast('AI Generation Failed', err.message || 'Check your internet connection and API Key status.', 'error');
    }
  }

  // Pure API wrapper contacting Gemini
  async function requestGeminiFlashcards(sourceText) {
    const model = 'gemini-2.5-flash';
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${state.apiKey}`;
    
    const promptInstructions = `
      You are an expert educational designer. Analyze the following lesson content and convert it into high-quality study materials:
      
      1. Flashcards: Create at least 10 active-recall flashcards. The questions should test understanding (not just rote facts), and answers should be clear, detailed, and explanation-oriented.
      2. Key Concepts: Extract key vocabulary terms and provide their conceptual academic definition.
      3. Revision Cards: Write concise summaries or bullet-point takeaways covering major segments of the text.
      
      You must respond with a JSON object strictly following this structure:
      {
        "flashcards": [
          {
            "question": "Clear test question?",
            "answer": "Detailed review answer explaining the context."
          }
        ],
        "keyConcepts": [
          {
            "term": "Concept Name",
            "definition": "Clear academic definition of the term."
          }
        ],
        "revisionCards": [
          "Condensation summary point 1.",
          "Condensation summary point 2."
        ]
      }
      
      Lesson material:
      """
      ${sourceText}
      """
    `;

    const requestBody = {
      contents: [{
        parts: [{ text: promptInstructions }]
      }],
      generationConfig: {
        responseMimeType: "application/json",
        responseSchema: {
          type: "OBJECT",
          properties: {
            flashcards: {
              type: "ARRAY",
              description: "List of at least 10 study flashcards covering key topics in the source text.",
              items: {
                type: "OBJECT",
                properties: {
                  question: { type: "STRING", description: "The active recall question for the front of the flashcard." },
                  answer: { type: "STRING", description: "The concise, clear explanation answer for the back of the flashcard." }
                },
                required: ["question", "answer"]
              }
            },
            keyConcepts: {
              type: "ARRAY",
              description: "Definitions of core academic vocabulary terms.",
              items: {
                type: "OBJECT",
                properties: {
                  term: { type: "STRING", description: "The terminology or keyword." },
                  definition: { type: "STRING", description: "The concise description or definition." }
                },
                required: ["term", "definition"]
              }
            },
            revisionCards: {
              type: "ARRAY",
              description: "A list of bullet-pointed summaries condensing the material.",
              items: { type: "STRING" }
            }
          },
          required: ["flashcards", "keyConcepts", "revisionCards"]
        }
      }
    };

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(requestBody)
    });

    if (!response.ok) {
      const errorDetails = await response.json().catch(() => ({}));
      const message = errorDetails.error?.message || `HTTP error ${response.status}`;
      throw new Error(`Gemini API error: ${message}`);
    }

    const jsonResponse = await response.json();
    
    // Check structure in contents -> parts
    const textResult = jsonResponse.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!textResult) {
      throw new Error('AI returned an empty response body.');
    }
    
    try {
      const data = JSON.parse(textResult);
      if (!data.flashcards || !data.keyConcepts || !data.revisionCards) {
        throw new Error('AI response structure was invalid.');
      }
      return data;
    } catch (e) {
      console.error("Failing JSON parsing on raw text:", textResult);
      throw new Error('Could not parse AI output as valid study structure. Please try again.');
    }
  }

  // ---------------------------------------------------------
  // 10. Dashboard Rendering Logic
  // ---------------------------------------------------------
  function hideAllViews() {
    emptyState.classList.remove('active');
    loadingState.classList.remove('active');
    tabFlashcards.classList.remove('active');
    tabConcepts.classList.remove('active');
    tabRevision.classList.remove('active');
  }

  function setActiveTab(tabId) {
    state.activeTab = tabId;
    hideAllViews();
    
    // Show active tab body
    const tabEl = document.getElementById(tabId);
    if (tabEl) tabEl.classList.add('active');
    
    // Toggle active classes in Header
    document.querySelectorAll('.tab-btn').forEach(btn => {
      if (btn.getAttribute('data-tab') === tabId) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });
  }

  // Flashcards Grid View
  function renderFlashcardsGrid() {
    flashcardsGrid.innerHTML = '';
    const cards = state.generatedData.flashcards;
    flashcardCountBadge.textContent = `${cards.length} Card${cards.length !== 1 ? 's' : ''}`;

    cards.forEach((item, index) => {
      const cardContainer = document.createElement('div');
      cardContainer.className = 'flashcard';
      cardContainer.innerHTML = `
        <div class="flashcard-inner" id="grid-card-${index}">
          <div class="flashcard-front">
            <span class="card-indicator">Question ${index + 1}</span>
            <div class="card-content-text">${escapeHTML(item.question)}</div>
          </div>
          <div class="flashcard-back">
            <span class="card-indicator">Answer ${index + 1}</span>
            <div class="card-content-text">${escapeHTML(item.answer)}</div>
          </div>
        </div>
      `;
      
      cardContainer.addEventListener('click', () => {
        const inner = cardContainer.querySelector('.flashcard-inner');
        inner.classList.toggle('flipped');
      });
      
      flashcardsGrid.appendChild(cardContainer);
    });
  }

  // Flashcards Study Mode Carousel View
  function renderFlashcardsCarousel() {
    updateCarouselCard();
  }

  function updateCarouselCard() {
    if (!state.generatedData || !state.generatedData.flashcards.length) return;
    
    const card = state.generatedData.flashcards[state.carouselIndex];
    const total = state.generatedData.flashcards.length;

    // Set control disabled states
    carouselPrev.disabled = state.carouselIndex === 0;
    carouselNext.disabled = state.carouselIndex === total - 1;

    // Render inner HTML card slot
    carouselCardSlot.innerHTML = `
      <div class="flashcard" id="carousel-main-card">
        <div class="flashcard-inner">
          <div class="flashcard-front">
            <span class="card-indicator">Question ${state.carouselIndex + 1}</span>
            <div class="card-content-text">${escapeHTML(card.question)}</div>
          </div>
          <div class="flashcard-back">
            <span class="card-indicator">Answer ${state.carouselIndex + 1}</span>
            <div class="card-content-text">${escapeHTML(card.answer)}</div>
          </div>
        </div>
      </div>
    `;

    // Click handler to flip card
    const cardElement = carouselCardSlot.querySelector('.flashcard');
    cardElement.addEventListener('click', () => {
      const inner = cardElement.querySelector('.flashcard-inner');
      inner.classList.toggle('flipped');
    });

    // Update numbers
    carouselIndexDisplay.textContent = `Card ${state.carouselIndex + 1} of ${total}`;
    
    // Progress Bar percentage
    const percent = ((state.carouselIndex + 1) / total) * 100;
    carouselProgressBar.style.width = `${percent}%`;
  }

  function moveCarousel(direction) {
    const total = state.generatedData.flashcards.length;
    if (direction === 'next' && state.carouselIndex < total - 1) {
      state.carouselIndex++;
      updateCarouselCard();
    } else if (direction === 'prev' && state.carouselIndex > 0) {
      state.carouselIndex--;
      updateCarouselCard();
    }
  }

  // Key Concepts List
  function renderKeyConcepts() {
    conceptsContainer.innerHTML = '';
    const concepts = state.generatedData.keyConcepts;
    conceptsCountBadge.textContent = `${concepts.length} Term${concepts.length !== 1 ? 's' : ''}`;

    concepts.forEach((concept) => {
      const card = document.createElement('div');
      card.className = 'concept-card glass';
      card.innerHTML = `
        <h4>${escapeHTML(concept.term)}</h4>
        <p>${escapeHTML(concept.definition)}</p>
      `;
      conceptsContainer.appendChild(card);
    });
  }

  // Revision Bullet points summary
  function renderRevisionCards() {
    revisionContainer.innerHTML = '';
    const bullets = state.generatedData.revisionCards;
    revisionCountBadge.textContent = `${bullets.length} Summary Point${bullets.length !== 1 ? 's' : ''}`;

    bullets.forEach((point) => {
      const item = document.createElement('div');
      item.className = 'revision-bullet-card glass';
      item.innerHTML = `
        <div class="bullet-indicator"><i data-lucide="check"></i></div>
        <p>${escapeHTML(point)}</p>
      `;
      revisionContainer.appendChild(item);
    });
    lucide.createIcons(); // Initialize the dynamic checkmark icons
  }

  // HTML sanitizer
  function escapeHTML(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  // Layout View Toggling (Grid vs Carousel)
  function toggleLayout(isCarousel) {
    state.studyMode = isCarousel;
    if (isCarousel) {
      layoutGridBtn.classList.remove('active');
      layoutCarouselBtn.classList.add('active');
      flashcardsGrid.classList.add('hidden');
      flashcardsCarousel.classList.remove('hidden');
      // Reset index to start
      state.carouselIndex = 0;
      updateCarouselCard();
    } else {
      layoutGridBtn.classList.add('active');
      layoutCarouselBtn.classList.remove('active');
      flashcardsGrid.classList.remove('hidden');
      flashcardsCarousel.classList.add('hidden');
    }
  }

  // ---------------------------------------------------------
  // 11. Clipboard & File Export Logic
  // ---------------------------------------------------------
  function copyToClipboard() {
    if (!state.generatedData) return;

    let contentToCopy = '';
    
    if (state.activeTab === 'tab-flashcards') {
      contentToCopy = state.generatedData.flashcards.map((f, i) => `Q${i+1}: ${f.question}\nA${i+1}: ${f.answer}`).join('\n\n');
    } else if (state.activeTab === 'tab-concepts') {
      contentToCopy = state.generatedData.keyConcepts.map(c => `• ${c.term}: ${c.definition}`).join('\n');
    } else if (state.activeTab === 'tab-revision') {
      contentToCopy = state.generatedData.revisionCards.map(r => `• ${r}`).join('\n');
    }

    navigator.clipboard.writeText(contentToCopy)
      .then(() => {
        showToast('Copied to Clipboard', `Your current ${getActiveTabLabel()} section content has been copied.`, 'success');
      })
      .catch((err) => {
        showToast('Clipboard Error', 'Could not copy contents. Please select text manually.', 'error');
        console.error(err);
      });
  }

  function getActiveTabLabel() {
    if (state.activeTab === 'tab-flashcards') return 'Flashcards';
    if (state.activeTab === 'tab-concepts') return 'Key Concepts';
    if (state.activeTab === 'tab-revision') return 'Revision';
    return '';
  }

  function downloadJsonFile() {
    if (!state.generatedData) return;

    const dataStr = JSON.stringify(state.generatedData, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `aurastudy-deck-${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    
    // Clean up
    setTimeout(() => {
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    }, 0);
    
    showToast('Download Started', 'Your revision deck JSON has been downloaded.', 'success');
  }

  // ---------------------------------------------------------
  // 12. DOM Event Observers & Registration
  // ---------------------------------------------------------
  function registerEvents() {
    // Theme Event
    themeToggle.addEventListener('click', toggleTheme);
    
    // Modal Configuration Settings
    settingsBtn.addEventListener('click', openSettingsModal);
    closeModalBtn.addEventListener('click', closeSettingsModal);
    cancelSettingsBtn.addEventListener('click', closeSettingsModal);
    saveKeyBtn.addEventListener('click', saveApiKey);
    deleteKeyBtn.addEventListener('click', deleteApiKey);
    apiStatusBadge.addEventListener('click', openSettingsModal);
    setupKeyNowBtn.addEventListener('click', openSettingsModal);
    
    toggleKeyVisibility.addEventListener('click', handlePasswordVisibility);

    // Text & Character Counter
    textarea.addEventListener('input', updateCharCount);
    clearInputBtn.addEventListener('click', clearAllInputs);

    // Drag-and-drop Events
    dropZone.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', (e) => handleFileSelection(e.target.files[0]));

    dropZone.addEventListener('dragover', (e) => {
      e.preventDefault();
      dropZone.classList.add('drag-over');
    });

    dropZone.addEventListener('dragleave', () => {
      dropZone.classList.remove('drag-over');
    });

    dropZone.addEventListener('drop', (e) => {
      e.preventDefault();
      dropZone.classList.remove('drag-over');
      handleFileSelection(e.dataTransfer.files[0]);
    });

    removeFileBtn.addEventListener('click', removeFile);

    // Generate Button Event
    generateBtn.addEventListener('click', generateStudyDeck);

    // Tab buttons selectors
    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        setActiveTab(btn.getAttribute('data-tab'));
      });
    });

    // Flashcard Layout Toggles
    layoutGridBtn.addEventListener('click', () => toggleLayout(false));
    layoutCarouselBtn.addEventListener('click', () => toggleLayout(true));

    // Carousel Controllers
    carouselPrev.addEventListener('click', () => moveCarousel('prev'));
    carouselNext.addEventListener('click', () => moveCarousel('next'));

    // Actions
    copyBtn.addEventListener('click', copyToClipboard);
    downloadBtn.addEventListener('click', downloadJsonFile);

    // Listen for Modal Overlay Background clicks
    settingsModal.addEventListener('click', (e) => {
      if (e.target === settingsModal) closeSettingsModal();
    });

    // Keyboard support for Carousel Study Mode
    document.addEventListener('keydown', (e) => {
      // Only process keys when results exist and flashcards tab + studyMode are visible
      if (!state.generatedData || state.activeTab !== 'tab-flashcards' || !state.studyMode) return;
      
      // Stop keys if focus is inside text input or fields
      if (document.activeElement.tagName === 'TEXTAREA' || document.activeElement.tagName === 'INPUT') return;

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        moveCarousel('next');
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        moveCarousel('prev');
      } else if (e.key === ' ' || e.code === 'Space') { // Space to flip card
        e.preventDefault();
        const mainCard = document.getElementById('carousel-main-card');
        if (mainCard) {
          const inner = mainCard.querySelector('.flashcard-inner');
          inner.classList.toggle('flipped');
        }
      }
    });
  }

  // Initialize Core Application
  init();
});
