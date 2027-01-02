(() => {
 const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
 const STORE='n1-vocab-studio-v1'; let state={bookmarks:[],learned:[],custom:[],dark:false};
 try{state={...state,...JSON.parse(localStorage.getItem(STORE)||'{}')}}catch(e){}
   state.edits ||= {};

if (!Array.isArray(state.bookmarks)) state.bookmarks = [];
if (!Array.isArray(state.learned)) state.learned = [];
if (!Array.isArray(state.learning)) state.learning = [];

if (!Array.isArray(state.custom)) {
  const savedCustom = state.custom;
  state.custom = savedCustom && typeof savedCustom === 'object'
    ? (savedCustom.kanji
        ? [savedCustom]
        : Object.values(savedCustom).filter(item => item && typeof item === 'object'))
    : [];
}

const base=window.N1_VOCABULARY||[];
 console.log('Business words:', base.filter(w=>w.category==='business'));
  const words=()=>[...base.map(w=>({...w,...(state.edits[w.id]||{})})),...(Array.isArray(state.custom)?state.custom:(state.custom?.kanji?[state.custom]:Object.values(state.custom||{}).filter(w=>w&&typeof w==='object')))];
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

// ==========================================
// JLPT N1 SENTENCE COMPLETION QUESTION POOL
// 100 Questions | Revised Quality Version
// ==========================================

window.N1_SENTENCE_COMPLETION_POOL = [
  // CHAPTER 1 — 逆接・譲歩

  {
    id:"SC001",
    question:"周囲から強く反対されていた（　）、彼は自らの信念を最後まで貫いた。",
    options:["～ながらも","～ものを","～ところを","～とはいえ"],
    answer:0,
    explanation:"反対されている状態でも信念を貫いたことを表す。"
  },
  {
    id:"SC002",
    question:"彼は経験豊富な専門家だ（　）、今回の判断が必ず正しいとは限らない。",
    options:["～といえども","～とはいえ","～ものを","～と思いきや"],
    answer:1,
    explanation:"専門家であることを認めたうえで、別の事実を述べる表現。"
  },
  {
    id:"SC003",
    question:"どれほど権威のある研究者（　）、証拠を示さずに結論を出すことは許されない。",
    options:["～とはいえ","～ながらも","～といえども","～ならいざしらず"],
    answer:2,
    explanation:"どのような立場の人であっても例外ではないことを表す。"
  },
  {
    id:"SC004",
    question:"事前に一言知らせてくれれば、こちらも必要な準備ができた（　）。",
    options:["～とはいえ","～ところを","～ながらも","～ものを"],
    answer:3,
    explanation:"実際にはそうしなかったことへの残念な気持ちを表す。"
  },
  {
    id:"SC005",
    question:"ご多忙の（　）、遠方からお越しいただき、誠にありがとうございます。",
    options:["～ところを","～ものを","～とはいえ","～をよそに"],
    answer:0,
    explanation:"忙しい状況の中で来てくれたことへの丁寧な感謝表現。"
  },
  {
    id:"SC006",
    question:"交渉は決裂するものと思われていた（　）、双方が予想外の妥協案を受け入れた。",
    options:["～ものを","～と思いきや","～とはいえ","～ながらも"],
    answer:1,
    explanation:"そうなると予想されていたのに、実際は違ったことを表す。"
  },
  {
    id:"SC007",
    question:"彼女は度重なる失敗（　）、研究を続け、ついに画期的な成果を上げた。",
    options:["～をよそに","～に即して","～をものともせず","～にとどまらず"],
    answer:2,
    explanation:"困難や障害を問題にせず、行動を続けたことを表す。"
  },
  {
    id:"SC008",
    question:"住民の切実な訴え（　）、行政は十分な説明をしないまま計画を強行した。",
    options:["～をものともせず","～に即して","～ならいざしらず","～をよそに"],
    answer:3,
    explanation:"訴えを顧みずに行動したことを表す。"
  },
  {
    id:"SC009",
    question:"法律の専門家（　）、一般の市民がこの条文を正確に理解するのは難しいだろう。",
    options:["～ならいざしらず","～といえども","～をものともせず","～とはいえ"],
    answer:0,
    explanation:"専門家なら別だが、それ以外の場合は事情が異なるという対比。"
  },
  {
    id:"SC010",
    question:"全員が期限内に提出したが、彼（　）、締め切りを三日も過ぎてから提出した。",
    options:["～をよそに","～に至っては","～ながらも","～ものを"],
    answer:1,
    explanation:"他の人と比べて、その人の場合は特に際立っていることを示す。"
  },

  // CHAPTER 2 — 限定・強調

  {
    id:"SC011",
    question:"この技術は医療分野（　）、災害対策や環境保全にも応用されている。",
    options:["～はおろか","～もさることながら","～にとどまらず","～をおいて"],
    answer:2,
    explanation:"一つの範囲だけに限らず、さらに広い範囲に及ぶことを表す。"
  },
  {
    id:"SC012",
    question:"彼は忙しく、食事をする時間（　）、水を飲む余裕さえなかった。",
    options:["～は言うに及ばず","～に至っては","～もさることながら","～はおろか"],
    answer:3,
    explanation:"程度の高いことはもちろん、基本的なことさえできない状態を表す。"
  },
  {
    id:"SC013",
    question:"このホテルは交通の便（　）、スタッフの対応の良さでも高い評価を得ている。",
    options:["～もさることながら","～にとどまらず","～はおろか","～に至っては"],
    answer:0,
    explanation:"一つの長所も優れているが、別の長所も同様に重要であることを表す。"
  },
  {
    id:"SC014",
    question:"この研究成果は専門家（　）、一般の読者にも広く知られるようになった。",
    options:["～に至っては","～は言うに及ばず","～をおいて","～ならでは"],
    answer:1,
    explanation:"専門家はもちろん、それ以外の人にも及ぶことを表す。"
  },
  {
    id:"SC015",
    question:"この難局を収拾できる人物は、長年現場を指揮してきた彼（　）ほかにいない。",
    options:["～に足る","～に即して","～をおいて","～に堪える"],
    answer:2,
    explanation:"彼以外には適任者がいないという強い限定。"
  },
  {
    id:"SC016",
    question:"この地方の気候と風土が生み出した、地元の農家（　）の味わいがある。",
    options:["～に値する","～に難くない","～にあたらない","～ならでは"],
    answer:3,
    explanation:"その人や場所だからこそ実現できる特徴を表す。"
  },
  {
    id:"SC017",
    question:"審査では、一点（　）不正があれば失格となる。",
    options:["～たりとも","～だに","～すら","～からある"],
    answer:0,
    explanation:"ごくわずかな量であっても例外なく認めないことを表す。"
  },
  {
    id:"SC018",
    question:"あの惨事を再び経験することなど、想像する（　）恐ろしい。",
    options:["～すら","～だに","～たりとも","～に至っては"],
    answer:1,
    explanation:"想像するだけでも恐ろしいという意味。"
  },
  {
    id:"SC019",
    question:"地域住民の理解（　）、この長期的な事業の継続は不可能だ。",
    options:["～をよそに","～にとどまらず","～あっての","～ならでは"],
    answer:2,
    explanation:"住民の理解があるからこそ事業が成り立つことを表す。"
  },
  {
    id:"SC020",
    question:"この作品は、単に娯楽として楽しむだけでなく、後世に残す（　）文化的価値を備えている。",
    options:["～に足る","～に堪える","～に難くない","～に値する"],
    answer:3,
    explanation:"後世に残す価値があることを表す。"
  },

  // CHAPTER 3 — 判断・評価

  {
    id:"SC021",
    question:"この報告書は、第三者による厳密な検証にも十分に（　）内容だ。",
    options:["～に堪える","～に足る","～に値する","～にあたらない"],
    answer:0,
    explanation:"厳しい検証を受けても問題のない質を備えている。"
  },
  {
    id:"SC022",
    question:"長年の努力が突然無に帰したのだから、彼が深く落胆したことは想像に（　）。",
    options:["～に足る","～難くない","～に値する","～限りだ"],
    answer:1,
    explanation:"その状況から結果や感情を容易に想像できることを表す。"
  },
  {
    id:"SC023",
    question:"その程度の誤解をいちいち気にして、計画を中止する（　）。",
    options:["～に堪えない","～に値する","～にはあたらない","～に足る"],
    answer:2,
    explanation:"その行動をする必要や理由がないことを表す。"
  },
  {
    id:"SC024",
    question:"今回の改革が成功した最大の理由は、現場の意見を丁寧に取り入れたこと（　）。",
    options:["～に即して","～に値して","～に足る","～にほかならない"],
    answer:3,
    explanation:"理由や本質がまさにそれであることを強調する。"
  },
  {
    id:"SC025",
    question:"十分な証拠がそろっている以上、彼の説明を疑う（　）。",
    options:["～にはあたらない","～に難くない","～に値しない","～に堪えない"],
    answer:0,
    explanation:"疑う必要がないことを表す。"
  },
  {
    id:"SC026",
    question:"災害への備えは、どれほど念入りにしても、しすぎるということはなく、万全を期すに（　）。",
    options:["～に値する","～に越したことはない","～に堪える","～に足る"],
    answer:1,
    explanation:"そうすることが最も望ましいという意味。"
  },
  {
    id:"SC027",
    question:"自分が育ててきた学生が世界的な賞を受賞したことは、指導者として誇らしい（　）。",
    options:["～に難くない","～に値する","～限りだ","～にあたらない"],
    answer:2,
    explanation:"非常に誇らしく感じる気持ちを表す。"
  },
  {
    id:"SC028",
    question:"彼の説明は具体的な証拠に裏付けられており、十分に信用するに（　）。",
    options:["～値する","～堪える","～難くない","～足る"],
    answer:3,
    explanation:"信用するだけの十分な根拠があることを表す。"
  },
  {
    id:"SC029",
    question:"事実を無視した中傷ばかりが並ぶその記事は、読むに（　）内容だった。",
    options:["～堪えない","～足る","～値する","～難くない"],
    answer:0,
    explanation:"ひどすぎて読むことに耐えられないという意味。"
  },
  {
    id:"SC030",
    question:"この記録は、当時の社会状況を知るうえで研究するに（　）貴重な資料だ。",
    options:["～に難くない","～足る","～にあたらない","～にほかならない"],
    answer:1,
    explanation:"研究するだけの十分な価値があることを表す。"
  },

  // CHAPTER 4 — 文脈判断・複合表現

  {
    id:"SC031",
    question:"新しい制度を導入する際には、地域ごとの実情（　）運用方法を決める必要がある。",
    options:["～に越したことはない","～に堪えて","～に即して","～に難くない"],
    answer:2,
    explanation:"実際の状況や基準に合わせて判断することを表す。"
  },
  {
    id:"SC032",
    question:"長年にわたる調査と検証を経たこの結論は、十分に信頼するに（　）。",
    options:["～に難くない","～に堪えない","～にはあたらない","～に足る"],
    answer:3,
    explanation:"信頼するだけの根拠が十分にあることを表す。"
  },
  {
    id:"SC033",
    question:"この舞台は演出だけでなく、俳優の演技も見事で、何度見ても鑑賞に（　）。",
    options:["～堪える","～足る","～値しない","～あたらない"],
    answer:0,
    explanation:"鑑賞する価値が十分にあることを表す。"
  },
  {
    id:"SC034",
    question:"長年支えてくれた恩師への感謝の念に（　）、言葉が見つからない。",
    options:["～値する","～堪えない","～足る","～難くない"],
    answer:1,
    explanation:"感謝の気持ちがあふれて抑えられないことを表す。"
  },
  {
    id:"SC035",
    question:"この問題は一時的な対策で済ませず、社会全体で議論するに（　）重要な課題だ。",
    options:["～にあたらない","～に難くない","～足る","～に越したことはない"],
    answer:2,
    explanation:"議論するだけの価値や重要性があることを表す。"
  },
  {
    id:"SC036",
    question:"彼がその提案を拒否したのは、過去に同様の失敗を経験していたから（　）。",
    options:["～に即して","～に堪えて","～に値して","～にほかならない"],
    answer:3,
    explanation:"拒否した理由がまさにその経験だったと強調する。"
  },
  {
    id:"SC037",
    question:"過去の判例（　）判断を下すことは、法の公平性を保つうえで重要だ。",
    options:["～に即して","～に足る","～に堪える","～に難くない"],
    answer:0,
    explanation:"判例を基準にして、それに沿って判断することを表す。"
  },
  {
    id:"SC038",
    question:"予定どおり完成すると思われていた（　）、最終検査で重大な欠陥が見つかった。",
    options:["～ものを","～と思いきや","～とはいえ","～ながらも"],
    answer:1,
    explanation:"予想していた結果とは異なる展開になったことを表す。"
  },
  {
    id:"SC039",
    question:"彼は専門知識（　）、複雑な問題を整理して伝える能力にも優れている。",
    options:["～はおろか","～に至っては","～もさることながら","～をよそに"],
    answer:2,
    explanation:"専門知識も優れているが、別の長所も同様に評価する表現。"
  },
  {
    id:"SC040",
    question:"提出期限は厳守しなければならず、一秒（　）遅れることは認められない。",
    options:["～だに","～すら","～に至っては","～たりとも"],
    answer:3,
    explanation:"わずかな時間であっても例外なく認めないことを表す。"
  },

  // CHAPTER 5 — 限定・程度・数量

  {
    id:"SC041",
    question:"この発明は国内の産業（　）、海外の技術開発にも大きな影響を与えた。",
    options:["～にとどまらず","～はおろか","～をおいて","～ならでは"],
    answer:0,
    explanation:"影響が一つの範囲だけでなく、さらに広がっている。"
  },
  {
    id:"SC042",
    question:"彼は多忙を極め、休日（　）、平日の夜も休む時間がほとんどない。",
    options:["～は言うに及ばず","～はおろか","～もさることながら","～に至っては"],
    answer:1,
    explanation:"休日だけでなく、平日の夜さえ休めないことを表す。"
  },
  {
    id:"SC043",
    question:"この機械は操作の簡単さ（　）、保守のしやすさでも高く評価されている。",
    options:["～にとどまらず","～に至っては","～もさることながら","～をおいて"],
    answer:2,
    explanation:"一つの長所に加え、別の長所も評価されていることを表す。"
  },
  {
    id:"SC044",
    question:"この規則は管理職（　）、新入社員にも例外なく適用される。",
    options:["～をおいて","～に至っては","～ならでは","～は言うに及ばず"],
    answer:3,
    explanation:"管理職はもちろん、新入社員にも及ぶことを表す。"
  },
  {
    id:"SC045",
    question:"この計画を実行に移せるのは、現場を熟知した彼（　）ほかにいない。",
    options:["～をおいて","～に即して","～に堪える","～に足る"],
    answer:0,
    explanation:"彼以外には適任者がいないことを表す。"
  },
  {
    id:"SC046",
    question:"この陶器には、何代にもわたり技を受け継いできた職人（　）の繊細さがある。",
    options:["～に足る","～ならでは","～に値する","～に難くない"],
    answer:1,
    explanation:"その職人だからこそ表現できる特徴を表す。"
  },
  {
    id:"SC047",
    question:"利用者からの信頼（　）、このサービスが長年支持されることはなかっただろう。",
    options:["～をよそに","～にとどまらず","～あっての","～に至っては"],
    answer:2,
    explanation:"利用者の信頼があるからこそ成り立つことを表す。"
  },
  {
    id:"SC048",
    question:"突然の知らせに動揺し、彼は自分の名前を書くこと（　）できなかった。",
    options:["～だに","～たりとも","～に至っては","～すら"],
    answer:3,
    explanation:"簡単な行動でさえできなかったことを表す。"
  },
  {
    id:"SC049",
    question:"この絵画は、専門家の評価によれば一億円（　）価値があるという。",
    options:["～からする","～からある","～からの","～に至っては"],
    answer:0,
    explanation:"高額な値段を表す場合は「～からする」を使う。"
  },
  {
    id:"SC050",
    question:"その倉庫には、十トン（　）大型の機械が保管されている。",
    options:["～からする","～からある","～からの","～たりとも"],
    answer:1,
    explanation:"重量や大きさが相当な量に達することを表す。"
  },

  // CHAPTER 6 — 価格・数量・評価

  {
    id:"SC051",
    question:"今回の採用試験には、全国から五千人（　）応募が寄せられた。",
    options:["～からある","～からする","～からの","～に至っては"],
    answer:2,
    explanation:"人数を伴って、その人数に相当する応募があったことを表す。"
  },
  {
    id:"SC052",
    question:"この記録映画は、当時の社会を正確に描いており、資料として見るに（　）。",
    options:["～値しない","～難くない","～にあたらない","～堪える"],
    answer:3,
    explanation:"資料として見る価値が十分にあることを表す。"
  },
  {
    id:"SC053",
    question:"彼の証言は複数の記録とも一致しており、十分に信用するに（　）。",
    options:["～足る","～堪えない","～難くない","～あたらない"],
    answer:0,
    explanation:"信用するだけの根拠が十分にあることを表す。"
  },
  {
    id:"SC054",
    question:"長年の支援に対する感謝の念に（　）、彼は何度も頭を下げた。",
    options:["～値する","～堪えない","～足る","～難くない"],
    answer:1,
    explanation:"感謝の気持ちがあふれていることを表す。"
  },
  {
    id:"SC055",
    question:"その研究は従来の理論を覆す可能性があり、学術的に高く評価するに（　）。",
    options:["～難くない","～あたらない","～値する","～堪えない"],
    answer:2,
    explanation:"高く評価するだけの価値があることを表す。"
  },
  {
    id:"SC056",
    question:"彼の提案は、長年の現場経験から導き出された結論（　）。",
    options:["～に即して","～に足る","～に堪える","～にほかならない"],
    answer:3,
    explanation:"提案の本質がまさにその結論であることを強調する。"
  },
  {
    id:"SC057",
    question:"一律の基準を押しつけるのではなく、地域の実情（　）制度を設計すべきだ。",
    options:["～に即して","～に値して","～に堪えて","～に難くなく"],
    answer:0,
    explanation:"地域の実際の状況に合わせて制度を設計することを表す。"
  },
  {
    id:"SC058",
    question:"長年築いてきた信用を一度の失敗で失うことを恐れるのも、理解に（　）。",
    options:["～足る","～難くない","～値する","～あたらない"],
    answer:1,
    explanation:"その気持ちを理解するのは難しくないという意味。"
  },
  {
    id:"SC059",
    question:"教え子が困難を乗り越えて独立したことは、教師として喜ばしい（　）。",
    options:["～に足る","～に難くない","～限りだ","～に堪えない"],
    answer:2,
    explanation:"非常に喜ばしいという感情を表す。"
  },
  {
    id:"SC060",
    question:"もっと早く危険を察知していれば、被害を防ぐこともできた（　）。",
    options:["～にほかならない","～に足る","～に即して","～ものを"],
    answer:3,
    explanation:"実際にはできなかったことへの後悔を表す。"
  },

  // CHAPTER 7 — 逆接・予想外の展開

  {
    id:"SC061",
    question:"そのような危険な場所に再び足を踏み入れることなど、考える（　）恐ろしい。",
    options:["～だに","～すら","～たりとも","～に至っては"],
    answer:0,
    explanation:"考えるだけでも恐ろしいという意味。"
  },
  {
    id:"SC062",
    question:"兄は慎重に資料を確認していたが、弟（　）、説明書すら読まずに作業を始めた。",
    options:["～はおろか","～に至っては","～もさることながら","～あっての"],
    answer:1,
    explanation:"弟の場合は特に際立って異なる状況であることを示す。"
  },
  {
    id:"SC063",
    question:"この規定では、提出期限を一秒（　）過ぎることも認められない。",
    options:["～すら","～だに","～に至っては","～たりとも"],
    answer:3,
    explanation:"一秒でさえ例外として認めないことを表す。"
  },
  {
    id:"SC064",
    question:"事前に十分な説明をしておけば、今回のような混乱は避けられた（　）。",
    options:["～ものを","～に即して","～に足る","～限りだ"],
    answer:0,
    explanation:"そうしていれば避けられたのに、という後悔を表す。"
  },
  {
    id:"SC065",
    question:"お急ぎの（　）、最後まで丁寧にご説明いただき、ありがとうございました。",
    options:["～ものを","～ところを","～とはいえ","～をよそに"],
    answer:1,
    explanation:"急いでいる状況なのに対応してくれたことへの感謝表現。"
  },
  {
    id:"SC066",
    question:"新制度は混乱を招くと予想されていた（　）、実際には大きな問題もなく定着した。",
    options:["～ものを","～とはいえ","～と思いきや","～ながらも"],
    answer:2,
    explanation:"予想とは異なる結果になったことを表す。"
  },
  {
    id:"SC067",
    question:"彼は周囲の反対（　）、海外での事業展開を強行した。",
    options:["～をよそに","～ならいざしらず","～とはいえ","～をものともせず"],
    answer:3,
    explanation:"反対を困難として受け止めず、行動を続けたことを表す。"
  },
  {
    id:"SC068",
    question:"予算が大幅に削減されてい（　）、研究チームは工夫を重ねて成果を上げた。",
    options:["～ながらも","～とはいえ","～ものを","～ところを"],
    answer:0,
    explanation:"不利な状態であるにもかかわらず、成果を上げたことを表す。"
  },
  {
    id:"SC069",
    question:"どれほど優れた技術者（　）、人命に関わる判断を独断で下すべきではない。",
    options:["～とはいえ","～といえども","～ならいざしらず","～と思いきや"],
    answer:1,
    explanation:"どのような立場や能力の人であっても例外ではないことを表す。"
  },
  {
    id:"SC070",
    question:"会社側は住民の抗議（　）、安全対策を見直すことなく工事を続けた。",
    options:["～をものともせず","～に即して","～にとどまらず","～をよそに"],
    answer:3,
    explanation:"抗議を顧みずに工事を進めたことを表す。"
  },

  // CHAPTER 8 — 文脈の精密判断

  {
    id:"SC071",
    question:"被災者の不安の声（　）、行政は復旧計画を一方的に発表した。",
    options:["～をよそに","～をものともせず","～ならいざしらず","～あっての"],
    answer:0,
    explanation:"不安の声を顧みずに行動したことを表す。"
  },
  {
    id:"SC072",
    question:"ほとんどの参加者が時間どおりに到着したが、彼（　）、開始から二時間も遅れて現れた。",
    options:["～はおろか","～に至っては","～もさることながら","～にとどまらず"],
    answer:1,
    explanation:"他の人と比べて、彼の場合は特に際立っていることを表す。"
  },
  {
    id:"SC073",
    question:"彼は多忙で、旅行（　）、近所の店に買い物に行く時間さえない。",
    options:["～に至っては","～は言うに及ばず","～もさることながら","～はおろか"],
    answer:3,
    explanation:"旅行どころか、近所への買い物さえできないことを表す。"
  },
  {
    id:"SC074",
    question:"この家具には、熟練した職人（　）の細やかな仕上げが施されている。",
    options:["～ならでは","～に足る","～に即して","～に難くない"],
    answer:0,
    explanation:"熟練した職人だからこそできる仕上げを表す。"
  },
  {
    id:"SC075",
    question:"この講演会は専門家（　）、一般の市民にも公開されている。",
    options:["～をおいて","～は言うに及ばず","～だに","～に至っては"],
    answer:1,
    explanation:"専門家はもちろん、一般市民にも公開されていることを表す。"
  },
  {
    id:"SC076",
    question:"今回の調査結果には、今後の政策を根本から見直すに（　）重要な情報が含まれている。",
    options:["～難くない","～堪えない","～値する","～あたらない"],
    answer:2,
    explanation:"政策を見直すだけの価値があることを表す。"
  },
  {
    id:"SC077",
    question:"長年にわたって誠実に仕事をしてきた彼は、責任者として信頼するに（　）人物だ。",
    options:["～堪えない","～難くない","～値しない","～足る"],
    answer:3,
    explanation:"信頼するだけの十分な根拠があることを表す。"
  },
  {
    id:"SC078",
    question:"根拠のない情報を断定的に並べたその記事は、読むに（　）内容だった。",
    options:["～堪えない","～足る","～値する","～難くない"],
    answer:0,
    explanation:"読むことに耐えられないほどひどい内容を表す。"
  },
  {
    id:"SC079",
    question:"長年の努力が認められ、彼が念願の地位に就いたことは、私にとってもうれしい（　）。",
    options:["～に難くない","～限りだ","～に足る","～にあたらない"],
    answer:1,
    explanation:"非常にうれしいという強い感情を表す。"
  },
  {
    id:"SC080",
    question:"必要な検査はすべて終わっているのだから、今さら結果を心配する（　）。",
    options:["～に値する","～に堪える","～にはあたらない","～に難くない"],
    answer:2,
    explanation:"心配する必要はないことを表す。"
  },

  // CHAPTER 9 — 複合文法・応用

  {
    id:"SC081",
    question:"厳しい批判を受け（　）、彼は自らの研究方針を変えようとはしなかった。",
    options:["～ながらも","～ものを","～と思いきや","～ところを"],
    answer:0,
    explanation:"批判を受けている状態でも方針を変えなかったことを表す。"
  },
  {
    id:"SC082",
    question:"どれほど社会的地位の高い人物（　）、法の下では平等である。",
    options:["～とはいえ","～といえども","～をよそに","～ならいざしらず"],
    answer:1,
    explanation:"どのような人物であっても例外ではないことを表す。"
  },
  {
    id:"SC083",
    question:"この地域の伝統文化は、地元住民の長年にわたる努力（　）守られてきたものだ。",
    options:["～をよそに","～に至っては","～あっての","～にとどまらず"],
    answer:2,
    explanation:"住民の努力があるからこそ文化が守られてきたことを表す。"
  },
  {
    id:"SC084",
    question:"その橋の建設には、百トン（　）鋼材が使用された。",
    options:["～からする","～からの","～に至っては","～からある"],
    answer:3,
    explanation:"相当な重量や数量があることを表す。"
  },
  {
    id:"SC085",
    question:"この競売に出された絵画は、最低でも数億円（　）作品だといわれている。",
    options:["～からする","～からある","～からの","～にとどまらず"],
    answer:0,
    explanation:"高額な値段を表す「～からする」の用法。"
  },
  {
    id:"SC086",
    question:"この大学の入学試験には、海外からも二千人（　）受験者が集まった。",
    options:["～からある","～からの","～からする","～たりとも"],
    answer:1,
    explanation:"人数を伴い、その人数に相当する人々を表す。"
  },
  {
    id:"SC087",
    question:"彼は突然の訃報に言葉を失い、返事をすること（　）できなかった。",
    options:["～だに","～に至っては","～すら","～からある"],
    answer:2,
    explanation:"返事をするという基本的なことさえできなかったことを表す。"
  },
  {
    id:"SC088",
    question:"自分がこのような大役を任されるとは、夢にも（　）。",
    options:["～に足る","～に値する","～に堪える","～思わなかった"],
    answer:3,
    explanation:"そのようなことは全く予想していなかったという慣用表現。"
  },
  {
    id:"SC089",
    question:"どれほど不利な条件を突きつけられても、彼は一歩（　）譲ろうとしなかった。",
    options:["～たりとも","～だに","～すら","～に至っては"],
    answer:0,
    explanation:"わずかな一歩でさえ譲らないという強い否定を表す。"
  },
  {
    id:"SC090",
    question:"この難題を解決できる人材は、彼（　）ほかに見当たらない。",
    options:["～に即して","～をおいて","～に足る","～に堪える"],
    answer:1,
    explanation:"彼以外には適任者がいないことを表す。"
  },

  // CHAPTER 10 — 総合応用

  {
    id:"SC091",
    question:"この工芸品には、長年技を磨いてきた職人（　）の独創性が表れている。",
    options:["～に値する","～に難くない","～ならでは","～にあたらない"],
    answer:2,
    explanation:"その職人だからこそ生み出せる特徴を表す。"
  },
  {
    id:"SC092",
    question:"彼は仕事に追われ、旅行（　）、休日に家族と食事をする時間さえない。",
    options:["～に至っては","～もさることながら","～は言うに及ばず","～はおろか"],
    answer:3,
    explanation:"旅行どころか、基本的な家族との時間さえないことを表す。"
  },
  {
    id:"SC093",
    question:"この資料は、今後の研究方針を検討するうえで十分に論じるに（　）内容を含んでいる。",
    options:["～堪える","～難くない","～あたらない","～にほかならない"],
    answer:0,
    explanation:"議論するだけの価値が十分にあることを表す。"
  },
  {
    id:"SC094",
    question:"突然住む場所を失った人々が、どれほど不安を感じるかは想像に（　）。",
    options:["～足る","～難くない","～値する","～堪えない"],
    answer:1,
    explanation:"その不安の大きさは容易に想像できることを表す。"
  },
  {
    id:"SC095",
    question:"彼の長年にわたる社会貢献活動は、後世に伝えるに（　）価値がある。",
    options:["～難くない","～あたらない","～値する","～堪えない"],
    answer:2,
    explanation:"後世に伝える価値があることを表す。"
  },
  {
    id:"SC096",
    question:"海外で長期間働く予定があるなら、現地の法律を理解しておくに（　）。",
    options:["～堪えない","～値しない","～あたらない","～越したことはない"],
    answer:3,
    explanation:"理解しておけば、より望ましいという意味。"
  },
  {
    id:"SC097",
    question:"長年の研究が実を結び、ついに新しい治療法が確立されたことは喜ばしい（　）。",
    options:["～限りだ","～に難くない","～にあたらない","～に足る"],
    answer:0,
    explanation:"非常に喜ばしいという強い感情を表す。"
  },
  {
    id:"SC098",
    question:"彼女は資金不足や度重なる失敗（　）、研究を続け、ついに目標を達成した。",
    options:["～をよそに","～をものともせず","～に即して","～にとどまらず"],
    answer:1,
    explanation:"資金不足や失敗を障害とせず、努力を続けたことを表す。"
  },
  {
    id:"SC099",
    question:"この地域は年間を通じて温暖だ（　）、冬には積雪を記録することもある。",
    options:["～ながらも","～ものを","～とはいえ","～と思いきや"],
    answer:2,
    explanation:"温暖であることを認めたうえで、例外的な事実を述べる。"
  },
  {
    id:"SC100",
    question:"事前に避難経路を周知しておけば、人的被害を最小限に抑えられた（　）。",
    options:["～にほかならない","～に即して","～に値する","～ものを"],
    answer:3,
    explanation:"事前に周知していれば被害を抑えられたのに、という後悔を表す。"
  }
];
// Practice Test Subject → Chapter → Exercise Types
$('#view-practice-subject')?.addEventListener('click', e => {
  const button = e.target.closest('[data-practice-subject]');
  if (!button) return;

  if (button.dataset.practiceSubject !== 'grammar') return;
 if (selectedPracticeLevel !== 'N1') {
  alert(
    `${selectedPracticeLevel} Grammar Practice မေးခွန်းများ မရှိသေးပါ။`
  );
  return;
}

  const grid = $('#practiceChapterGrid');
  if (!grid) return;

  const title = $('#practiceChapterTitle');
  const level = $('#practiceChapterLevel');
  const subject = $('#practiceChapterSubject');
  const count = $('#practiceChapterCount');

  if (title) title.textContent = 'Practice Chapter';
  if (level) level.textContent = selectedPracticeLevel;
  if (subject) subject.textContent = 'Grammar';
  if (count) count.textContent = '6 Chapters';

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

$('#practiceChapterGrid')?.addEventListener('click', e => {
  const button = e.target.closest('[data-practice-chapter]');
  if (!button) return;

  const chapter = Number(button.dataset.practiceChapter);
  const list = $('#practiceTypeList');

  if (!list) return;

  const title = $('#practiceTypeTitle');
  const level = $('#practiceTypeLevel');

  if (title) title.textContent = `Practice Chapter ${chapter}`;
  if (level) level.textContent = selectedPracticeLevel;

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


// ==============================
// SENTENCE COMPLETION — RANDOM 20
// ==============================


let practiceQuestions = [];
let currentPracticeQuestion = 0;
let practiceAnswers = [];
let currentPracticeType = 'completion';

$('#practiceTypeList')?.addEventListener('click', e => {
  const button = e.target.closest('[data-practice-type]');
  if (!button) return;
  const type = button.dataset.practiceType;
  if (!['completion', 'selection', 'arrangement'].includes(type)) {
    return;
  }
  currentPracticeType = type;
  if (type === 'arrangement') {
    if (selectedPracticeLevel !== 'N1') {
      alert('N1 Sentence Arrangement မေးခွန်းများသာ ရရှိနိုင်ပါသည်။');
      return;
    }
    const pool = window.N1_STAR_POOL || [];
    if (pool.length < 20) {
      alert('Sentence Arrangement မေးခွန်း 20 ခု မပြည့်သေးပါ။');
      return;
    }
    const shuffled = [...pool];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    practiceQuestions = shuffled.slice(0, 20);
  }
  else if (type === 'completion') {
    const chapter = Number(
      $('#practiceTypeTitle')?.textContent.match(/\d+/)?.[0] || 1
    );
    const pool = window.N1_SENTENCE_COMPLETION_POOL || [];
    const start = (chapter - 1) * 20;
    const chapterPool = pool.slice(start, start + 20);
    if (chapterPool.length < 20) {
      alert('ဒီ Chapter အတွက် မေးခွန်း 20 ခု မပြည့်သေးပါ။');
      return;
    }
    practiceQuestions = [...chapterPool];
    for (let i = practiceQuestions.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [practiceQuestions[i], practiceQuestions[j]] =
        [practiceQuestions[j], practiceQuestions[i]];
    }
  }
  else {
    const pool = window.N1_GRAMMAR_SELECTION_POOL || [];
    if (pool.length < 20) {
      alert('Grammar Selection မေးခွန်း 100 ခုကို အရင်ထည့်သွင်းပါ။');
      return;
    }
    const shuffled = [...pool];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    practiceQuestions = shuffled.slice(0, 20);
  }
  currentPracticeQuestion = 0;
  practiceAnswers = Array(20).fill(null);
  renderPracticeQuestion();
  openView('practice-question');
});


function renderPracticeQuestion() {
  const question = practiceQuestions[currentPracticeQuestion];
  if (!question) return;
  const isArrangement = currentPracticeType === 'arrangement';
  $('#practiceQuestionTitle').textContent =
    isArrangement ? 'Sentence Arrangement' :
    currentPracticeType === 'selection' ? 'Grammar Selection' :
    'Sentence Completion';
  $('#practiceQuestionSubtitle').textContent =
    isArrangement
      ? 'စာကြောင်းအစိတ်အပိုင်းများကို မှန်ကန်သောအစီအစဉ်အတိုင်း ရွေးချယ်ပါ။'
      : 'အဖြေမှန်ကို ရွေးချယ်ပါ။';
  $('#practiceQuestionLevel').textContent = selectedPracticeLevel;
  $('#practiceQuestionProgress').textContent =
    `${currentPracticeQuestion + 1}/20`;
  const answeredCount =
    practiceAnswers.filter(a => a !== null).length;
  $('#practiceQuestionAnswered').textContent =
    `${answeredCount} Answered`;
  $('#practiceQuestionProgressFill').style.width =
    `${answeredCount / 20 * 100}%`;
  if (isArrangement) {
    const selected = Array.isArray(
      practiceAnswers[currentPracticeQuestion]
    ) ? practiceAnswers[currentPracticeQuestion] : [];
    const slots = Array.from({ length: 4 }, (_, i) => {
      const optionIndex = selected[i];
      const value = optionIndex === undefined
        ? '＿'
        : question.options[optionIndex];
      return `
        <div class="star-arrangement-slot">
          <strong>${i === question.starSlot ? '★' : i + 1}</strong>
          <span>${esc(value)}</span>
        </div>
      `;
    }).join('');
    $('#practiceQuestionText').innerHTML = `
      <div class="star-question-sentence">
        ${esc(question.sentence)}
      </div>
      <div class="star-arrangement-slots">
        ${slots}
      </div>
      <p>အစီအစဉ် ${selected.length}/4</p>
    `;
    $('#practiceAnswerList').innerHTML =
      question.options.map((option, index) => `
        <button type="button"
          class="practice-answer-option"
          data-star-option="${index}"
          ${selected.includes(index) ? 'disabled' : ''}>
          <strong>${String.fromCharCode(65 + index)}</strong>
          <span>${esc(option)}</span>
        </button>
      `).join('');
    if (selected.length === 4) {
      const correct = selected.every(
        (value, index) => value === question.order[index]
      );
      $('#practiceQuestionText').insertAdjacentHTML(
        'beforeend',
        `<p class="star-result">
          ${correct ? '✓ မှန်ကန်ပါတယ်။' : '✕ မမှန်သေးပါ။'}
        </p>`
      );
    }
  } else {
    $('#practiceQuestionText').textContent = question.question;
    $('#practiceAnswerList').innerHTML =
      question.options.map((option, index) => `
        <button type="button"
          class="practice-answer-option"
          data-answer="${index}">
          <strong>${String.fromCharCode(65 + index)}</strong>
          <span>${esc(option)}</span>
        </button>
      `).join('');
  }
  $('#practiceNextButton').disabled =
    practiceAnswers[currentPracticeQuestion] === null;
}
 
$('#practiceAnswerList')?.addEventListener('click', e => {
  if (currentPracticeType === 'arrangement') {
    const button = e.target.closest('[data-star-option]');
    if (!button) return;
    const selected = practiceAnswers[currentPracticeQuestion];
    if (!Array.isArray(selected)) return;
    if (selected.length >= 4) return;
    const optionIndex = Number(button.dataset.starOption);
    if (selected.includes(optionIndex)) return;
    selected.push(optionIndex);
    if (selected.length === 4) {
      const question = practiceQuestions[currentPracticeQuestion];
      const correct = selected.every(
        (value, index) => value === question.order[index]
      );
      practiceAnswers[currentPracticeQuestion] = selected;
      if (!correct) {
        // အဖြေမှားလည်း ပြန်ကြည့်နိုင်ရန် ထိန်းထားသည်။
      }
    }
    renderPracticeQuestion();
    return;
  }
  const button = e.target.closest('[data-answer]');
  if (!button) return;
  const answer = Number(button.dataset.answer);
  practiceAnswers[currentPracticeQuestion] = answer;
  $('#practiceAnswerList')
    .querySelectorAll('[data-answer]')
    .forEach(option => option.classList.remove('selected'));
  button.classList.add('selected');
  $('#practiceQuestionAnswered').textContent =
    `${practiceAnswers.filter(a => a !== null).length} Answered`;
  $('#practiceQuestionProgressFill').style.width =
    `${practiceAnswers.filter(a => a !== null).length / 20 * 100}%`;
  $('#practiceNextButton').disabled = false;
});
 $('#practiceAnswerList')?.addEventListener('click', e => {
  if (currentPracticeType === 'arrangement') {
    const button = e.target.closest('[data-star-option]');
    if (!button) return;
    const selected = practiceAnswers[currentPracticeQuestion];
    if (!Array.isArray(selected)) return;
    if (selected.length >= 4) return;
    const optionIndex = Number(button.dataset.starOption);
    if (selected.includes(optionIndex)) return;
    selected.push(optionIndex);
    if (selected.length === 4) {
      const question = practiceQuestions[currentPracticeQuestion];
      const correct = selected.every(
        (value, index) => value === question.order[index]
      );
      practiceAnswers[currentPracticeQuestion] = selected;
      if (!correct) {
        // အဖြေမှားလည်း ပြန်ကြည့်နိုင်ရန် ထိန်းထားသည်။
      }
    }
    renderPracticeQuestion();
    return;
  }
  const button = e.target.closest('[data-answer]');
  if (!button) return;
  const answer = Number(button.dataset.answer);
  practiceAnswers[currentPracticeQuestion] = answer;
  $('#practiceAnswerList')
    .querySelectorAll('[data-answer]')
    .forEach(option => option.classList.remove('selected'));
  button.classList.add('selected');
  $('#practiceQuestionAnswered').textContent =
    `${practiceAnswers.filter(a => a !== null).length} Answered`;
  $('#practiceQuestionProgressFill').style.width =
    `${practiceAnswers.filter(a => a !== null).length / 20 * 100}%`;
  $('#practiceNextButton').disabled = false;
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

function getVocabChapters() {
  if (currentLevel === 'N1') {
    return window.N1_VOCAB_CHAPTERS || [];
  }

  return Array.from({ length: 24 }, (_, i) => ({
    id: i + 1,
    title: `Chapter ${i + 1}`,
    subtitle: ''
  }));
}

function renderChapterWords() {
  const grid = $('#vocabChapterGrid');
  const chapterView = $('#chapterVocabularyView');

  const chapters = getVocabChapters();
  const chapter = chapters.find(
    item => Number(item.id) === currentChapter
  );

  const chapterWords = words().filter(
    w =>
      (w.level || 'N1') === currentLevel &&
      Number(w.chapter) === currentChapter
  );

  grid.style.display = 'none';
  grid.hidden = true;

  chapterView.style.display = 'block';
  chapterView.hidden = false;

  $('#chapterTitle').textContent = chapter
    ? `Chapter ${currentChapter} · ${chapter.title}`
    : `Chapter ${currentChapter}`;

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

    const chapters = getVocabChapters();

  let levelWords = [];

  try {
    levelWords = words().filter(
      w => (w.level || 'N1') === currentLevel
    );
  } catch (error) {
    console.error('Vocabulary words error:', error);
  }

  grid.style.display = '';
  chapterView.style.display = '';

  grid.hidden = false;
  chapterView.hidden = true;

  grid.innerHTML = chapters.map(chapter => {
    const count = levelWords.filter(
      w => Number(w.chapter) === Number(chapter.id)
    ).length;

    return `
      <button class="chapter-card" type="button"
        data-chapter="${chapter.id}">
        <strong>Chapter ${String(chapter.id).padStart(2, '0')}</strong>
        <span>${chapter.title}</span>
        <small>${chapter.subtitle || ''}</small>
        <small>${count} Words</small>
      </button>
    `;
  }).join('');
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
// ============================================
// JLPT N1 STAR SENTENCE ARRANGEMENT
// 100 Questions | Quality Revised Version
// ============================================

const N1_STAR_SOURCE = [

  [
    1, 0,
    "気象庁の警報が発令されたにもかかわらず、",
    ["荒れ狂う海を", "ものともせず", "観測船は", "予定海域に向かい"],
    "調査を続行した。"
  ],
  [
    2, 1,
    "今回の報告書は、",
    ["専門家の査読", "はおろか", "基本的な数値の", "裏付け"],
    "さえ欠けている。"
  ],
  [
    3, 3,
    "審議が佳境に入り、議長が結論をまとめようとしている",
    ["ところを", "参加者の一人が", "あえて", "遮って質問した"],
    "。"
  ],
  [
    4, 2,
    "過去の事例を精査したうえで、",
    ["制度設計の", "根拠に", "足る", "データを揃えた"],
    "と判断した。"
  ],
  [
    5, 0,
    "長年業界を牽引してきた",
    ["老舗企業", "といえども", "構造変化を", "読み誤るリスクは"],
    "決して少なくない。"
  ],

  [
    6, 1,
    "地域住民の強い反対を",
    ["よそに", "開発計画は", "当初の計画よりも早く", "実施に移され"],
    "た。"
  ],
  [
    7, 3,
    "今回の物流遅延は、",
    ["製造業にとどまらず", "医療現場にも", "波及し", "供給網全体に"],
    "深刻な打撃を与えている。"
  ],
  [
    8, 0,
    "",
    ["新入社員ならいざしらず", "長年実務を担ってきた", "管理職が", "基本規定を"],
    "見落とすとは考えにくい。"
  ],
  [
    9, 2,
    "最新のガイドラインに",
    ["即して", "評価基準を", "再定義する", "ことが"],
    "求められている。"
  ],
  [
    10, 1,
    "予期せぬシステム障害に備えて、",
    ["バックアップ体制は", "可能な限り", "多重化しておくに", "越したことは"],
    "ない。"
  ],
      [
    11, 1,
    "限界を",
    ["感じながらも", "現場の", "最後まで", "メンバーは"],
    "やり抜いた。"
  ],
  [
    12, 1,
    "試作段階",
    ["とはいえ", "安全性評価の", "徹底は", "早急な"],
    "急務だ。"
  ],
  [
    13, 0,
    "",
    ["どれほど親しい間柄といえども", "規約違反を", "決して", "見過ごすことは"],
    "許されない。"
  ],
  [
    14, 2,
    "事前に",
    ["共有してくれていれば", "あの混乱は", "十分に", "防げたものを"],
    "。"
  ],
  [
    15, 1,
    "商談の佳境に",
    ["差し掛かっていたところを", "競合他社が", "対案を", "突如として"],
    "持ち込んだ。"
  ],
  [
    16, 2,
    "順調に推移する",
    ["と思いきや", "別の工程で", "深刻な", "遅延が"],
    "発生した。"
  ],
  [
    17, 0,
    "",
    ["悪天候をものともせず", "救助隊は", "夜間も", "捜索に"],
    "挑み続けた。"
  ],
  [
    18, 3,
    "一部機能だけでなく、",
    ["基幹システムに", "至っては", "完全に", "業務が"],
    "停止した。"
  ],
  [
    19, 1,
    "原因の特定",
    ["はおろか", "初期対応の", "整理すら", "まだ"],
    "できていない。"
  ],
  [
    20, 3,
    "価格競争力",
    ["もさることながら", "品質保証の", "継続的な", "体制構築が"],
    "不可欠だ。"
  ],
   [
    21, 2,
    "都市部の活況に",
    ["ひきかえ", "過疎地域では", "人口減少に", "歯止めがかからない状態が"],
    "続いている。"
  ],
  [
    22, 0,
    "",
    ["起こるべくして起きた", "今回の事故は", "構造的欠陥の", "帰結だと"],
    "言わざるを得ない。"
  ],
  [
    23, 3,
    "最新の指標だけを",
    ["重視するあまり", "長期的な視点が", "欠ける", "きらいがあると"],
    "指摘されている。"
  ],
  [
    24, 3,
    "新制度の導入を",
    ["控えて", "来月から", "対象となる全部署で", "職員研修が"],
    "急ピッチで進められている。"
  ],
  [
    25, 0,
    "",
    ["東京公演を皮切りに", "巡回展は", "その後", "全国各地へと"],
    "広がっていった。"
  ],
  [
    26, 2,
    "財政難が深刻化する",
    ["中にあって", "自治体の", "財源配分の", "優先順位付けが"],
    "問われている。"
  ],
  [
    27, 2,
    "監督",
    ["ともあろうものが", "選手に", "試合放棄を", "唆すとは"],
    "信じがたい。"
  ],
  [
    28, 2,
    "資料がすべて失われ、",
    ["事実関係を", "確認しようにも", "確認する手段が", "残って"],
    "いない。"
  ],
  [
    29, 0,
    "杜撰な管理体制には、",
    ["憤りを通り越して", "もはや", "呆れを", "禁じ得ない"],
    "。"
  ],
  [
    30, 2,
    "すべてお見通しだ",
    ["とばかりに", "交渉人は", "笑みを", "挑発的な"],
    "浮かべた。"
  ],
   [
    31, 1,
    "現行制度の限界を",
    ["認識しながらも", "抜本的な", "改正には", "利害関係の調整が難航し"],
    "踏み切れないでいる。"
  ],
  [
    32, 3,
    "暫定的な合意",
    ["とはいえ", "双方の対話が", "一定の前進として", "再開された点は"],
    "評価できる。"
  ],
  [
    33, 0,
    "",
    ["いかなる事情があるといえども", "手続きを経ない", "独断での処分は", "法定の"],
    "許されない。"
  ],
  [
    34, 1,
    "事前にリスクを",
    ["精査しておけば", "損失を最小限に", "ここまで膨らむ前に", "抑えられた"],
    "ものを。"
  ],
  [
    35, 1,
    "計画が最終承認に至ろうとしていた",
    ["ところを", "監査部門の", "指摘を受け", "計画は急きょ見送られた"],
    "。"
  ],
  [
    36, 3,
    "協議は決裂したと",
    ["思いきや", "土壇場で", "合意が", "双方の妥協により"],
    "まとまった。"
  ],
  [
    37, 0,
    "",
    ["周囲の猛反対をものともせず", "彼は", "自らの信念を", "最後まで"],
    "貫いた。"
  ],
  [
    38, 2,
    "現場の連絡ミスにとどまらず、",
    ["上層部の対応に", "至っては", "説明責任の放棄とも", "取れる姿勢が"],
    "露呈した。"
  ],
  [
    39, 1,
    "根本的な解決",
    ["はおろか", "一時的な", "対策すら", "まだ十分に"],
    "講じられていない。"
  ],
  [
    40, 3,
    "予算規模の拡大",
    ["もさることながら", "その財源を", "持続的に確保する", "戦略こそが"],
    "問われている。"
  ],
    [
    41, 2,
    "検証不十分なデータを根拠にした",
    ["政策決定を", "専門家は", "正視に堪えないと", "厳しく"],
    "批判している。"
  ],
  [
    42, 0,
    "今回の事象を単なる運用ミスと",
    ["決めつけ、", "担当者個人を", "非難するには", "あたらない"],
    "。"
  ],
  [
    43, 3,
    "今回の合意形成は、",
    ["互いの", "譲歩を前提とした", "粘り強い折衝の", "産物に"],
    "ほかならない。"
  ],
  [
    44, 1,
    "",
    ["即して", "現場の実態に", "運用手順を", "柔軟に見直すことが"],
    "求められている。"
  ],
  [
    45, 3,
    "不測の事態に備えるうえでは、",
    ["準備は", "万全であるに", "越した", "それに"],
    "ことはない。"
  ],
  [
    46, 0,
    "",
    ["現場の疲弊をよそに", "経営陣は", "異論を封じ込めたまま", "計画の修正すら拒み"],
    "事業拡大に突き進んだ。"
  ],
  [
    47, 2,
    "その影響は国内市場",
    ["にとどまらず", "周辺国の", "急速に", "主要産業にも"],
    "波及した。"
  ],
  [
    48, 1,
    "熟練の技術者",
    ["ならいざしらず", "単独で", "未経験者が", "操作するのは"],
    "危険だ。"
  ],
  [
    49, 3,
    "既存制度の欠陥を",
    ["浮き彫りにした", "提言は", "賛否を招きつつも", "検討に"],
    "値する。"
  ],
  [
    50, 0,
    "",
    ["方針が二転三転する", "たびに現場が振り回されるのは", "担当者として", "不安な"],
    "限りだ。"
  ],
    [
    51, 1,
    "制度上の制約を",
    ["痛感しながらも", "抜本的な", "改革へと", "現場の反発を押し切って"],
    "踏み切った。"
  ],
  [
    52, 3,
    "暫定措置",
    ["とはいえ", "法的整合性の", "検証は", "事後的な"],
    "避けられない。"
  ],
  [
    53, 0,
    "",
    ["いかに長年の功績があるといえども", "公益を損なう", "隠蔽工作は", "組織ぐるみの"],
    "断じて認められない。"
  ],
  [
    54, 2,
    "当初から懸念を",
    ["伝えておけば", "ここまで深刻化する前に", "事態が", "防げた"],
    "ものを。"
  ],
  [
    55, 1,
    "結論が出かかっていた",
    ["ところを", "新たな証拠の", "提出によって", "根底から"],
    "覆された。"
  ],
  [
    56, 3,
    "事態は沈静化したと",
    ["思いきや", "別の拠点でも", "不正が", "同様の"],
    "露呈した。"
  ],
  [
    57, 0,
    "",
    ["連日の酷暑をものともせず", "調査団は", "限られた人員で", "現地踏査を"],
    "やり遂げた。"
  ],
  [
    58, 2,
    "部門間の連携不足にとどまらず、",
    ["統治機能に", "至っては", "構造的な欠陥が", "根本的かつ"],
    "露呈した。"
  ],
  [
    59, 1,
    "抜本的な見直し",
    ["はおろか", "最低限の", "運用体制さえ", "まだ十分に"],
    "整っていない。"
  ],
  [
    60, 3,
    "技術力の高さ",
    ["もさることながら", "説明責任を", "果たし続ける", "姿勢こそが"],
    "不可欠だ。"
  ],
   [
    61, 1,
    "財政再建の道筋",
    ["は言うに及ばず", "世代間公平の", "観点からも", "その妥当性が"],
    "問われているだけに、政府の説明責任は重い。"
  ],
  [
    62, 3,
    "この難題を託せる人物は、",
    ["現場を牽引してきた", "彼をおいて", "ほかに", "いない"],
    "だろうと、関係者の間では見られている。"
  ],
  [
    63, 0,
    "",
    ["独立系スタジオならではの", "商業枠にとらわれない", "緻密な世界観が", "国内外で"],
    "注目を集め、続編を望む声も高まっている。"
  ],
  [
    64, 2,
    "機密情報の扱いにおいては、",
    ["一瞬たりとも", "気を緩めることは", "断じて", "許されない"],
    "ため、管理体制の徹底が求められる。"
  ],
  [
    65, 2,
    "制御不能に陥った場合の",
    ["惨状は", "想像するだに", "恐ろしい", "ものであり"],
    "、事前の備えを怠るわけにはいかない。"
  ],
  [
    66, 2,
    "基礎研究の蓄積が",
    ["あっての", "事業化であり、", "社会実装も", "初めて可能になる"],
    "ことを忘れてはならない。"
  ],
  [
    67, 1,
    "一件の契約に",
    ["数億円", "からする", "公的資金が", "投入された"],
    "にもかかわらず、成果の検証は不十分だった。"
  ],
  [
    68, 2,
    "計画の策定過程では、",
    ["事前協議が", "尽くされないまま", "前提となる議論の場すら", "設けられていなかった"],
    "ことが、後の混乱を招いた。"
  ],
  [
    69, 0,
    "客観的検証に足る",
    ["根拠を欠き、", "推測の域を", "出ない主張は", "採用し"],
    "難いとして、審議会は再提出を求めた。"
  ],
  [
    70, 2,
    "幾度もの修正を経て、",
    ["ようやく", "精査に", "堪える", "内容に"],
    "仕上がり、正式な報告書として公表された。"
  ],
  [
    71, 1,
    "検証を欠いた",
    ["報道は", "直視に", "堪えないと", "識者から"],
    "批判されただけに、報道機関の責任は重い。"
  ],
  [
    72, 3,
    "一時的な誤作動を",
    ["理由として", "全面撤回を", "求めるには", "まだ"],
    "時期尚早との見方もある。"
  ],
  [
    73, 1,
    "",
    ["今回の混乱は", "制度疲労が", "表面化した", "結果に"],
    "ほかならず、抜本的な見直しが急務となっている。"
  ],
  [
    74, 2,
    "国際基準に",
    ["即して", "情報開示の", "透明性を高める", "枠組みが"],
    "求められているだけに、早急な対応が必要だ。"
  ],
  [
    75, 1,
    "代替手段は",
    ["複数確保して", "おく", "に", "越した"],
    "ことはないため、事前の準備が欠かせない。"
  ],
  [
    76, 1,
    "現場の悲鳴を",
    ["よそに", "形式的な手続きが", "優先され、", "予算消化だけが"],
    "進められた結果、現場の負担は増す一方だった。"
  ],
  [
    77, 0,
    "",
    ["契約違反にとどまらず", "取引先の", "信頼基盤そのものを", "根幹から"],
    "揺るがしかねず、経営への影響も大きい。"
  ],
  [
    78, 2,
    "想定内の誤差",
    ["ならいざしらず", "設計上の", "構造的な欠陥は", "到底"],
    "許容できない以上、再検証が必要だ。"
  ],
  [
    79, 1,
    "慣行を問い直す",
    ["批判を恐れぬ", "その姿勢は", "十分に", "評価に"],
    "値するだけに、今後の議論にも期待したい。"
  ],
  [
    80, 3,
    "説明が二転三転する現状では、",
    ["関係者の", "不信感が", "募る", "ばかりで"],
    "先行きは不透明な限りだ。"
  ],
   [
    81, 3,
    "財源不足を",
    ["懸念しながらも", "構造改革に", "議会の承認を得て", "ようやく"],
    "踏み切った。"
  ],
  [
    82, 2,
    "試験運用",
    ["とはいえ", "個人情報保護に関する", "点検は", "徹底した"],
    "欠かせない。"
  ],
  [
    83, 0,
    "",
    ["いかに緊急時であるといえども", "独断で", "安全基準を", "逸脱する措置は"],
    "許されない。"
  ],
  [
    84, 1,
    "初期段階で兆候を",
    ["察知していれば", "ここまで拡大する前に", "被害は", "抑えられた"],
    "ものを。"
  ],
  [
    85, 2,
    "採択が確実視されていた",
    ["ところを", "審議会は", "審議手続きの不備を理由に", "議案を急きょ差し戻した"],
    "ため、関係者に動揺が広がった。"
  ],
  [
    86, 2,
    "問題は収束したと",
    ["思いきや", "別の部門でも", "隠蔽が", "同様の"],
    "発覚した。"
  ],
  [
    87, 0,
    "",
    ["厳しい批判をものともせず", "研究班は", "検証作業を", "粘り強く"],
    "継続した。"
  ],
  [
    88, 3,
    "一部契約の不備にとどまらず、",
    ["監査体制の不備に", "至っては", "法的責任が", "経営陣の"],
    "問われかねない。"
  ],
  [
    89, 1,
    "抜本的な是正",
    ["はおろか", "現状把握すら", "十分に", "まだ"],
    "進んでいない。"
  ],
  [
    90, 3,
    "制度設計の巧みさ",
    ["もさることながら", "運用の現場に", "根付かせる", "仕組みづくりこそが"],
    "重要だ。"
  ],
    [
    91, 1,
    "現行法の抜本的改正",
    ["は言うに及ばず", "運用実態の", "公表が", "迅速かつ公正な"],
    "求められている。"
  ],
  [
    92, 3,
    "膠着した外交交渉を",
    ["打開し得る人物は", "彼女をおいて", "長年培った人脈で", "ほかにいない"],
    "だろう。"
  ],
  [
    93, 0,
    "",
    ["地方の小さな工房ならではの", "妥協を許さない", "手仕事の精密さが", "量産品にはない"],
    "異彩を放っている。"
  ],
  [
    94, 2,
    "原子力施設の安全管理では、",
    ["一瞬たりとも", "監視体制を", "緩めることは", "決して"],
    "許されない。"
  ],
  [
    95, 2,
    "避難を余儀なくされた",
    ["高齢者らの", "過酷な生活は", "想像するだに", "痛ましい"],
    "。"
  ],
  [
    96, 2,
    "地域住民の信頼が",
    ["あっての", "防災計画であり、", "協力なくしては", "現場での"],
    "成り立たない。"
  ],
  [
    97, 1,
    "国際法の原則",
    ["からすれば", "一方的な", "現状変更の", "正当性は極めて"],
    "疑わしい。"
  ],
  [
    98, 3,
    "予算案が",
    ["凍結されたまま、", "最小限の", "維持補修", "すら"],
    "見込めない。"
  ],
  [
    99, 0,
    "",
    ["信頼に足る", "実証データを", "欠いたままの", "政策提言は"],
    "採用できない。"
  ],
  [
    100, 2,
    "厳格な査読を経て、",
    ["ようやく", "厳しい検証に", "堪える", "論文として"],
    "公表された。"
  ]
];

// ============================================
// OPTION SHUFFLE + ANSWER GENERATION
// ============================================

const N1_STAR_OPTION_ORDERS = [
  [2, 0, 3, 1],
  [1, 3, 0, 2],
  [3, 1, 2, 0],
  [0, 2, 1, 3],
  [2, 3, 1, 0],
  [1, 0, 2, 3]
];

const N1_STAR_IDS = new Set();

window.N1_STAR_POOL = N1_STAR_SOURCE.map(
  ([id, starSlot, prefix, parts, suffix]) => {

    if (N1_STAR_IDS.has(id)) {
      throw new Error(`Duplicate N1 STAR ID: ${id}`);
    }
    N1_STAR_IDS.add(id);

    if (
      !Number.isInteger(starSlot) ||
      starSlot < 0 ||
      starSlot > 3 ||
      !Array.isArray(parts) ||
      parts.length !== 4 ||
      parts.some(part => typeof part !== "string" || part.length === 0)
    ) {
      throw new Error(`Invalid N1 STAR question: ${id}`);
    }

    const optionOrder =
      N1_STAR_OPTION_ORDERS[(id - 1) % N1_STAR_OPTION_ORDERS.length];

    const options = optionOrder.map(
      partIndex => parts[partIndex]
    );

    const order = parts.map(
      (_, partIndex) => optionOrder.indexOf(partIndex)
    );

    const reconstructed = order
      .map(optionIndex => options[optionIndex])
      .join("");

    const expected = parts.join("");

    if (reconstructed !== expected) {
      throw new Error(`N1 STAR answer mismatch: ${id}`);
    }

    const slots = ["＿", "＿", "＿", "＿"];
    slots[starSlot] = "★";

    return {
      id,
      starSlot,
      sentence: prefix + slots.join(" ") + suffix,
      options,
      order,
      answer: order[starSlot]
    };
  }
);

if (window.N1_STAR_POOL.length !== 100) {
  throw new Error(
    `N1 STAR question count error: ${window.N1_STAR_POOL.length}`
  );
}

console.log("N1 STAR Pool loaded:", window.N1_STAR_POOL.length); 
})();
