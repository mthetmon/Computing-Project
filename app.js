let currentPage = 'Dashboard';
let quizIndex = 0;
let quizAnswers = [];
let flashcardIndex = 0;
let flashcardFlipped = false;
let savedCards = new Set([1, 3]);
let currentAccount = null;
let accountRole = 'student';

function accountKey() {
  return currentAccount ? `satprep-account:${currentAccount.email}` : null;
}

function loadAccountState() {
  const emptyState = { savedCards: [1, 3], quizAnswers: [], quizHistory: [], flashcardIndex: 0, flashcardFlipped: false };
  const key = accountKey();
  if (!key) return emptyState;
  try {
    return { ...emptyState, ...JSON.parse(localStorage.getItem(key) || '{}') };
  } catch (_) {
    return emptyState;
  }
}

function saveAccountState() {
  const key = accountKey();
  if (!key) return;
  localStorage.setItem(key, JSON.stringify({
    savedCards: [...savedCards],
    quizAnswers,
    quizHistory: accountHistory,
    flashcardIndex,
    flashcardFlipped
  }));
}

let accountHistory = [];

const quizQuestions = [
  { subject: 'SAT Math', prompt: 'If 3x + 5 = 20, what is the value of x?', options: ['3', '5', '15', '25'], answer: 1, explanation: 'Subtract 5 from both sides to get 3x = 15, then divide by 3.' },
  { subject: 'SAT Math', prompt: 'A line passes through (2, 4) and (6, 12). What is its slope?', options: ['1', '2', '3', '4'], answer: 1, explanation: 'Slope equals (12 - 4) / (6 - 2) = 8 / 4 = 2.' },
  { subject: 'SAT Math', prompt: 'Which expression is equivalent to (x + 3)(x - 2)?', options: ['x² + x - 6', 'x² - x - 6', 'x² + 5x - 6', 'x² - 5x - 6'], answer: 0, explanation: 'FOIL gives x² - 2x + 3x - 6 = x² + x - 6.' },
  { subject: 'Reading & Writing', prompt: 'Which word most nearly means “brief” in the context of a concise response?', options: ['Enduring', 'Succinct', 'Verbose', 'Ambiguous'], answer: 1, explanation: 'Succinct means expressed briefly and clearly.' }
];

const flashcards = [
  { front: 'What does “slope” measure?', back: 'The rate of change: vertical change divided by horizontal change.' },
  { front: 'Define a linear function.', back: 'A function whose graph is a straight line and changes at a constant rate.' },
  { front: 'What is the FOIL method?', back: 'A way to multiply two binomials: First, Outer, Inner, Last.' },
  { front: 'When should you use comma splices carefully?', back: 'A comma splice joins two independent clauses with only a comma; use a conjunction or separate sentence.' }
];

function loginPage() {
  document.getElementById('login-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const email = document.getElementById('email').value.trim().toLowerCase();
    const password = document.getElementById('password').value;

    if (email === 'admin@satprep.com' && password !== 'admin123') {
      alert('Use password admin123 for the demo admin account.');
      return;
    }

    accountRole = email === 'admin@satprep.com' ? 'admin' : 'student';
    currentAccount = { email, name: accountRole === 'admin' ? 'Admin' : 'Alex Smith' };
    sessionStorage.setItem('satprep-session', JSON.stringify({ email, role: accountRole, name: currentAccount.name }));

    const savedState = loadAccountState();
    savedCards = new Set(savedState.savedCards);
    quizAnswers = savedState.quizAnswers;
    accountHistory = savedState.quizHistory;
    flashcardIndex = savedState.flashcardIndex;
    flashcardFlipped = savedState.flashcardFlipped;
    currentPage = 'Dashboard';
    window.location.href = 'dashboard.html';
  });
}

function shellPage() {
  document.querySelectorAll('.admin-link').forEach(link => {
    link.hidden = accountRole !== 'admin';
    link.style.display = accountRole === 'admin' ? '' : 'none';
  });
  document.querySelectorAll('.avatar').forEach(avatar => {
    avatar.textContent = accountRole === 'admin' ? 'AD' : 'AS';
  });
  const accountName = document.getElementById('account-name');
  if (accountName) accountName.textContent = `${currentAccount?.name || 'Alex Smith'} 👋`;
  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      currentPage = link.textContent.trim();
    });
  });
  document.getElementById('logout').addEventListener('click', () => {
    saveAccountState();
    sessionStorage.removeItem('satprep-session');
    currentAccount = null;
    currentPage = 'Dashboard';
    window.location.href = 'index.html';
  });
  hydrateStaticPage();
  bindPageEvents();
}

function hydrateStaticPage() {
  const card = flashcards[flashcardIndex];
  const cardElement = document.getElementById('flashcard');
  if (cardElement) {
    cardElement.classList.toggle('flipped', flashcardFlipped);
    document.getElementById('card-label').textContent = flashcardFlipped ? 'Answer' : 'Question';
    document.getElementById('card-text').textContent = flashcardFlipped ? card.back : card.front;
    document.getElementById('card-hint').textContent = flashcardFlipped ? 'Tap card to show question' : 'Tap card to flip';
    document.getElementById('flashcard-progress').textContent = `${flashcardIndex + 1} of ${flashcards.length} cards`;
    document.getElementById('flashcard-progress-bar').style.width = `${((flashcardIndex + 1) / flashcards.length) * 100}%`;
    document.getElementById('save-card').textContent = savedCards.has(flashcardIndex + 1) ? 'Saved' : 'Save card';
  }

  document.querySelectorAll('[data-card]').forEach(cardElement => {
    cardElement.hidden = !savedCards.has(Number(cardElement.dataset.card));
  });
  const savedCount = document.getElementById('saved-count');
  if (savedCount) savedCount.textContent = `${[...savedCards].filter(id => id >= 1 && id <= flashcards.length).length} saved`;

  const question = quizQuestions[quizIndex];
  if (document.getElementById('question-text')) {
    document.getElementById('question-subject').textContent = question.subject;
    document.getElementById('question-count').textContent = `${quizIndex + 1} of ${quizQuestions.length}`;
    document.getElementById('question-number').textContent = quizIndex + 1;
    document.getElementById('question-text').textContent = question.prompt;
    document.querySelectorAll('[data-answer]').forEach((option, index) => {
      option.querySelector('span').textContent = String.fromCharCode(65 + index);
      option.lastChild.textContent = ` ${question.options[index]}`;
      option.classList.toggle('selected', quizAnswers[quizIndex] === index);
    });
    document.querySelectorAll('.quiz-progress i').forEach((bar, index) => {
      bar.className = index < quizIndex ? 'done' : index === quizIndex ? 'current' : '';
    });
    document.getElementById('quiz-back').disabled = quizIndex === 0;
    document.getElementById('quiz-next').textContent = quizIndex === quizQuestions.length - 1 ? 'Submit quiz' : 'Next question';
  }

  if (document.getElementById('score-percent')) {
    const correct = quizQuestions.filter((q, index) => quizAnswers[index] === q.answer).length;
    const score = Math.round(correct / quizQuestions.length * 100);
    document.getElementById('score-percent').textContent = `${score}%`;
    document.getElementById('accuracy').textContent = `${score}%`;
    document.getElementById('correct-count').textContent = `${correct}/${quizQuestions.length}`;
    document.getElementById('result-summary').textContent = `You answered ${correct} of ${quizQuestions.length} questions correctly.`;
    document.getElementById('result-heading').textContent = score >= 75 ? 'Great work!' : 'Keep practicing!';
    document.getElementById('score-ring').style.setProperty('--score', `${score * 3.6}deg`);
  }
}

function bindPageEvents() {
  document.querySelectorAll('[data-start]').forEach(button => button.addEventListener('click', () => {
    quizIndex = 0;
    quizAnswers = [];
    window.location.href = 'practice.html';
  }));

  const flashcard = document.getElementById('flashcard');
  if (flashcard) flashcard.addEventListener('click', () => {
    flashcardFlipped = !flashcardFlipped;
    saveAccountState();
    hydrateStaticPage();
  });
  document.getElementById('previous-card')?.addEventListener('click', () => {
    flashcardIndex = Math.max(0, flashcardIndex - 1);
    flashcardFlipped = false;
    saveAccountState();
    hydrateStaticPage();
  });
  document.getElementById('next-card')?.addEventListener('click', () => {
    flashcardIndex = Math.min(flashcards.length - 1, flashcardIndex + 1);
    flashcardFlipped = false;
    saveAccountState();
    hydrateStaticPage();
  });
  document.getElementById('save-card')?.addEventListener('click', () => {
    const cardId = flashcardIndex + 1;
    savedCards.has(cardId) ? savedCards.delete(cardId) : savedCards.add(cardId);
    saveAccountState();
    hydrateStaticPage();
  });
  document.getElementById('got-it')?.addEventListener('click', () => {
    savedCards.delete(flashcardIndex + 1);
    flashcardIndex = Math.min(flashcards.length - 1, flashcardIndex + 1);
    flashcardFlipped = false;
    saveAccountState();
    hydrateStaticPage();
  });
  document.getElementById('still-learning')?.addEventListener('click', () => {
    flashcardFlipped = false;
    flashcardIndex = Math.min(flashcards.length - 1, flashcardIndex + 1);
    saveAccountState();
    hydrateStaticPage();
  });

  document.querySelectorAll('[data-remove]').forEach(button => button.addEventListener('click', () => {
    savedCards.delete(Number(button.dataset.remove));
    saveAccountState();
    hydrateStaticPage();
  }));

  document.querySelectorAll('[data-answer]').forEach(button => button.addEventListener('click', () => {
    quizAnswers[quizIndex] = Number(button.dataset.answer);
    saveAccountState();
    hydrateStaticPage();
  }));
  document.getElementById('quiz-back')?.addEventListener('click', () => {
    if (quizIndex > 0) quizIndex--;
    hydrateStaticPage();
  });
  document.getElementById('quiz-next')?.addEventListener('click', () => {
    if (quizIndex < quizQuestions.length - 1) {
      quizIndex++;
    } else {
      const correct = quizQuestions.filter((q, i) => quizAnswers[i] === q.answer).length;
      accountHistory.unshift({ date: new Date().toISOString(), correct, total: quizQuestions.length });
      accountHistory = accountHistory.slice(0, 20);
      saveAccountState();
      window.location.href = 'result.html';
      return;
    }
    saveAccountState();
    hydrateStaticPage();
  });
  document.getElementById('retake')?.addEventListener('click', () => {
    quizIndex = 0;
    quizAnswers = [];
    saveAccountState();
    window.location.href = 'quizzes.html';
  });
  document.getElementById('review-cards')?.addEventListener('click', () => {
    window.location.href = 'flashcards.html';
  });
}

function registerPage() {
  document.getElementById('register-form').addEventListener('submit', event => {
    event.preventDefault();
    const email = document.getElementById('register-email').value.trim().toLowerCase();
    const name = document.getElementById('name').value.trim() || 'Student';
    currentAccount = { email, name };
    accountRole = 'student';
    sessionStorage.setItem('satprep-session', JSON.stringify({ email, role: accountRole, name }));
    window.location.href = 'dashboard.html';
  });
}

const pageName = document.body.dataset.page;
const session = JSON.parse(sessionStorage.getItem('satprep-session') || 'null');
if (session) {
  currentAccount = { email: session.email, name: session.name };
  accountRole = session.role;
  const savedState = loadAccountState();
  savedCards = new Set(savedState.savedCards);
  quizAnswers = savedState.quizAnswers;
  accountHistory = savedState.quizHistory;
  flashcardIndex = savedState.flashcardIndex;
  flashcardFlipped = savedState.flashcardFlipped;
}

if (pageName === 'Login') {
  loginPage();
} else if (pageName === 'Register') {
  registerPage();
} else if (currentAccount) {
  if (pageName === 'Admin' && accountRole !== 'admin') {
    window.location.href = 'dashboard.html';
  } else {
    currentPage = pageName;
    shellPage();
  }
} else {
  window.location.href = 'index.html';
}
