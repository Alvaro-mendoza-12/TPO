/**
 * TPO Simulator Pro - Logic
 */

// --- STATE ---
const AppState = {
    exams: [], // To hold all exam metadata
    currentExamData: null,
    currentQuestionIndex: 0,
    userAnswers: [], // Array of selected option indices
    timerInterval: null,
    timeLeft: 30 * 60, // 30 minutes in seconds
    completedExams: new Set(), // IDs of completed exams
    theme: 'dark'
};

// --- DOM ELEMENTS ---
const DOM = {
    // Views
    dashboardView: document.getElementById('dashboard-view'),
    examView: document.getElementById('exam-view'),
    resultsView: document.getElementById('results-view'),
    loadingOverlay: document.getElementById('loading-overlay'),
    
    // Dashboard
    examGrid: document.getElementById('exam-grid'),
    searchInput: document.getElementById('search-exam'),
    completedCount: document.getElementById('completed-count'),
    themeToggle: document.getElementById('theme-toggle'),
    
    // Exam
    currentExamTitle: document.getElementById('current-exam-title'),
    timeDisplay: document.getElementById('time-display'),
    questionCounter: document.getElementById('question-counter'),
    progressBar: document.getElementById('progress-bar'),
    questionDifficulty: document.getElementById('question-difficulty'),
    questionContainer: document.getElementById('question-container'),
    questionText: document.getElementById('question-text'),
    optionsContainer: document.getElementById('options-container'),
    
    // Buttons
    btnPrev: document.getElementById('btn-prev'),
    btnNext: document.getElementById('btn-next'),
    btnSubmit: document.getElementById('btn-submit'),
    btnExitExam: document.getElementById('btn-exit-exam'),
    
    // Results
    resultExamTitle: document.getElementById('result-exam-title'),
    scorePercentage: document.getElementById('score-percentage'),
    scoreCorrect: document.getElementById('score-correct'),
    scoreMessage: document.getElementById('score-message'),
    scoreCirclePath: document.getElementById('score-circle-path'),
    btnReview: document.getElementById('btn-review'),
    btnBackDashboard: document.getElementById('btn-back-dashboard'),
    reviewContainer: document.getElementById('review-container')
};

// --- INITIALIZATION ---
document.addEventListener('DOMContentLoaded', initApp);

async function initApp() {
    setupTheme();
    loadProgress();
    await fetchAllExams();
    setupEventListeners();
    
    // Hide loading
    setTimeout(() => {
        DOM.loadingOverlay.classList.add('hidden');
    }, 500);
}

function setupTheme() {
    const savedTheme = localStorage.getItem('tpo_theme') || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);
    AppState.theme = savedTheme;
    updateThemeIcon();
}

function toggleTheme() {
    AppState.theme = AppState.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', AppState.theme);
    localStorage.setItem('tpo_theme', AppState.theme);
    updateThemeIcon();
}

function updateThemeIcon() {
    const icon = DOM.themeToggle.querySelector('i');
    if (AppState.theme === 'dark') {
        icon.className = 'fa-solid fa-sun';
    } else {
        icon.className = 'fa-solid fa-moon';
    }
}

function loadProgress() {
    const saved = localStorage.getItem('tpo_completed_exams');
    if (saved) {
        const arr = JSON.parse(saved);
        arr.forEach(id => AppState.completedExams.add(id));
        DOM.completedCount.textContent = AppState.completedExams.size;
    }
}

function saveProgress(examId) {
    AppState.completedExams.add(examId);
    localStorage.setItem('tpo_completed_exams', JSON.stringify(Array.from(AppState.completedExams)));
    DOM.completedCount.textContent = AppState.completedExams.size;
}

// --- DATA FETCHING ---
async function fetchAllExams() {
    try {
        const promises = [];
        // We know we have 20 exams: exam01.json to exam20.json
        for (let i = 1; i <= 20; i++) {
            const num = i.toString().padStart(2, '0');
            promises.push(fetch(`data/exam${num}.json`).then(res => res.json()).catch(err => {
                console.error(`Error loading exam${num}.json`, err);
                return null;
            }));
        }
        
        const results = await Promise.all(promises);
        AppState.exams = results.filter(e => e !== null);
        renderDashboard(AppState.exams);
    } catch (error) {
        console.error("Failed to fetch exams", error);
        alert("Error cargando los datos. Por favor, asegúrate de estar ejecutando esto en un servidor web local (Live Server, http-server, etc).");
    }
}

// --- DASHBOARD ---
function renderDashboard(examsToRender) {
    DOM.examGrid.innerHTML = '';
    
    if (examsToRender.length === 0) {
        DOM.examGrid.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: var(--text-muted);">No se encontraron exámenes.</p>';
        return;
    }

    examsToRender.forEach((exam, index) => {
        const isCompleted = AppState.completedExams.has(exam.id);
        
        const card = document.createElement('div');
        card.className = `exam-card glass-panel ${isCompleted ? 'completed' : ''}`;
        
        card.innerHTML = `
            <div class="card-header">
                <span class="exam-id">#${String(exam.id).padStart(2, '0')}</span>
                <span class="exam-session">${exam.session}</span>
            </div>
            <h3 class="card-title">${exam.title.replace(`Examen ${exam.id} - `, '')}</h3>
            <div class="card-footer">
                <span class="q-count"><i class="fa-solid fa-list-ol"></i> 20 Preguntas</span>
                ${isCompleted ? '<span class="card-score"><i class="fa-solid fa-check"></i> Completado</span>' : '<span class="card-score"><i class="fa-solid fa-play"></i> Iniciar</span>'}
            </div>
        `;
        
        card.addEventListener('click', () => startExam(exam));
        DOM.examGrid.appendChild(card);
    });
}

function handleSearch(e) {
    const term = e.target.value.toLowerCase();
    const filtered = AppState.exams.filter(exam => 
        exam.title.toLowerCase().includes(term) || 
        exam.session.toLowerCase().includes(term)
    );
    renderDashboard(filtered);
}

// --- EVENT LISTENERS ---
function setupEventListeners() {
    DOM.themeToggle.addEventListener('click', toggleTheme);
    DOM.searchInput.addEventListener('input', handleSearch);
    
    DOM.btnExitExam.addEventListener('click', exitToDashboard);
    DOM.btnBackDashboard.addEventListener('click', exitToDashboard);
    
    DOM.btnNext.addEventListener('click', nextQuestion);
    DOM.btnPrev.addEventListener('click', prevQuestion);
    DOM.btnSubmit.addEventListener('click', submitExam);
    
    DOM.btnReview.addEventListener('click', () => {
        DOM.reviewContainer.classList.toggle('hidden');
        if(!DOM.reviewContainer.classList.contains('hidden')) {
            DOM.btnReview.innerHTML = '<i class="fa-solid fa-eye-slash"></i> Ocultar Respuestas';
        } else {
            DOM.btnReview.innerHTML = '<i class="fa-solid fa-magnifying-glass"></i> Revisar Respuestas';
        }
    });
}

// --- EXAM LOGIC ---
function startExam(examData) {
    // Fisher-Yates Shuffle para mezclar preguntas
    const shuffledQuestions = [...examData.questions].sort(() => Math.random() - 0.5);
    
    // Mezclar opciones de cada pregunta y guardar el nuevo índice correcto
    const processedQuestions = shuffledQuestions.map(q => {
        const optionsWithIndex = q.options.map((opt, i) => ({text: opt, originalIndex: i}));
        const shuffledOptions = optionsWithIndex.sort(() => Math.random() - 0.5);
        
        const newCorrectIndex = shuffledOptions.findIndex(opt => opt.originalIndex === q.correct);
        
        return {
            ...q,
            options: shuffledOptions.map(opt => opt.text),
            correct: newCorrectIndex
        };
    });
    
    AppState.currentExamData = { ...examData, questions: processedQuestions };
    AppState.currentQuestionIndex = 0;
    AppState.userAnswers = new Array(20).fill(null);
    AppState.timeLeft = 30 * 60; // 30 mins
    
    // Update UI
    DOM.currentExamTitle.textContent = examData.title;
    switchView('exam-view');
    renderQuestion();
    startTimer();
}

function renderQuestion() {
    const qIndex = AppState.currentQuestionIndex;
    const qData = AppState.currentExamData.questions[qIndex];
    
    // Re-trigger animation
    DOM.questionContainer.classList.remove('animate-slide-up');
    void DOM.questionContainer.offsetWidth; // trigger reflow
    DOM.questionContainer.classList.add('animate-slide-up');
    
    // Header updates
    DOM.questionCounter.textContent = `Pregunta ${qIndex + 1} de 20`;
    DOM.progressBar.style.width = `${((qIndex + 1) / 20) * 100}%`;
    
    // Difficulty
    DOM.questionDifficulty.textContent = qData.difficulty === 'basic' ? 'Básica' : (qData.difficulty === 'intermediate' ? 'Intermedia' : 'Avanzada');
    DOM.questionDifficulty.className = `difficulty-badge diff-${qData.difficulty}`;
    
    // Question Text
    DOM.questionText.textContent = qData.text;
    
    // Options
    DOM.optionsContainer.innerHTML = '';
    const letters = ['A', 'B', 'C', 'D'];
    
    qData.options.forEach((optText, index) => {
        const btn = document.createElement('button');
        btn.className = `option-btn ${AppState.userAnswers[qIndex] === index ? 'selected' : ''}`;
        btn.innerHTML = `<span class="option-letter">${letters[index]}</span> <span>${optText}</span>`;
        
        btn.addEventListener('click', () => selectOption(index));
        DOM.optionsContainer.appendChild(btn);
    });
    
    // Nav Buttons
    DOM.btnPrev.disabled = qIndex === 0;
    
    if (qIndex === 19) {
        DOM.btnNext.classList.add('hidden');
        DOM.btnSubmit.classList.remove('hidden');
    } else {
        DOM.btnNext.classList.remove('hidden');
        DOM.btnSubmit.classList.add('hidden');
    }
}

function selectOption(index) {
    AppState.userAnswers[AppState.currentQuestionIndex] = index;
    // Rerender options to show selection
    const buttons = DOM.optionsContainer.querySelectorAll('.option-btn');
    buttons.forEach((btn, i) => {
        if (i === index) btn.classList.add('selected');
        else btn.classList.remove('selected');
    });
}

function nextQuestion() {
    if (AppState.currentQuestionIndex < 19) {
        AppState.currentQuestionIndex++;
        renderQuestion();
    }
}

function prevQuestion() {
    if (AppState.currentQuestionIndex > 0) {
        AppState.currentQuestionIndex--;
        renderQuestion();
    }
}

// --- TIMER LOGIC ---
function startTimer() {
    clearInterval(AppState.timerInterval);
    updateTimeDisplay();
    
    AppState.timerInterval = setInterval(() => {
        AppState.timeLeft--;
        updateTimeDisplay();
        
        if (AppState.timeLeft <= 60) {
            DOM.timeDisplay.parentElement.classList.add('warning');
        } else {
            DOM.timeDisplay.parentElement.classList.remove('warning');
        }
        
        if (AppState.timeLeft <= 0) {
            clearInterval(AppState.timerInterval);
            alert("¡Tiempo agotado! El examen se enviará automáticamente.");
            submitExam();
        }
    }, 1000);
}

function updateTimeDisplay() {
    const m = Math.floor(AppState.timeLeft / 60);
    const s = AppState.timeLeft % 60;
    DOM.timeDisplay.textContent = `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

// --- SUBMIT & RESULTS ---
function submitExam() {
    clearInterval(AppState.timerInterval);
    
    // Calculate Score
    let correctCount = 0;
    const questions = AppState.currentExamData.questions;
    
    questions.forEach((q, i) => {
        if (AppState.userAnswers[i] === q.correct) {
            correctCount++;
        }
    });
    
    const percentage = Math.round((correctCount / 20) * 100);
    
    // Save Progress if passed (e.g. > 10 correct) or just for trying
    saveProgress(AppState.currentExamData.id);
    renderDashboard(AppState.exams); // refresh badges
    
    // Render Results View
    DOM.resultExamTitle.textContent = AppState.currentExamData.title;
    DOM.scoreCorrect.textContent = correctCount;
    DOM.scorePercentage.textContent = `${percentage}%`;
    
    // Visuals based on score
    DOM.scoreCirclePath.className = 'circle';
    if (percentage >= 80) {
        DOM.scoreCirclePath.classList.add('excellent');
        DOM.scoreMessage.textContent = '¡Excelente dominio del tema! 🏆';
        DOM.scoreMessage.style.color = 'var(--success)';
    } else if (percentage >= 55) {
        DOM.scoreCirclePath.classList.add('good');
        DOM.scoreMessage.textContent = 'Buen trabajo, pero puedes mejorar. 📚';
        DOM.scoreMessage.style.color = 'var(--accent-primary)';
    } else {
        DOM.scoreCirclePath.classList.add('bad');
        DOM.scoreMessage.textContent = 'Necesitas repasar el material. ⚠️';
        DOM.scoreMessage.style.color = 'var(--danger)';
    }
    
    // Animate stroke (dasharray is 0 100, we animate to percentage)
    setTimeout(() => {
        DOM.scoreCirclePath.style.strokeDasharray = `${percentage}, 100`;
    }, 100);
    
    // Build Review List
    buildReviewHTML(questions, AppState.userAnswers);
    
    // Switch View
    DOM.reviewContainer.classList.add('hidden'); // hidden by default
    DOM.btnReview.innerHTML = '<i class="fa-solid fa-magnifying-glass"></i> Revisar Respuestas';
    switchView('results-view');
}

function buildReviewHTML(questions, userAnswers) {
    DOM.reviewContainer.innerHTML = '';
    const letters = ['A', 'B', 'C', 'D'];
    
    questions.forEach((q, i) => {
        const userAns = userAnswers[i];
        const isCorrect = userAns === q.correct;
        
        const item = document.createElement('div');
        item.className = `review-item glass-panel ${isCorrect ? 'correct' : 'incorrect'}`;
        
        // Build Options HTML
        let optionsHTML = '';
        q.options.forEach((optText, optIdx) => {
            let optClass = 'rev-option';
            
            if (optIdx === q.correct) {
                optClass += ' actual-correct';
            } else if (optIdx === userAns) {
                optClass += ' user-incorrect';
            }
            
            optionsHTML += `<div class="${optClass}"><span class="option-letter">${letters[optIdx]}</span> ${optText}</div>`;
        });
        
        item.innerHTML = `
            <div class="review-q-header">
                <span style="font-weight:700; color:var(--text-muted)">Pregunta ${i+1}</span>
                <span class="review-status ${isCorrect ? 'correct' : 'incorrect'}">
                    ${isCorrect ? '<i class="fa-solid fa-check-circle"></i> Correcta' : '<i class="fa-solid fa-times-circle"></i> Incorrecta'}
                </span>
            </div>
            <p class="review-text">${q.text}</p>
            <div class="review-options">
                ${optionsHTML}
            </div>
            <div class="review-feedback">
                <div class="feedback-title"><i class="fa-solid fa-lightbulb"></i> Explicación:</div>
                <p class="feedback-text">${q.explanation}</p>
                <span class="feedback-ref"><i class="fa-solid fa-book-open"></i> Ref: ${q.reference}</span>
            </div>
        `;
        
        DOM.reviewContainer.appendChild(item);
    });
}

function exitToDashboard() {
    clearInterval(AppState.timerInterval);
    switchView('dashboard-view');
}

// --- UTILS ---
function switchView(viewId) {
    DOM.dashboardView.classList.add('hidden');
    DOM.examView.classList.add('hidden');
    DOM.resultsView.classList.add('hidden');
    
    const target = document.getElementById(viewId);
    target.classList.remove('hidden');
    
    // Small delay to allow display:block to apply before animating opacity
    setTimeout(() => {
        DOM.dashboardView.classList.remove('active');
        DOM.examView.classList.remove('active');
        DOM.resultsView.classList.remove('active');
        target.classList.add('active');
    }, 10);
    
    window.scrollTo(0, 0);
}
