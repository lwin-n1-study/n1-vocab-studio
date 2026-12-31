(() => {
 const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
 const STORE='n1-vocab-studio-v1'; let state={bookmarks:[],learned:[],custom:[],dark:false};
 try{state={...state,...JSON.parse(localStorage.getItem(STORE)||'{}')}}catch(e){}
   state.edits ||= {};
 state.learning ||= [];
  const base=window.N1_VOCABULARY||[];
 console.log('Business words:', base.filter(w=>w.category==='business'));
  const words=()=>[...base.map(w=>({...w,...(state.edits[w.id]||{})})),...state.custom];
  const save=()=>localStorage.setItem(STORE,JSON.stringify(state));
 // ==============================
// DAILY GOAL & RECENT LEARNING
// ==============================

const DAILY_GOAL = 20;

state.dailyActivity ||= {};
if (!Array.isArray(state.recentLearning)) {
  state.recentLearning = [];
}

if (
  !state.dailyActivity ||
  typeof state.dailyActivity !== 'object' ||
  Array.isArray(state.dailyActivity)
) {
  state.dailyActivity = {};
}

const getTodayKey = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
};

function trackLearning(wordId, learned) {
  const today = getTodayKey();

  state.dailyActivity[today] ||= [];

  if (learned) {
    if (!state.dailyActivity[today].includes(wordId)) {
      state.dailyActivity[today].push(wordId);
    }

    state.recentLearning = [
      {
        id: wordId,
        date: today,
        time: Date.now()
      },
      ...state.recentLearning.filter(item => item.id !== wordId)
    ].slice(0, 20);

  } else {
    state.dailyActivity[today] =
      state.dailyActivity[today].filter(id => id !== wordId);

    state.recentLearning =
      state.recentLearning.filter(item => item.id !== wordId);
  }

  save();
}

function renderDailyGoal() {
  const container = $('#dailyGoal');
  if (!container) return;

  const today = getTodayKey();
  const learned = state.dailyActivity[today]?.length || 0;
  const percent = Math.min(
    100,
    Math.round(learned / DAILY_GOAL * 100)
  );

  container.innerHTML = `
    <div class="daily-goal-info">
      <strong>${learned} / ${DAILY_GOAL}</strong>
      <span>${percent}%</span>
    </div>
    <div class="progress-track">
      <div class="progress-fill" style="width:${percent}%"></div>
    </div>
    <p>
      ${learned >= DAILY_GOAL
        ? '🎉 ဒီနေ့ရဲ့ ရည်မှန်းချက် ပြည့်မီပါပြီ။'
        : `ဒီနေ့ ရည်မှန်းချက်ပြည့်ရန် ${DAILY_GOAL - learned} လုံး ကျန်ပါသေးသည်။`}
    </p>
  `;
}

function renderRecentLearning() {
  const container = $('#recentLearning');
  if (!container) return;

  const recent = state.recentLearning
    .map(item => ({
      ...item,
      word: words().find(w => w.id === item.id)
    }))
    .filter(item => item.word)
    .slice(0, 5);

  container.innerHTML = recent.length
    ? recent.map(item => `
        <article class="mini-word">
          <strong>${esc(item.word.kanji)}</strong>
          <small>${esc(item.word.kana)}</small>
          <p>${esc(item.word.meaning)}</p>
        </article>
      `).join('')
    : '<p>လေ့လာမှုမှတ်တမ်း မရှိသေးပါ။</p>';
}
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const row = w => `
  <article class="word-row" data-id="${esc(w.id)}">
    <div class="word-main">
      <strong>${esc(w.kanji)}</strong>
      <small>${esc(w.kana)}</small>
      <p>${esc(w.meaning)}</p>

      ${state.learned.includes(w.id)
        ? '<span style="display:inline-block;font-size:10px;font-weight:600;color:#15965b;background:#e8f7ef;padding:3px 8px;border-radius:20px;">✓ Mastered</span>'
        : state.learning.includes(w.id)
          ? '<span style="display:inline-block;font-size:10px;font-weight:600;color:#2563eb;background:#eaf1ff;padding:3px 8px;border-radius:20px;">Learning</span>'
          : ''}
    </div>
    <button type="button" data-bookmark="${esc(w.id)}">
      ${state.bookmarks.includes(w.id) ? '★' : '☆'}
    </button>
  </article>
`;
 
function detail(w) {
  const content = $('#detailContent');
  if (!content || !w) return;

  content.dataset.wordId = w.id;

  content.innerHTML = `
    <div class="detail-top">
      <p class="eyebrow">JLPT ${esc(w.level || 'N1')} VOCABULARY</p>
      <h2 id="detailKanji">${esc(w.kanji)}</h2>
      <div class="detail-kana">${esc(w.kana)}</div>
      <div class="detail-meaning">${esc(w.meaning)}</div>
    </div>

    <div class="detail-section">
      <h3>日本語の説明</h3>
      <p>${esc(w.definition || '')}</p>
    </div>

    <div class="detail-section">
      <h3>Example Sentences</h3>
      ${(w.examples || []).map((ex, i) => `
        <div class="example-item">
          <strong>ဥပမာ ${i + 1}</strong>
          <p class="jp">${esc(ex.jp)}</p>
          <p class="my">${esc(ex.my)}</p>
        </div>
      `).join('')}
    </div>

    <div class="detail-section">
      <h3>類義語 · ဆင်တူစကားလုံး</h3>
      <p>${(w.synonyms || []).map(esc).join('、') || 'မရှိသေးပါ'}</p>
    </div>

    <div class="detail-section">
      <h3>対義語 · ဆန့်ကျင်ဘက်စကားလုံး</h3>
      <p>${(w.antonyms || []).map(esc).join('、') || 'မရှိသေးပါ'}</p>
    </div>

    <div class="detail-section">
      <h3>အသုံးပြုပုံ မှတ်ချက်</h3>
      <p>${esc(w.note || '')}</p>
    </div>

    <div class="detail-study-status">
  <button type="button"
    class="study-status-btn learning ${state.learning.includes(w.id) ? 'active' : ''}"
    data-study-status="learning"
    data-word-id="${esc(w.id)}">
    Learning
  </button>

  <button type="button"
    class="study-status-btn mastered ${state.learned.includes(w.id) ? 'active' : ''}"
    data-study-status="mastered"
    data-word-id="${esc(w.id)}">
    Mastered
  </button>
</div>

    <button class="back-btn modal-close sticky-detail-back" type="button" data-close="detailModal">
      <span class="back-btn-icon">←</span>
      <span class="back-btn-text">
        <strong>Back to Vocabulary</strong>
        <small>ဝေါဟာရစာရင်းသို့ ပြန်သွားရန်</small>
      </span>
      <span class="back-btn-arrow">→</span>
    </button>
  `;
content.querySelector('.sticky-detail-back')
  ?.addEventListener('click', () => {
    $('#detailModal').hidden = true;
  });
  $('#detailModal').hidden = false;
}
 let currentLevel = localStorage.getItem('lastStudiedLevel') || 'N1';

const openView = name => {
  $$('.view').forEach(v =>
    v.classList.toggle('active', v.id === 'view-' + name)
  );

  $$('.nav-item').forEach(b =>
    b.classList.toggle(
      'active',
      b.dataset.view === name ||
      (name === 'level' && b.dataset.level === currentLevel)
    )
  );

  $('#sidebar')?.classList.remove('open');
 window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
renderStats();
   if (name === 'quiz') startQuiz();
  if (name === 'grammar') renderGrammar();
};

const openLevel = level => {
  currentLevel = level;
 localStorage.setItem('lastStudiedLevel', level);

  $('#levelTitle').textContent = 'JLPT ' + level;
  $('#levelDescription').textContent =
    'JLPT ' + level + ' အတွက် စာမေးပွဲပြင်ဆင်လေ့လာရန်။';

  const levelPill = $('.level-pill');
if (levelPill) {
  levelPill.textContent = 'JLPT ' + level;
}

  openView('level');
};
$('#sidebar')?.addEventListener('click', e => {
  const button = e.target.closest('.nav-item[data-level]');
  if (!button) return;

  openLevel(button.dataset.level);
});
 
 const continueCard = $('.dashboard-continue');

if (continueCard) {
  continueCard.style.cursor = 'pointer';
  continueCard.setAttribute('role', 'button');
  continueCard.tabIndex = 0;

  continueCard.addEventListener('click', () => {
    openLevel(currentLevel);
  });

  continueCard.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openLevel(currentLevel);
    }
  });
}
// Dashboard Daily Study Mission
$('#view-dashboard')?.addEventListener('click', e => {
  const card = e.target.closest(
    '[data-dashboard-action="daily-mission"]'
  );

  if (!card) return;
  openView('daily-mission');
});
 
// Dashboard Practice Test
$('#view-dashboard')?.addEventListener('click', e => {
  const card = e.target.closest(
    '[data-dashboard-action="practice"]'
  );

  if (!card) return;

  openView('practice-level');
});

 // Daily Mission Level Selection
let selectedMissionLevel =
  localStorage.getItem('dailyMissionLevel') || 'N1';

const missionLevelSelector = $('#missionLevelSelector');

function updateMissionLevelSelection() {
  missionLevelSelector?.querySelectorAll('[data-mission-level]')
    .forEach(button => {
      const selected =
        button.dataset.missionLevel === selectedMissionLevel;

      button.classList.toggle('active', selected);
      button.setAttribute('aria-pressed', String(selected));
    });
}

updateMissionLevelSelection();

missionLevelSelector?.addEventListener('click', e => {
  const button = e.target.closest('[data-mission-level]');
  if (!button) return;

  selectedMissionLevel = button.dataset.missionLevel;

  localStorage.setItem(
    'dailyMissionLevel',
    selectedMissionLevel
  );

  updateMissionLevelSelection();
});


// ==============================
// PRACTICE TEST LEVEL SELECTION
// ==============================

let selectedPracticeLevel =
  localStorage.getItem('practiceLevel') || 'N1';

const practiceLevelSelector = $('#practiceLevelSelector');

function updatePracticeLevelSelection() {
  practiceLevelSelector
    ?.querySelectorAll('[data-practice-level]')
    .forEach(button => {
      const selected =
        button.dataset.practiceLevel === selectedPracticeLevel;

      button.classList.toggle('active', selected);
      button.setAttribute('aria-pressed', String(selected));
    });
}

updatePracticeLevelSelection();

practiceLevelSelector?.addEventListener('click', e => {
  const button = e.target.closest('[data-practice-level]');
  if (!button) return;

  selectedPracticeLevel = button.dataset.practiceLevel;

  localStorage.setItem('practiceLevel', selectedPracticeLevel);

  updatePracticeLevelSelection();

  const levelLabel = $('#practiceSelectedLevel');
  const subjectTitle = $('#practiceSubjectTitle');

  if (levelLabel) {
    levelLabel.textContent = selectedPracticeLevel;
  }

  if (subjectTitle) {
    subjectTitle.textContent =
      `JLPT ${selectedPracticeLevel} Practice Test`;
  }

  openView('practice-subject');
});

 // Practice Test Subject Selection
$('#view-practice-subject')?.addEventListener('click', e => {
  const button = e.target.closest('[data-practice-subject]');
  if (!button) return;

  const subject = button.dataset.practiceSubject;

  if (subject !== 'grammar') return;

  const level = selectedPracticeLevel;

  $('#practiceChapterTitle').textContent = 'Practice Chapter';
  $('#practiceChapterLevel').textContent = level;
  $('#practiceChapterSubject').textContent = 'Grammar';
  $('#practiceChapterCount').textContent = '6 Chapters';

  const grid = $('#practiceChapterGrid');

  grid.innerHTML = Array.from({ length: 6 }, (_, i) => `
    <button type="button"
      class="chapter-card practice-chapter-card"
      data-practice-chapter="${i + 1}">
      <span class="practice-chapter-number">
        ${String(i + 1).padStart(2, '0')}
      </span>
      <strong>Practice Chapter ${i + 1}</strong>
      <span class="practice-chapter-arrow">→</span>
    </button>
  `).join('');

  openView('practice-chapters');
});
 
// Practice Test Subject → Chapter Selection
$('#view-practice-subject')?.addEventListener('click', e => {
  const button = e.target.closest('[data-practice-subject]');
  if (!button) return;

  if (button.dataset.practiceSubject !== 'grammar') return;

  const grid = $('#practiceChapterGrid');
  if (!grid) return;

  $('#practiceChapterTitle').textContent = 'Choose Chapter';
  $('#practiceChapterLevel').textContent = selectedPracticeLevel;
  $('#practiceChapterSubject').textContent = 'Grammar';
  $('#practiceChapterCount').textContent = '6 Chapters';

  grid.innerHTML = Array.from({ length: 6 }, (_, i) => `
    <button type="button"
      class="chapter-card practice-chapter-card"
      data-practice-chapter="${i + 1}">
      <strong>Practice Chapter ${i + 1}</strong>
    </button>
  `).join('');

  openView('practice-chapters');
});



// Practice Chapter → Exercise Type Selection
$('#practiceChapterGrid')?.addEventListener('click', e => {
  const button = e.target.closest('[data-practice-chapter]');
  if (!button) return;

  const chapter = Number(button.dataset.practiceChapter);
  const list = $('#practiceTypeList');

  if (!list) return;

  $('#practiceTypeTitle').textContent =
    `Practice Chapter ${chapter}`;
  $('#practiceTypeLevel').textContent = selectedPracticeLevel;

  const types = [
    ['completion', 'Sentence Completion'],
    ['selection', 'Grammar Selection'],
    ['arrangement', 'Sentence Arrangement'],
    ['similar', 'Similar Grammar'],
    ['challenge', 'Challenge Practice'],
    ['text', 'Text Grammar']
  ];

  list.innerHTML = types.map((type, index) => `
    <button type="button"
      class="practice-type-item"
      data-practice-type="${type[0]}">
      <strong>${String(index + 1).padStart(2, '0')}</strong>
      <span>${type[1]}</span>
      <b>→</b>
    </button>
  `).join('');

  openView('practice-types');
});


$('#view-level')?.addEventListener('click', e => {
  const button = e.target.closest('.quick-link');
  if (!button) return;

  const label = button.querySelector('b')?.textContent.trim();

  if (label === 'Grammar') {
    $('#grammarTitle').textContent = 'JLPT ' + currentLevel + ' Grammar';
    $('#grammarDescription').textContent =
      'JLPT ' + currentLevel + ' အတွက် သဒ္ဒါများကို လေ့လာရန်။';

    openView('grammar');
  }
});


let currentChapter = 1;
let isChapterOpen = false;

function renderChapterWords() {
  const grid = $('#vocabChapterGrid');
  const chapterView = $('#chapterVocabularyView');

 const allLevelWords = words().filter(
  w => (w.level || 'N1') === currentLevel
);

  const start = (currentChapter - 1) * 50;
  const chapterWords = allLevelWords.slice(start, start + 50);

  grid.style.display = 'none';
  grid.hidden = true;

  chapterView.style.display = 'block';
  chapterView.hidden = false;

  $('#chapterTitle').textContent = `Chapter ${currentChapter}`;

  $('#chapterWordList').innerHTML = chapterWords.length
    ? chapterWords.map(row).join('')
    : '<div class="empty-state">ဒီ Chapter မှာ ဝေါဟာရ မရှိသေးပါ။</div>';
}
function renderWords() {
  const grid = $('#vocabChapterGrid');
  const chapterView = $('#chapterVocabularyView');

  if (!grid || !chapterView) return;

  if (isChapterOpen) {
    renderChapterWords();
    return;
  }

  grid.style.display = '';
  chapterView.style.display = '';

  grid.hidden = false;
  chapterView.hidden = true;

  grid.innerHTML = Array.from({ length: 24 }, (_, i) => `
    <button class="chapter-card" type="button" data-chapter="${i + 1}">
      Chapter ${i + 1}
    </button>
  `).join('');
}

$('#vocabChapterGrid')?.addEventListener('click', e => {
  const card = e.target.closest('[data-chapter]');
  if (!card) return;

  currentChapter = Number(card.dataset.chapter);
  isChapterOpen = true;

  renderChapterWords();
});

$('#backToChapters')?.addEventListener('click', () => {
  isChapterOpen = false;
  renderWords();
});


 
let currentGrammarChapter = 1;
let isGrammarChapterOpen = false;

const grammarChapterTitles = [
  '逆接・譲歩',
  '限定・強調',
  '判断・評価',
  '原因・理由',
  '条件・仮定',
  '比較・対比',
  '推量・当然',
  '感情・評価・状態',
  '時間・経過',
  '範囲・関連',
  '対象・立場',
  '並列・列挙・選択',
  '否定・不可能',
  '感情・態度',
  '慣用表現'
];

let currentGrammarDetailId = null;

function renderGrammar() {
  const grid = $('#grammarChapterGrid');
  const chapterView = $('#grammarChapterView');
  const container = $('#grammarList');

  if (!grid || !chapterView || !container) return;

  const grammar = (window.N1_GRAMMAR || []).filter(
    item => item.level === currentLevel
  );

  if (!isGrammarChapterOpen) {
    grid.hidden = false;
    chapterView.hidden = true;

    grid.innerHTML = grammarChapterTitles.map((title, index) => {
      const chapter = index + 1;
      const items = grammar.filter(
        item => Number(item.chapter) === chapter
      );
      const total = items.length;
      const mastered = items.filter(
        item => state.learned.includes(item.id)
      ).length;
      const learning = items.filter(
        item => state.learning.includes(item.id)
      ).length;

      const percent = total
        ? Math.round(mastered / total * 100)
        : 0;

      return `
        <button class="chapter-card grammar-chapter-card"
          type="button"
          data-grammar-chapter="${chapter}">
          <strong>Chapter ${String(chapter).padStart(2, '0')}</strong>
          <span>${esc(title)}</span>
          <div class="grammar-chapter-stats">
            <span>Total ${total}</span>
            <span>Learning ${learning}</span>
            <span>Mastered ${mastered}</span>
          </div>
          <div class="grammar-progress-track">
            <div class="grammar-progress-fill"
              style="width:${percent}%"></div>
          </div>
          <small>${percent}% Mastered</small>
        </button>
      `;
    }).join('');
    return;
  }

  grid.hidden = true;
  chapterView.hidden = false;

  $('#grammarChapterTitle').textContent =
    `Chapter ${currentGrammarChapter} · ${grammarChapterTitles[currentGrammarChapter - 1]}`;

  const items = grammar.filter(
    item => Number(item.chapter) === currentGrammarChapter
  );

  // Grammar Detail
  if (currentGrammarDetailId) {
    const item = items.find(
      grammar => grammar.id === currentGrammarDetailId
    );

    if (!item) {
      currentGrammarDetailId = null;
      renderGrammar();
      return;
    }

    container.innerHTML = `
      <div class="grammar-detail">
     

        <h2>${esc(item.pattern)}</h2>
        <p class="grammar-meaning">${esc(item.meaning)}</p>

        <section class="detail-section">
          <h3>接続・Formation</h3>
          <p>${esc(item.formation)}</p>
        </section>

        <section class="detail-section">
          <h3>အသုံးပြုပုံ ရှင်းလင်းချက်</h3>
          <p>${esc(item.explanation)}</p>
        </section>

        <section class="detail-section">
          <h3>ဥပမာဝါကျများ</h3>
          ${(item.examples || []).map((example, index) => `
            <div class="grammar-example">
              <strong>ဥပမာ ${index + 1}</strong>
              <p>${esc(example.jp)}</p>
              <p>${esc(example.my)}</p>
            </div>
          `).join('')}
        </section>

        ${item.note ? `
          <section class="detail-section">
            <h3>မှတ်ချက်</h3>
            <p>${esc(item.note)}</p>
          </section>
        ` : ''}

        <div class="detail-study-status">
          <button type="button"
            class="study-status-btn learning ${state.learning.includes(item.id) ? 'active' : ''}"
            data-grammar-status="learning"
            data-grammar-id="${esc(item.id)}">
            Learning
          </button>

          <button type="button"
            class="study-status-btn mastered ${state.learned.includes(item.id) ? 'active' : ''}"
            data-grammar-status="mastered"
            data-grammar-id="${esc(item.id)}">
            Mastered
          </button>
                  <button type="button"
          class="back-btn grammar-sticky-back"
          data-grammar-back-list>
          <span class="back-btn-icon">←</span>
          <span class="back-btn-text">
            <strong>Grammar စာရင်းသို့ ပြန်သွားရန်</strong>
            <small>Back to Grammar List</small>
          </span>
          <span class="back-btn-arrow">→</span>
        </button>
        </div>
      </div>
    `;
    return;
  }

  // Grammar List: Pattern + Burmese Meaning only
  const query = ($('#grammarSearch')?.value || '')
    .trim()
    .toLowerCase();

  const filteredItems = items.filter(item =>
    [item.pattern, item.meaning]
      .join(' ')
      .toLowerCase()
      .includes(query)
  );

  container.innerHTML = filteredItems.length
    ? filteredItems.map(item => `
        <button type="button"
          class="grammar-card"
          data-grammar-detail="${esc(item.id)}">
          <h3>${esc(item.pattern)}</h3>
          <p class="grammar-meaning">${esc(item.meaning)}</p>
        </button>
      `).join('')
    : '<div class="empty-state">ဒီ Chapter အတွက် Grammar မရှိသေးပါ။</div>';
}

// Open Grammar Detail / Return to Grammar List
$('#grammarList')?.addEventListener('click', e => {
  const back = e.target.closest('[data-grammar-back-list]');

  if (back) {
    currentGrammarDetailId = null;
    renderGrammar();
    return;
  }

  const button = e.target.closest('[data-grammar-detail]');
  if (!button) return;

  currentGrammarDetailId = button.dataset.grammarDetail;
  renderGrammar();
});

$('#grammarChapterGrid')?.addEventListener('click', e => {
  const button = e.target.closest('[data-grammar-chapter]');
  if (!button) return;

  currentGrammarChapter = Number(button.dataset.grammarChapter);
  isGrammarChapterOpen = true;
  renderGrammar();
});

$('#backToGrammarChapters')?.addEventListener('click', () => {
  isGrammarChapterOpen = false;
  renderGrammar();
});

$('#grammarSearch')?.addEventListener('input', () => {
  if (isGrammarChapterOpen) renderGrammar();
});

document.addEventListener('click', e => {
  const button = e.target.closest('[data-grammar-status]');
  if (!button) return;

  const id = button.dataset.grammarId;
  const status = button.dataset.grammarStatus;

  state.learning = state.learning.filter(x => x !== id);
  state.learned = state.learned.filter(x => x !== id);

  if (status === 'learning') state.learning.push(id);
  if (status === 'mastered') state.learned.push(id);

    save();

  const scrollTop =
    document.querySelector('.grammar-detail')?.scrollTop
    ?? window.scrollY;

  renderGrammar();

  requestAnimationFrame(() => {
    const detail = document.querySelector('.grammar-detail');

    if (detail) {
      detail.scrollTop = scrollTop;
    } else {
      window.scrollTo({
        top: scrollTop,
        left: 0,
        behavior: 'auto'
      });
    }
  });
});

 function renderBookmarks(){const list=words().filter(w=>state.bookmarks.includes(w.id));$('#bookmarkList').innerHTML=list.length?list.map(row).join(''):'<div class="empty-state">သိမ်းထားတဲ့ စာလုံး မရှိသေးပါ။ ဝေါဟာရစာရင်းမှ ☆ ကိုနှိပ်ပြီး သိမ်းနိုင်ပါတယ်။</div>';}
 
function renderStats() {
  const allWords = words();
  const total = allWords.length;

  const learned = state.learned.filter(
    id => allWords.some(w => w.id === id)
  ).length;
   const dashboardLearned = $('#dashboardLearnedWords');
  if (dashboardLearned) {
    dashboardLearned.textContent = learned;
  }

  const percent = total
    ? Math.round(learned / total * 100)
    : 0;

  const progressElement = $('#progressPercent');

  if (progressElement) {
    progressElement.textContent = percent + '%';
  }
 const progressBar = $('#overallProgressBar');

if (progressBar) {
  progressBar.style.width = percent + '%';
}

  const progressGrid = $('#levelProgressGrid');

  if (progressGrid) {
    const levels = ['N5', 'N4', 'N3', 'N2', 'N1'];

    progressGrid.innerHTML = levels.map(level => {
      const levelWords = allWords.filter(
        w => (w.level || 'N1') === level
      );

      const levelLearned = levelWords.filter(
        w => state.learned.includes(w.id)
      ).length;

      const levelPercent = levelWords.length
        ? Math.round(levelLearned / levelWords.length * 100)
        : 0;

      return `
        <article class="level-progress-card">
          <div class="level-progress-heading">
            <strong>JLPT ${level}</strong>
            <span>${levelPercent}%</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill" style="width:${levelPercent}%"></div>
          </div>
          <small>${levelLearned} / ${levelWords.length} ဝေါဟာရ လေ့လာပြီး</small>
        </article>
      `;
    }).join('');
  }
}

function renderFeatured(){
  const container = $('#featuredWords');
  if (!container) return;

  container.innerHTML = words().slice(0,3).map(w=>`
    <article class="mini-word" data-id="${esc(w.id)}">
      <strong>${esc(w.kanji)}</strong>
      <small>${esc(w.kana)}</small>
      <p>${esc(w.meaning)}</p>
    </article>
  `).join('');
}
 let flashIndex=0,flashShown=false,flashDeck=[];function renderFlash(){flashDeck=words();if(!flashDeck.length)return;flashIndex=Math.min(flashIndex,flashDeck.length-1);const w=flashDeck[flashIndex];$('#flashKanji').textContent=w.kanji;$('#flashAnswer').hidden=!flashShown;$('#flashAnswer').textContent=w.kana+' · '+w.meaning;$('#flashHint').textContent=flashShown?'ဖတ်ပုံနှင့် အဓိပ္ပာယ်':'အဖြေကို စဉ်းစားပြီး ကတ်ကိုနှိပ်ပါ';$('#flashPosition').textContent=(flashIndex+1)+' / '+flashDeck.length;}
 let quizIndex=0,quizDeck=[],quizLocked=false,quizScore=0,quizWrong=[];function startQuiz(){
  quizDeck=[...words()].sort(()=>Math.random()-.5);
  quizIndex=0;
  quizScore=0;
  quizWrong=[];
  const retryBtn=$('#retryWrongQuiz');
  if(retryBtn)retryBtn.hidden=true;
  showQuiz();
}
function startWrongQuiz(){
  if(!quizWrong.length)return;
  quizDeck=[...quizWrong].sort(()=>Math.random()-.5);
  quizIndex=0;
  quizScore=0;
  quizWrong=[];

  $('#nextQuiz').onclick=()=>{
    if(quizIndex<quizDeck.length-1){
      quizIndex++;
      showQuiz();
    }else{
      $('#quizKanji').textContent='ပြီးဆုံးပါပြီ';
      $('#quizKana').textContent=`သင့်ရလဒ် ${quizScore} / ${quizDeck.length}`;
      $('#quizOptions').innerHTML='';
      $('#quizFeedback').textContent='ပြန်လည်လေ့ကျင့်မှု ပြီးဆုံးပါပြီ။';

      $('#nextQuiz').textContent='ထပ်မံစမ်းသပ်ရန်';
      $('#nextQuiz').onclick=startQuiz;
    }
  };

  const retryBtn=$('#retryWrongQuiz');
  if(retryBtn)retryBtn.hidden=true;
  showQuiz();
}
{quizDeck=[...words()].sort(()=>Math.random()-.5);quizIndex=0;quizScore=0;quizWrong=[];showQuiz();}function showQuiz(){if(!quizDeck.length)return;quizLocked=false;const w=quizDeck[quizIndex];$('#quizPosition').textContent=`မေးခွန်း ${quizIndex+1} / ${quizDeck.length}`;$('#quizProgressBar').style.width=(quizIndex/quizDeck.length*100)+'%';$('#quizKanji').textContent=w.kanji;$('#quizKana').textContent=w.kana;$('#quizFeedback').textContent='';$('#nextQuiz').disabled=true;const others=words().filter(x=>x.id!==w.id).sort(()=>Math.random()-.5).slice(0,3);const opts=[w,...others].sort(()=>Math.random()-.5);$('#quizOptions').innerHTML=opts.map(o=>`<button class="quiz-option" data-answer="${esc(o.id)}">${esc(o.meaning)}</button>`).join('');$$('.quiz-option').forEach(b=>b.onclick=()=>{if(quizLocked)return;quizLocked=true;const correct=b.dataset.answer===w.id;if(correct)quizScore++;else quizWrong.push(w);$$('.quiz-option').forEach(x=>{x.disabled=true;if(x.dataset.answer===w.id)x.classList.add('correct');else if(x===b)x.classList.add('wrong');});$('#quizFeedback').textContent=correct?'မှန်ပါတယ်။ ကောင်းပါတယ်!':'မမှန်သေးပါ။ မှန်ကန်တဲ့အဖြေကို အစိမ်းရောင်နဲ့ ပြထားပါတယ်။';$('#nextQuiz').disabled=false;$('#nextQuiz').textContent=quizIndex===quizDeck.length-1?`ရလဒ်ကြည့်ရန် (${quizScore}/${quizDeck.length})`:'နောက်မေးခွန်း →';});}
 $$('.nav-item[data-view]').forEach(b =>
  b.addEventListener('click', () => {
    const target = b.dataset.view;

    if (target === 'vocabulary') {
      isChapterOpen = false;
      renderWords();
    }

    openView(target);
  })
);

 $$('[data-goto]').forEach(b => {
  b.addEventListener('click', () => {
    const target = b.dataset.goto;

  if (target === 'vocabulary') {
  isChapterOpen = false;
  openView('vocabulary');
  renderWords();
}  else {
      openView(target);
    }
  });
});
 $('#mobileMenu').onclick=()=>$('#sidebar').classList.toggle('open');$('#themeToggle').onclick=()=>{state.dark=!state.dark;document.body.classList.toggle('dark',state.dark);save();};if(state.dark)document.body.classList.add('dark');
 document.addEventListener('click', e => {
  const btn = e.target.closest('[data-study-status]');
  if (!btn) return;

  const id = btn.dataset.wordId;
  
  const status = btn.dataset.studyStatus;

  state.learning = state.learning.filter(x => x !== id);
  state.learned = state.learned.filter(x => x !== id);

  if (status === 'learning') state.learning.push(id);
  if (status === 'mastered') state.learned.push(id);

    save();
  renderStats();
  renderWords();
  detail(words().find(w => w.id === id));
});
 document.addEventListener('click',e=>{const bm=e.target.closest('[data-bookmark]');if(bm){e.stopPropagation();const id=bm.dataset.bookmark;state.bookmarks=state.bookmarks.includes(id)?state.bookmarks.filter(x=>x!==id):[...state.bookmarks,id];save();renderWords();renderBookmarks();renderStats();return;}const item=e.target.closest('[data-id]');if(item){const w=words().find(x=>x.id===item.dataset.id);if(w)detail(w);}});
document.addEventListener('click', e => {
  const b = e.target.closest('.modal-close[data-close]');
  if (!b) return;

  const modal = document.getElementById(b.dataset.close);
  if (modal) modal.hidden = true;
}); $$('.modal-backdrop').forEach(m=>m.addEventListener('click',e=>{if(e.target===m)m.hidden=true;}));document.addEventListener('keydown',e=>{if(e.key==='Escape')$$('.modal-backdrop').forEach(m=>m.hidden=true);});
 $('#flashCard').onclick=()=>{flashShown=!flashShown;renderFlash();};$('#flashNext').onclick=()=>{flashIndex=(flashIndex+1)%words().length;flashShown=false;renderFlash();};$('#flashPrev').onclick=()=>{flashIndex=(flashIndex-1+words().length)%words().length;flashShown=false;renderFlash();};$('#flashShuffle').onclick=()=>{flashIndex=Math.floor(Math.random()*words().length);flashShown=false;renderFlash();};$('#nextQuiz').onclick=()=>{
  if(quizIndex<quizDeck.length-1){
    quizIndex++;
    showQuiz();
  }else{
    $('#quizKanji').textContent='ပြီးဆုံးပါပြီ';
    $('#quizKana').textContent=`သင့်ရလဒ် ${quizScore} / ${quizDeck.length}`;
    $('#quizOptions').innerHTML='';

    if(quizWrong.length){
      $('#quizFeedback').textContent='မှားခဲ့သော ဝေါဟာရများ: '+quizWrong.map(w=>w.kanji+'（'+w.kana+'）').join('、');

      const retry=document.createElement('button');
      retry.id='retryWrongQuiz';
      retry.className='quiz-option';
      retry.textContent='မှားခဲ့တာတွေကို ပြန်လေ့ကျင့်ရန်';
      retry.onclick=startWrongQuiz;
      $('#quizOptions').appendChild(retry);
    }else{
      $('#quizFeedback').textContent='အဖြေအားလုံး မှန်ပါတယ်။ အရမ်းကောင်းပါတယ်！';
    }

    $('#nextQuiz').textContent='ထပ်မံစမ်းသပ်ရန်';
    $('#nextQuiz').onclick=startQuiz;
  }
};
 $('#exampleFields').className='example-fields';$('#exampleFields').innerHTML=[1,2,3].map(i=>`<div><input name="jp${i}" required placeholder="${i}. 日本語の例文"><input name="my${i}" required placeholder="${i}. မြန်မာဘာသာပြန်"></div>`).join('');$('#addWordBtn').onclick=()=>$('#addModal').hidden=false;$('#addWordForm').onsubmit=e=>{e.preventDefault();const f=new FormData(e.target),kanji=f.get('kanji').trim();if(words().some(w=>w.kanji===kanji)){alert('ဒီစာလုံး ရှိပြီးသားဖြစ်ပါတယ်။');return;}const item={id:'custom-'+Date.now(),kanji,kana:f.get('kana').trim(),part:f.get('part'),level:'N1',definition:f.get('definition').trim(),meaning:f.get('meaning').trim(),examples:[1,2,3].map(i=>({jp:f.get('jp'+i).trim(),my:f.get('my'+i).trim()})),synonyms:f.get('synonyms').split(/[、,]/).map(x=>x.trim()).filter(Boolean),antonyms:f.get('antonyms').split(/[、,]/).map(x=>x.trim()).filter(Boolean),note:'ကိုယ်တိုင်ထည့်သွင်းထားသော ဝေါဟာရဖြစ်သည်။'};state.custom.push(item);save();e.target.reset();$('#addModal').hidden=true;renderAll();openView('vocabulary');};
 
  // ပင်မစာမျက်နှာ Dashboard ကတ်များကို ချိတ်ဆက်ခြင်း
  const dashboardCards = [
    {
      selector: '#totalCount',
      action: () => {
        openView('vocabulary');
        renderWords();
      }
    },
    {
      selector: '#learnedCount',
      action: () => {
        openView('vocabulary');
        const list = words().filter(w => state.learned.includes(w.id));
        $('#resultCount').textContent = list.length + ' လုံး';
        $('#wordList').innerHTML = list.length
          ? list.map(row).join('')
          : '<div class="empty-state">လေ့လာပြီးသော စာလုံး မရှိသေးပါ။</div>';
      }
    },
    {
      selector: '#savedCount',
      action: () => openView('bookmarks')
    },
    {
      selector: '#progressPercent',
      action: () => {
        openView('vocabulary');
        const list = words().filter(w => state.learned.includes(w.id));
        $('#resultCount').textContent = list.length + ' လုံး';
        $('#wordList').innerHTML = list.length
          ? list.map(row).join('')
          : '<div class="empty-state">လေ့လာပြီးသော စာလုံး မရှိသေးပါ။</div>';
      }
    }
  ];

  dashboardCards.forEach(({selector, action}) => {
    const element = $(selector);
    const card = element?.closest('.stat-card');
    if (!card || card.dataset.clickableBound) return;

    card.dataset.clickableBound = 'true';
    card.style.cursor = 'pointer';
    card.setAttribute('role', 'button');
    card.tabIndex = 0;

    card.addEventListener('click', action);
    card.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        action();
      }
    });
  });


 function renderAll(){
  renderStats();
  renderWords();
  renderBookmarks();
  renderFeatured();
  renderDailyGoal();
  renderRecentLearning();
}
 renderAll();
 setTimeout(() => {
  try {
    const saved = JSON.parse(localStorage.getItem(STORE) || '{}');
    if (Array.isArray(saved.learned)) {
      state.learned = saved.learned;
    }
  } catch (e) {}
  renderStats();
}, 1000);
 window.addEventListener('pageshow', () => {
  renderStats();
});

document.addEventListener('visibilitychange', () => {
  if (!document.hidden) renderStats();
});
  // Dashboard က ဝေါဟာရကတ်များ
  document.querySelectorAll('.mini-word').forEach(card => {
    card.style.cursor = 'pointer';
  });
  // N1 Vocab Studio - Safe Backup Export
  const backupPanel = document.createElement('section');

  backupPanel.className = 'panel';
  backupPanel.style.marginTop = '24px';

  backupPanel.innerHTML = `
    <div class="panel-heading">
      <div>
        <p class="eyebrow">DATA SAFETY</p>
        <h2>Data Backup</h2>
      </div>
    </div>
    <p>ကိုယ်ပိုင်လေ့လာမှု Data များကို JSON ဖိုင်အဖြစ် သိမ်းဆည်းပါ။</p>
    <button id="n1BackupBtn" class="primary-btn">
      Backup JSON Download
    </button>
    <p id="n1BackupStatus" aria-live="polite"></p>
  `;

  $('#view-dashboard').appendChild(backupPanel);

  $('#n1BackupBtn').addEventListener('click', () => {
    try {
      const payload = {
        app: 'N1 Vocab Studio',
        schema_version: 1,
        exported_at: new Date().toISOString(),
        source: {
          storage_key: STORE
        },
        content: {
          base_vocabulary: JSON.parse(JSON.stringify(base))
        },
        user_data: JSON.parse(JSON.stringify(state))
      };

      const json = JSON.stringify(payload, null, 2);

      const blob = new Blob(
        [json],
        { type: 'application/json;charset=utf-8' }
      );

      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');

      link.href = url;
      link.download =
        `n1-vocab-backup-${new Date().toISOString().slice(0, 10)}.json`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      setTimeout(() => URL.revokeObjectURL(url), 3000);

      $('#n1BackupStatus').textContent =
        'Backup ဖိုင် ထုတ်ယူရန် စတင်လိုက်ပါပြီ။';
    } catch (error) {
      $('#n1BackupStatus').textContent =
        'Backup Error: ' + error.message;
    }
  });

  // N1 Vocab Studio - Safe Data Restore
  backupPanel.insertAdjacentHTML('beforeend', `
    <hr>
    <h3>Data Restore</h3>
    <p>အရင်ထုတ်ထားတဲ့ JSON Backup ဖိုင်ကို ပြန်ထည့်နိုင်ပါတယ်။</p>
    <input
      type="file"
      id="n1RestoreFile"
      accept=".json,application/json"
    >
    <button id="n1RestoreBtn" class="primary-btn" disabled>
      Restore Data
    </button>
    <p id="n1RestoreStatus" aria-live="polite"></p>
  `);

  const restoreInput = $('#n1RestoreFile');
  const restoreBtn = $('#n1RestoreBtn');
  const restoreStatus = $('#n1RestoreStatus');

  restoreInput.addEventListener('change', () => {
    restoreBtn.disabled = !restoreInput.files.length;
    restoreStatus.textContent = '';
  });

  restoreBtn.addEventListener('click', async () => {
    const file = restoreInput.files[0];
    if (!file) return;

    restoreBtn.disabled = true;
    restoreStatus.textContent = 'Backup ဖိုင် စစ်ဆေးနေပါတယ်...';

    try {
      const payload = JSON.parse(await file.text());

      if (
        payload.app !== 'N1 Vocab Studio' ||
        payload.schema_version !== 1 ||
        !Array.isArray(payload.content?.base_vocabulary)
      ) {
        throw new Error('Backup ဖိုင် Format မမှန်ပါ။');
      }

      const incoming = payload.user_data;

      if (
        !incoming ||
        !Array.isArray(incoming.bookmarks) ||
        !Array.isArray(incoming.learned) ||
        !Array.isArray(incoming.custom) ||
        typeof incoming.dark !== 'boolean'
      ) {
        throw new Error('User Data Format မမှန်ပါ။');
      }

  
      const ids = new Set(base.map(w => w.id));

      for (const word of incoming.custom) {
        if (
          !word ||
          typeof word.id !== 'string' ||
          !word.id.startsWith('custom-') ||
          ids.has(word.id) ||
          typeof word.kanji !== 'string' ||
          !word.kanji.trim() ||
          typeof word.kana !== 'string' ||
          !word.kana.trim() ||
          typeof word.part !== 'string' ||
          typeof word.definition !== 'string' ||
          typeof word.meaning !== 'string' ||
          !Array.isArray(word.examples) ||
          word.examples.length !== 3 ||
          !word.examples.every(e =>
            e &&
            typeof e.jp === 'string' &&
            e.jp.trim() &&
            typeof e.my === 'string' &&
            e.my.trim()
          ) ||
          !Array.isArray(word.synonyms) ||
          !Array.isArray(word.antonyms) ||
          typeof word.note !== 'string'
        ) {
          throw new Error('Custom Vocabulary Data မမှန်ပါ။');
        
 
        }
        ids.add(word.id);
      }

      if (
        !incoming.bookmarks.every(id => typeof id === 'string') ||
        !incoming.learned.every(id => typeof id === 'string')
      ) {
        throw new Error('Bookmark သို့မဟုတ် Learned Data မမှန်ပါ။');
      }

      if (!confirm(
        'လက်ရှိ Study Data ကို Backup လုပ်ပြီးမှ Restore လုပ်ပါမယ်။ ဆက်လုပ်မလား။'
      )) {
        restoreStatus.textContent = 'Restore ကို ပယ်ဖျက်လိုက်ပါတယ်။';
        return;
      }

      // Restore မလုပ်ခင် လက်ရှိ Data ကို အလိုအလျောက် Backup ထုတ်ခြင်း
      const safetyPayload = {
        app: 'N1 Vocab Studio',
        schema_version: 1,
        exported_at: new Date().toISOString(),
        source: { storage_key: STORE },
        content: {
          base_vocabulary: JSON.parse(JSON.stringify(base))
        },
        user_data: JSON.parse(JSON.stringify(state))
      };

      const blob = new Blob(
        [JSON.stringify(safetyPayload, null, 2)],
        { type: 'application/json;charset=utf-8' }
      );

      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'n1-vocab-before-restore.json';
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 3000);

      const oldState = JSON.parse(JSON.stringify(state));

      try {
        
        state = {
          bookmarks: [...incoming.bookmarks],
          learned: [...incoming.learned],
          custom: JSON.parse(JSON.stringify(incoming.custom)),
          dark: incoming.dark,
          edits: JSON.parse(JSON.stringify(incoming.edits || {}))
        };
        save();
        document.body.classList.toggle('dark', state.dark);
        renderAll();

        restoreStatus.textContent =
          'Restore အောင်မြင်ပါပြီ။ Study Data ပြန်လည်ထည့်သွင်းပြီးပါပြီ။';
      } catch (error) {
        state = oldState;
        save();
        document.body.classList.toggle('dark', state.dark);
        renderAll();
        throw error;
      }

    } catch (error) {
      restoreStatus.textContent =
        'Restore မအောင်မြင်ပါ။ ' + error.message;
    } finally {
      restoreBtn.disabled = !restoreInput.files.length;
    }
  });


  // N1 Vocab Studio - Custom Vocabulary Edit / Delete
  // N1 Vocab Studio - Base and Custom Vocabulary Editing
  let editingCustomId = null;
  let editingBaseId = null;

  const customForm = $('#addWordForm');
  const customFormTitle = $('#addTitle');
  const customSubmit = customForm.querySelector('[type="submit"]');

  $('#addWordBtn').addEventListener('click', () => {
    editingCustomId = null;
    editingBaseId = null;
    customForm.reset();
    customFormTitle.textContent = 'စာလုံးအသစ် ထည့်ရန်';
    customSubmit.textContent = 'သိမ်းဆည်းရန်';
  });

  customForm.onsubmit = e => {
    e.preventDefault();

    const f = new FormData(customForm);
    const kanji = f.get('kanji').trim();

    const oldWord = editingCustomId
      ? state.custom.find(w => w.id === editingCustomId)
      : editingBaseId
        ? base.find(w => w.id === editingBaseId)
        : null;

    if ((editingCustomId || editingBaseId) && !oldWord) {
      alert('ပြင်ဆင်မည့် ဝေါဟာရကို မတွေ့ပါ။');
      return;
    }

    const duplicate = words().some(w =>
      w.kanji === kanji &&
      w.id !== editingCustomId &&
      w.id !== editingBaseId
    );

    if (duplicate) {
      alert('ဒီစာလုံး ရှိပြီးသားဖြစ်ပါတယ်။');
      return;
    }

    const updatedWord = {
      kanji,
      kana: f.get('kana').trim(),
      part: f.get('part'),
      definition: f.get('definition').trim(),
      meaning: f.get('meaning').trim(),
      examples: [1, 2, 3].map(i => ({
        jp: f.get('jp' + i).trim(),
        my: f.get('my' + i).trim()
      })),
      synonyms: f.get('synonyms').split(/[、,]/)
        .map(x => x.trim()).filter(Boolean),
      antonyms: f.get('antonyms').split(/[、,]/)
        .map(x => x.trim()).filter(Boolean),
      note: oldWord?.note || ''
    };

    if (editingBaseId) {
      state.edits[editingBaseId] = updatedWord;
    } else if (editingCustomId) {
      const index = state.custom.findIndex(
        w => w.id === editingCustomId
      );
      state.custom[index] = {
        ...oldWord,
        ...updatedWord,
        id: editingCustomId
      };
    } else {
      state.custom.push({
        ...updatedWord,
        id: 'custom-' + Date.now(),
        level: f.get('level'),
        note: 'ကိုယ်တိုင်ထည့်သွင်းထားသော ဝေါဟာရဖြစ်သည်။'
      });
    }

    save();
    editingCustomId = null;
    editingBaseId = null;
    customForm.reset();
    $('#addModal').hidden = true;
    customFormTitle.textContent = 'စာလုံးအသစ် ထည့်ရန်';
    customSubmit.textContent = 'သိမ်းဆည်းရန်';
    renderAll();
    openView('vocabulary');
  };

  const detailObserver = new MutationObserver(() => {
    const kanji = $('#detailKanji')?.textContent;
    const kana = $('.detail-kana')?.textContent;

    const word = state.custom.find(w =>
      w.kanji === kanji && w.kana === kana
    );

    const actions = $('.detail-actions');

    if (!word || !actions || $('#editCustomWord')) return;

    actions.style.flexWrap = 'wrap';

    const editButton = document.createElement('button');
    editButton.type = 'button';
    editButton.id = 'editCustomWord';
    editButton.className = 'secondary-btn';
    editButton.textContent = 'ပြင်ဆင်ရန်';

    const deleteButton = document.createElement('button');
    deleteButton.type = 'button';
    deleteButton.id = 'deleteCustomWord';
    deleteButton.className = 'secondary-btn';
    deleteButton.textContent = 'ဖျက်ရန်';

    actions.append(editButton, deleteButton);

    editButton.addEventListener('click', () => {
      editingCustomId = word.id;

      customForm.elements.kanji.value = word.kanji;
      customForm.elements.kana.value = word.kana;
      customForm.elements.part.value = word.part;
      customForm.elements.definition.value = word.definition;
      customForm.elements.meaning.value = word.meaning;

      word.examples.forEach((example, i) => {
        customForm.elements['jp' + (i + 1)].value = example.jp;
        customForm.elements['my' + (i + 1)].value = example.my;
      });

      customForm.elements.synonyms.value =
        (word.synonyms || []).join('、');

      customForm.elements.antonyms.value =
        (word.antonyms || []).join('、');

      customFormTitle.textContent = 'ကိုယ်ပိုင်ဝေါဟာရ ပြင်ဆင်ရန်';
      customSubmit.textContent = 'ပြင်ဆင်မှု သိမ်းဆည်းရန်';

      $('#detailModal').hidden = true;
      $('#addModal').hidden = false;
    });

    deleteButton.addEventListener('click', () => {
      if (!confirm('ဒီကိုယ်ပိုင်ဝေါဟာရကို ဖျက်မှာ သေချာပါသလား။')) {
        return;
      }

      state.custom = state.custom.filter(w => w.id !== word.id);
      state.bookmarks = state.bookmarks.filter(id => id !== word.id);
      state.learned = state.learned.filter(id => id !== word.id);

      save();
      $('#detailModal').hidden = true;
      renderAll();
    });
  });

  detailObserver.observe($('#detailContent'), {
    childList: true,
    subtree: true
  });
  // N1 Vocab Studio - Built-in Vocabulary Edit / Restore
  const baseDetailObserver = new MutationObserver(() => {
    const id = $('#detailContent')?.dataset.wordId;
    const original = base.find(w => w.id === id);
    const actions = $('.detail-actions');

    if (!original || !actions || $('#editBaseWord')) return;

    actions.style.flexWrap = 'wrap';

    const editButton = document.createElement('button');
    editButton.type = 'button';
    editButton.id = 'editBaseWord';
    editButton.className = 'secondary-btn';
    editButton.textContent = 'ပြင်ဆင်ရန်';

    actions.appendChild(editButton);

    if (state.edits[id]) {
      const restoreButton = document.createElement('button');
      restoreButton.type = 'button';
      restoreButton.id = 'restoreBaseWord';
      restoreButton.className = 'secondary-btn';
      restoreButton.textContent = 'မူလအတိုင်း ပြန်ထားရန်';
      actions.appendChild(restoreButton);

      restoreButton.addEventListener('click', () => {
        if (!confirm('ဒီဝေါဟာရကို မူလအတိုင်း ပြန်ထားမှာ သေချာပါသလား။')) return;

        delete state.edits[id];
        save();
        renderAll();
        detail(base.find(w => w.id === id));
      });
    }

    editButton.addEventListener('click', () => {
      const word = words().find(w => w.id === id);
      if (!word) return;

      editingCustomId = null;
      editingBaseId = id;

      customForm.elements.kanji.value = word.kanji;
      customForm.elements.kana.value = word.kana;
      customForm.elements.part.value = word.part;
      customForm.elements.definition.value = word.definition;
      customForm.elements.meaning.value = word.meaning;

      word.examples.forEach((example, i) => {
        customForm.elements['jp' + (i + 1)].value = example.jp;
        customForm.elements['my' + (i + 1)].value = example.my;
      });

      customForm.elements.synonyms.value =
        (word.synonyms || []).join('、');
      customForm.elements.antonyms.value =
        (word.antonyms || []).join('、');

      customFormTitle.textContent = 'မူလဝေါဟာရ ပြင်ဆင်ရန်';
      customSubmit.textContent = 'ပြင်ဆင်မှု သိမ်းဆည်းရန်';

      $('#detailModal').hidden = true;
      $('#addModal').hidden = false;
    });
  });

  baseDetailObserver.observe($('#detailContent'), {
    childList: true,
    subtree: true
  });
})();
