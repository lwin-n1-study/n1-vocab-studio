(() => {
 const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
 const STORE='n1-vocab-studio-v1'; let state={bookmarks:[],learned:[],custom:[],dark:false};
 try{state={...state,...JSON.parse(localStorage.getItem(STORE)||'{}')}}catch(e){}
   state.edits ||= {};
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
let currentLevel = 'N1';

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

   if (name === 'quiz') startQuiz();
  if (name === 'grammar') renderGrammar();
};

const openLevel = level => {
  currentLevel = level;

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
 $('#continueLearningBtn')?.addEventListener('click', () => {
  openLevel('N1');
});
 
// Dashboard Smart Review
$('#view-dashboard')?.addEventListener('click', e => {
  const card = e.target.closest(
    '[data-dashboard-action="smart-review"]'
  );

  if (!card) return;

  flashIndex = 0;
  flashShown = false;
  renderFlash();
  openView('flashcards');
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


 const openCategory = category => {
  const filter = $('#categoryFilter');
  if (filter) filter.value = category;
  openView('vocabulary');
  renderWords();
};

$('#categorySummary')?.addEventListener('click', e => {
  const card = e.target.closest('.category-card[data-category]');
  if (!card) return;

  openView('vocabulary');

  const filter = $('#categoryFilter');
  filter.value = card.dataset.category;

  renderWords();
});
 const detail=w=>{if(!w)return;$('#detailContent').innerHTML=`<button class="secondary-btn" id="detailHome">← ပင်မစာမျက်နှာ</button><div class="detail-top"><p class="eyebrow">${esc(w.part)} · ${esc(w.level||'N1')}</p><h2 id="detailKanji">${esc(w.kanji)}</h2><div class="detail-kana">${esc(w.kana)}</div><div class="detail-meaning">${esc(w.meaning)}</div></div><div class="detail-section"><h3>ဂျပန်ဘာသာဖြင့် အဓိပ္ပာယ်</h3><p>${esc(w.definition)}</p></div><div class="detail-section"><h3>ဥပမာဝါကျ ၃ ကြောင်း</h3>${(w.examples||[]).map((e,i)=>`<div class="example-item"><div class="jp">${i+1}. ${esc(e.jp)}</div><div class="my">${esc(e.my)}</div></div>`).join('')}</div><div class="detail-section"><h3>類義語 · ဆင်တူစာလုံး</h3><p>${esc((w.synonyms||[]).join('、')||'—')}</p></div><div class="detail-section"><h3>対義語 · ဆန့်ကျင်ဘက်စာလုံး</h3><p>${esc((w.antonyms||[]).join('、')||'—')}</p></div><div class="detail-section"><h3>အသုံးပြုပုံ မှတ်ချက်</h3><p>${esc(w.note||'—')}</p></div><div class="detail-actions"><button class="primary-btn" id="markLearned">${state.learned.includes(w.id)?'✓ လေ့လာပြီး':'လေ့လာပြီး မှတ်သားရန်'}</button><button class="secondary-btn" id="toggleBookmark">${state.bookmarks.includes(w.id)?'★ သိမ်းထားပြီး':'☆ သိမ်းဆည်းရန်'}</button></div>`;

    $('#detailContent').dataset.wordId = w.id;                
  $('#detailHome').onclick=()=>{
  $('#detailModal').hidden=true;
  openView('dashboard');
};
 $('#markLearned').onclick = () => {
  const isLearned = !state.learned.includes(w.id);

  state.learned = isLearned
    ? [...state.learned, w.id]
    : state.learned.filter(id => id !== w.id);

  trackLearning(w.id, isLearned);

  detail(w);
  renderStats();
  renderWords();
  renderDailyGoal();
  renderRecentLearning();
};
                  $('#toggleBookmark').onclick=()=>{state.bookmarks=state.bookmarks.includes(w.id)?state.bookmarks.filter(x=>x!==w.id):[...state.bookmarks,w.id];save();detail(w);renderStats();renderWords();};$('#detailModal').hidden=false;};
 function row(w){return `<article class="word-row" data-id="${esc(w.id)}"><div class="word-main"><strong>${esc(w.kanji)}</strong><small>${esc(w.kana)}</small></div><div class="word-meaning">${esc(w.meaning)}</div><span class="part-tag">${esc(w.part)}</span><button class="row-bookmark ${state.bookmarks.includes(w.id)?'saved':''}" data-bookmark="${esc(w.id)}" aria-label="သိမ်းရန်">${state.bookmarks.includes(w.id)?'★':'☆'}</button></article>`}
 function renderWords(){
  const q=($('#searchInput')?.value||'').trim().toLowerCase();
  const part=$('#partFilter')?.value||'all';
  const level=$('#levelFilter')?.value||'all';
  const category=$('#categoryFilter')?.value||'all';
  
  const sort=$('#sortFilter')?.value||'default';

  let list=words().filter(w=>(level==='all'||(w.level||'N1')===level)&&(part==='all'||w.part===part)&&(category==='all'||w.category===category)&&[w.kanji,w.kana,w.meaning,w.definition].join(' ').toLowerCase().includes(q));

  if(sort==='kana')list.sort((a,b)=>a.kana.localeCompare(b.kana,'ja'));
  if(sort==='learned')list.sort((a,b)=>state.learned.includes(a.id)-state.learned.includes(b.id));

  $('#resultCount').textContent=list.length+' လုံး';
  $('#wordList').innerHTML=list.length
    ?list.map(row).join('')
    :'<div class="empty-state">ရှာဖွေမှုနဲ့ ကိုက်ညီတဲ့ စာလုံး မတွေ့ပါ။</div>';
}
 
function renderGrammar() {
  const container = $('#grammarList');
  if (!container) return;

  const query = ($('#grammarSearch')?.value || '')
    .trim()
    .toLowerCase();

  const grammar = window.N1_GRAMMAR || [];

  const list = grammar.filter(item =>
    (item.level || '') === currentLevel &&
    [
      item.pattern,
      item.meaning,
      item.formation,
      item.explanation
    ].join(' ').toLowerCase().includes(query)
  );

  container.innerHTML = list.length
    ? list.map(item => `
        <article class="grammar-card">
          <p class="eyebrow">${esc(item.level)} GRAMMAR</p>
          <h3>${esc(item.pattern)}</h3>
          <p class="grammar-meaning">${esc(item.meaning)}</p>
          <p>${esc(item.formation)}</p>
          <p>${esc(item.explanation)}</p>
          ${(item.examples || []).map((example, index) => `
            <div class="grammar-example">
              <strong>ဥပမာ ${index + 1}</strong>
              <p>${esc(example.jp)}</p>
              <p>${esc(example.my)}</p>
            </div>
          `).join('')}
        </article>
      `).join('')
    : '<div class="empty-state">ဒီ Level အတွက် သဒ္ဒါအချက်အလက် မရှိသေးပါ။</div>';
}

 function renderBookmarks(){const list=words().filter(w=>state.bookmarks.includes(w.id));$('#bookmarkList').innerHTML=list.length?list.map(row).join(''):'<div class="empty-state">သိမ်းထားတဲ့ စာလုံး မရှိသေးပါ။ ဝေါဟာရစာရင်းမှ ☆ ကိုနှိပ်ပြီး သိမ်းနိုင်ပါတယ်။</div>';}
 
function renderStats() {
  const allWords = words();
  const total = allWords.length;

  const learned = state.learned.filter(
    id => allWords.some(w => w.id === id)
  ).length;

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
  b.addEventListener('click', () => openView(b.dataset.view))
);
 $$('[data-goto]').forEach(b => {
  b.addEventListener('click', () => {
    const target = b.dataset.goto;

    if (target === 'vocabulary') {
      $('#levelFilter').value = currentLevel;
      openView('vocabulary');
      renderWords();
    } else {
      openView(target);
    }
  });
});$('#mobileMenu').onclick=()=>$('#sidebar').classList.toggle('open');$('#themeToggle').onclick=()=>{state.dark=!state.dark;document.body.classList.toggle('dark',state.dark);save();};if(state.dark)document.body.classList.add('dark');
 $('#searchInput').addEventListener('input',renderWords);
$('#partFilter').addEventListener('change',renderWords);
 $('#levelFilter')?.addEventListener('change',renderWords);
$('#categoryFilter')?.addEventListener('change',renderWords);
$('#sortFilter').addEventListener('change',renderWords);
 document.addEventListener('click',e=>{const bm=e.target.closest('[data-bookmark]');if(bm){e.stopPropagation();const id=bm.dataset.bookmark;state.bookmarks=state.bookmarks.includes(id)?state.bookmarks.filter(x=>x!==id):[...state.bookmarks,id];save();renderWords();renderBookmarks();renderStats();return;}const item=e.target.closest('[data-id]');if(item){const w=words().find(x=>x.id===item.dataset.id);if(w)detail(w);}});
 $$('.modal-close').forEach(b=>b.onclick=()=>$('#'+b.dataset.close).hidden=true);$$('.modal-backdrop').forEach(m=>m.addEventListener('click',e=>{if(e.target===m)m.hidden=true;}));document.addEventListener('keydown',e=>{if(e.key==='Escape')$$('.modal-backdrop').forEach(m=>m.hidden=true);});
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

// Topic Category Cards - Filter Connection
document.addEventListener('click', e => {
  const card = e.target.closest('.category-card[data-category]');
  if (!card) return;

  openView('vocabulary');

  const filter = $('#categoryFilter');
  if (!filter) return;

  filter.value = card.dataset.category;
  renderWords();
});
 function renderAll(){
  renderStats();
  renderWords();
  renderBookmarks();
  renderFeatured();
  renderDailyGoal();
  renderRecentLearning();
}
 $('#todayDate').textContent=new Intl.DateTimeFormat('ja-JP',{year:'numeric',month:'long',day:'numeric',weekday:'short'}).format(new Date());renderAll();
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
