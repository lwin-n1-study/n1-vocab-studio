(() => {
  'use strict';

  const STORE = 'n1-vocab-studio-v1';

  const summary = document.getElementById('summary');
  const status = document.getElementById('status');
  const exportBtn = document.getElementById('exportBtn');

  const defaultState = {
    bookmarks: [],
    learned: [],
    custom: [],
    dark: false
  };

  let backupData = null;
  let errors = [];
  let warnings = [];

  function isObject(value) {
    return value !== null &&
      typeof value === 'object' &&
      !Array.isArray(value);
  }

  function cloneJSON(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function addError(message) {
    errors.push(message);
  }

  function addWarning(message) {
    warnings.push(message);
  }

  function loadLegacyState() {
    const raw = localStorage.getItem(STORE);

    if (raw === null) {
      addWarning(
        'LocalStorage Data မရှိသေးပါ။ Default State ကို အသုံးပြုထားပါတယ်။'
      );
      return { ...defaultState };
    }

    let parsed;

    try {
      parsed = JSON.parse(raw);
    } catch (error) {
      addError(
        'LocalStorage JSON ကို ဖတ်မရပါ။ မူရင်း Data ကို မပြင်ဘဲ ရပ်ထားပါတယ်။'
      );
      return null;
    }

    if (!isObject(parsed)) {
      addError('LocalStorage Data Format မမှန်ပါ။');
      return null;
    }

    const state = {
      ...defaultState,
      ...parsed
    };

    if (!Array.isArray(state.bookmarks)) {
      addError('Bookmarks Data က Array မဟုတ်ပါ။');
    }

    if (!Array.isArray(state.learned)) {
      addError('Learned Data က Array မဟုတ်ပါ။');
    }

    if (!Array.isArray(state.custom)) {
      addError('Custom Vocabulary Data က Array မဟုတ်ပါ။');
    }

    if (typeof state.dark !== 'boolean') {
      addError('Dark Mode Data က Boolean မဟုတ်ပါ။');
    }

    return state;
  }

  function validateWords(base, custom) {
    if (!Array.isArray(base)) {
      addError('Base Vocabulary ကို ဖတ်မရပါ။');
      return;
    }

    const allWords = [...base, ...custom];
    const ids = new Set();

    allWords.forEach((word, index) => {
      if (!isObject(word)) {
        addError(`Vocabulary ${index + 1}: Object မဟုတ်ပါ။`);
        return;
      }

      if (
        typeof word.id !== 'string' ||
        word.id.trim() === ''
      ) {
        addError(`Vocabulary ${index + 1}: ID မရှိပါ။`);
        return;
      }

      if (ids.has(word.id)) {
        addError(`Duplicate Vocabulary ID: ${word.id}`);
      }

      ids.add(word.id);

      if (!Array.isArray(word.examples)) {
        addWarning(
          `${word.id}: Examples Array မရှိပါ။`
        );
      } else if (word.examples.length !== 3) {
        addWarning(
          `${word.id}: Examples ${word.examples.length} ကြောင်းရှိပါတယ်။`
        );
      }
    });

    const validIds = ids;

    ['bookmarks', 'learned'].forEach(key => {
      const values = currentState[key];

      if (!Array.isArray(values)) return;

      values.forEach(id => {
        if (typeof id !== 'string') {
          addError(`${key}: String မဟုတ်တဲ့ ID ရှိပါတယ်။`);
        } else if (!validIds.has(id)) {
          addWarning(
            `${key}: မတွေ့ရှိတဲ့ Vocabulary ID ရှိပါတယ် (${id})။`
          );
        }
      });
    });
  }

  let currentState = loadLegacyState();

  function prepareBackup() {
    const base = window.N1_VOCABULARY;

    if (!Array.isArray(base)) {
      addError('Base Vocabulary ကို Load မလုပ်နိုင်ပါ။');
      return;
    }

    if (!currentState) return;

    if (
      !Array.isArray(currentState.bookmarks) ||
      !Array.isArray(currentState.learned) ||
      !Array.isArray(currentState.custom) ||
      typeof currentState.dark !== 'boolean'
    ) {
      return;
    }

    validateWords(base, currentState.custom);

    if (errors.length > 0) return;

    const safeBase = cloneJSON(base);
    const safeState = cloneJSON(currentState);

    backupData = {
      app: 'N1 Vocab Studio',
      schema_version: 1,
      exported_at: new Date().toISOString(),

      source: {
        storage_key: STORE,
        backup_type: 'read_only_legacy_export'
      },

      content: {
        base_vocabulary: safeBase
      },

      user_data: safeState,

      integrity: {
        base_count: safeBase.length,
        custom_count: safeState.custom.length,
        total_vocabulary_count:
          safeBase.length + safeState.custom.length,
        bookmark_count: safeState.bookmarks.length,
        learned_count: safeState.learned.length,
        dark_mode: safeState.dark,
        warnings: warnings
      }
    };

    // JSON ပြန်ဖတ်နိုင်မနိုင် ထပ်စစ်ခြင်း
    JSON.parse(JSON.stringify(backupData));
  }

  function render() {
    const base = window.N1_VOCABULARY;

    if (
  Array.isArray(base) &&
  currentState &&
  Array.isArray(currentState.custom) &&
  Array.isArray(currentState.bookmarks) &&
  Array.isArray(currentState.learned) &&
  typeof currentState.dark === 'boolean'
) {
      summary.innerHTML = `
        <div class="item">
          Base Vocabulary: ${base.length}
        </div>
        <div class="item">
          Custom Vocabulary: ${currentState.custom.length}
        </div>
        <div class="item">
          Bookmarks: ${currentState.bookmarks.length}
        </div>
        <div class="item">
          Learned: ${currentState.learned.length}
        </div>
        <div class="item">
          Dark Mode: ${currentState.dark ? 'On' : 'Off'}
        </div>
      `;
    }

    if (errors.length > 0) {
      status.textContent =
        'Backup မလုပ်နိုင်ပါ။\n\n' +
        errors.map(x => '• ' + x).join('\n');

      exportBtn.disabled = true;
      return;
    }

    status.textContent =
      'Data စစ်ဆေးပြီးပါပြီ။\n' +
      'Backup ထုတ်ယူနိုင်ပါတယ်။' +
      (warnings.length
        ? '\n\nသတိပြုရန်:\n' +
          warnings.map(x => '• ' + x).join('\n')
        : '');

    exportBtn.disabled = !backupData;
  }

  try {
    prepareBackup();
  } catch (error) {
    addError('Backup Preparation Error: ' + error.message);
  }

  render();

  exportBtn.addEventListener('click', () => {
    if (!backupData || errors.length > 0) return;

    try {
      const json = JSON.stringify(
        backupData,
        null,
        2
      );

      const blob = new Blob(
        [json],
        { type: 'application/json;charset=utf-8' }
      );

      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');

      const date = new Date()
        .toISOString()
        .replace(/[:.]/g, '-');

      link.href = url;
      link.download = `n1-vocab-backup-${date}.json`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      setTimeout(() => {
        URL.revokeObjectURL(url);
      }, 1000);

      status.textContent =
        'Backup Download ကို စတင်လိုက်ပါပြီ။\n' +
        'Download ထဲက JSON ဖိုင်ကို ဖွင့်စစ်ဆေးပါ။';
    } catch (error) {
      status.textContent =
        'Download Error: ' + error.message;
    }
  });
})();
