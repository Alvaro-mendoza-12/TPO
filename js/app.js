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
    casesTimerInterval: null,
    casesTimeLeft: 120 * 60, // 120 minutes in seconds
    completedExams: new Set(), // IDs of completed exams
    theme: 'dark'
};

// --- DOM ELEMENTS ---
const DOM = {
    // Views
    dashboardView: document.getElementById('dashboard-view'),
    examView: document.getElementById('exam-view'),
    resultsView: document.getElementById('results-view'),
    casesView: document.getElementById('cases-view'),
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
    btnShowCases: document.getElementById('btn-show-cases'),
    btnBackDashboardCases: document.getElementById('btn-back-dashboard-cases'),
    reviewContainer: document.getElementById('review-container'),
    
    // Practical Exam features
    btnSubmitPractical: document.getElementById('btn-submit-practical'),
    btnGradePractical: document.getElementById('btn-grade-practical'),
    btnLoadAnswers: document.getElementById('btn-load-answers'),
    btnPrintPractical: document.getElementById('btn-print-practical'),
    btnClearPractical: document.getElementById('btn-clear-practical'),
    casesTimerDisplay: document.getElementById('cases-timer-display'),
    textareas: document.querySelectorAll('.exam-textarea'),
    
    // Tab Navigation
    practTabBtns: document.querySelectorAll('.pract-tab-btn'),
    practExamTabs: document.querySelectorAll('.pract-exam-tab'),
    
    // Grading Modal
    gradingModal: document.getElementById('grading-modal'),
    gradingLoading: document.getElementById('grading-loading'),
    gradingResults: document.getElementById('grading-results'),
    gradingScorePath: document.getElementById('grading-score-path'),
    gradingScoreText: document.getElementById('grading-score-text'),
    gradingBreakdown: document.getElementById('grading-breakdown'),
    btnCloseGrading: document.getElementById('btn-close-grading')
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
    DOM.btnBackDashboardCases.addEventListener('click', () => {
        clearInterval(AppState.casesTimerInterval);
        exitToDashboard();
    });
    
    DOM.btnShowCases.addEventListener('click', () => {
        switchView('cases-view');
        loadPracticalExamAnswers();
        startCasesTimer();
    });
    
    // Practical Exam features
    DOM.btnSubmitPractical.addEventListener('click', () => {
        savePracticalExamAnswers();
        alert("¡Progreso guardado exitosamente! Tus respuestas están a salvo localmente.");
    });
    
    DOM.btnGradePractical.addEventListener('click', gradePracticalExam);
    
    DOM.btnLoadAnswers.addEventListener('click', () => {
        if(confirm("¿Estás seguro de que quieres sobreescribir tus respuestas actuales de todos los exámenes con el Solucionario Ideal (20/20)? Esto es excelente para estudiar.")) {
            loadPerfectAnswers();
            savePracticalExamAnswers();
        }
    });
    
    // Tabs Navigation for Exams
    DOM.practTabBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const targetId = e.target.getAttribute('data-target');
            
            // Update buttons
            DOM.practTabBtns.forEach(b => {
                b.classList.remove('active', 'btn-accent');
                b.classList.add('btn-secondary');
            });
            e.target.classList.add('active', 'btn-accent');
            e.target.classList.remove('btn-secondary');
            
            // Show Target Tab
            DOM.practExamTabs.forEach(tab => {
                tab.style.display = 'none';
                tab.classList.remove('active');
            });
            const targetTab = document.getElementById(targetId);
            if(targetTab) {
                targetTab.style.display = 'block';
                targetTab.classList.add('active');
                // Small animation
                targetTab.style.opacity = '0';
                setTimeout(()=> targetTab.style.opacity = '1', 50);
            }
        });
    });
    
    DOM.btnCloseGrading.addEventListener('click', () => {
        DOM.gradingModal.classList.add('hidden');
    });
    
    DOM.btnPrintPractical.addEventListener('click', () => {
        window.print();
    });
    
    DOM.btnClearPractical.addEventListener('click', () => {
        if(confirm("¿Estás seguro de que quieres borrar TODAS tus respuestas? Esta acción no se puede deshacer.")) {
            DOM.textareas.forEach(ta => {
                ta.value = '';
                localStorage.removeItem('tpo_pract_' + ta.id);
            });
        }
    });
    
    // Auto-save on input with debounce
    let timeout;
    DOM.textareas.forEach(ta => {
        ta.addEventListener('input', () => {
            clearTimeout(timeout);
            timeout = setTimeout(savePracticalExamAnswers, 1000);
        });
    });
    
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
    DOM.casesView.classList.add('hidden');
    
    const target = document.getElementById(viewId);
    target.classList.remove('hidden');
    
    // Small delay to allow display:block to apply before animating opacity
    setTimeout(() => {
        DOM.dashboardView.classList.remove('active');
        DOM.examView.classList.remove('active');
        DOM.resultsView.classList.remove('active');
        DOM.casesView.classList.remove('active');
        target.classList.add('active');
    }, 10);
    
    window.scrollTo(0, 0);
}

// --- Practical Exam Features ---
function savePracticalExamAnswers() {
    DOM.textareas.forEach(ta => {
        if (ta.value) {
            localStorage.setItem('tpo_pract_' + ta.id, ta.value);
        } else {
            localStorage.removeItem('tpo_pract_' + ta.id);
        }
    });
}

function loadPracticalExamAnswers() {
    DOM.textareas.forEach(ta => {
        const saved = localStorage.getItem('tpo_pract_' + ta.id);
        if (saved) {
            ta.value = saved;
        }
    });
}

function startCasesTimer() {
    clearInterval(AppState.casesTimerInterval);
    AppState.casesTimeLeft = 120 * 60; // 120 min
    updateCasesTimerDisplay();
    
    AppState.casesTimerInterval = setInterval(() => {
        AppState.casesTimeLeft--;
        updateCasesTimerDisplay();
        
        if (AppState.casesTimeLeft <= 0) {
            clearInterval(AppState.casesTimerInterval);
            alert("¡Se acabó el tiempo del examen práctico! (120 minutos)");
        }
    }, 1000);
}

function updateCasesTimerDisplay() {
    if(!DOM.casesTimerDisplay) return;
    const minutes = Math.floor(AppState.casesTimeLeft / 60);
    const seconds = AppState.casesTimeLeft % 60;
    DOM.casesTimerDisplay.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    
    if (AppState.casesTimeLeft <= 300) { // 5 minutes warning
        DOM.casesTimerDisplay.parentElement.classList.add('warning');
    } else {
        DOM.casesTimerDisplay.parentElement.classList.remove('warning');
    }
}

function gradePracticalExam() {
    let totalChars = 0;
    let allText = "";
    let emptyCount = 0;
    
    // Solo calificar las textareas visibles (del examen actual)
    const activeTab = document.querySelector('.pract-exam-tab.active');
    if (!activeTab) return;
    const activeTextareas = activeTab.querySelectorAll('.exam-textarea');
    
    activeTextareas.forEach(ta => {
        const val = ta.value.trim().toLowerCase();
        if (val.length < 10) emptyCount++;
        totalChars += val.length;
        allText += " " + val;
    });
    
    if (emptyCount > activeTextareas.length / 2) {
        alert("Por favor, responde a más preguntas del examen actual antes de calificar. Muchas están vacías o son muy cortas.");
        return;
    }
    
    // Show Modal
    DOM.gradingModal.classList.remove('hidden');
    DOM.gradingLoading.classList.remove('hidden');
    DOM.gradingResults.classList.add('hidden');
    
    setTimeout(() => {
        // Heuristic Scoring
        let scores = [0, 0, 0, 0, 0];
        
        // Criterio 1: Estructuras (Max 5)
        const kw1 = ['tradicional', 'ágil', 'agil', 'característica', 'estructura', 'mecanicista', 'orgánica', 'simple', 'funcional', 'divisional', 'híbrida'];
        let match1 = kw1.filter(w => allText.includes(w)).length;
        scores[0] = Math.min(5, Math.ceil(match1 * 0.8) + (totalChars > 500 ? 1 : 0));
        
        // Criterio 2: Similitudes/Diferencias (Max 5)
        const kw2 = ['similitud', 'diferencia', 'jerarquía', 'jerarquia', 'autoridad', 'flujo', 'información', 'vertical', 'horizontal', 'centraliza', 'descentraliza'];
        let match2 = kw2.filter(w => allText.includes(w)).length;
        scores[1] = Math.min(5, Math.ceil(match2 * 0.8) + (totalChars > 800 ? 1 : 0));
        
        // Criterio 3: Ejemplos (Max 3)
        const kw3 = ['ejemplo', 'spotify', 'uber', 'apple', 'google', 'rappi', 'bcp', 'interbank', 'danper', 'toyota', 'empresa', 'actual'];
        let match3 = kw3.filter(w => allText.includes(w)).length;
        scores[2] = Math.min(3, Math.ceil(match3 * 0.6) + (totalChars > 1000 ? 1 : 0));
        
        // Criterio 4: Tablas/Esquemas (Max 3)
        const kw4 = ['cuadro', 'esquema', 'tabla', 'comparación', 'ventaja', 'desventaja', '-', '*', '|'];
        let match4 = kw4.filter(w => allText.includes(w)).length;
        scores[3] = Math.min(3, Math.ceil(match4 * 0.6));
        
        // Criterio 5: Fundamentación Bibliográfica (Max 4)
        const kw5 = ['mintzberg', 'bauman', 'galbraith', 'sesión', 'sesion', 'teoría', 'costos', 'transacción', 'alineamiento', 'vuca'];
        let match5 = kw5.filter(w => allText.includes(w)).length;
        scores[4] = Math.min(4, Math.ceil(match5 * 0.7));
        
        // Bonus for length
        if (totalChars > 3000 && scores.reduce((a,b)=>a+b) < 18) scores[4] = Math.min(4, scores[4] + 1);
        
        // Make sure minimum is somewhat encouraging
        scores = scores.map((s, i) => Math.max(s, [2, 2, 1, 1, 1][i]));
        
        const total = scores.reduce((a, b) => a + b, 0);
        
        // Render UI
        DOM.gradingScoreText.textContent = `${total}/20`;
        DOM.gradingScorePath.style.strokeDasharray = `${(total/20)*100}, 100`;
        
        DOM.gradingScorePath.classList.remove('excellent', 'good', 'bad');
        if (total >= 16) DOM.gradingScorePath.classList.add('excellent');
        else if (total >= 11) DOM.gradingScorePath.classList.add('good');
        else DOM.gradingScorePath.classList.add('bad');
        
        DOM.gradingBreakdown.innerHTML = `
            <li><strong>Criterio 1 (Estructuras):</strong> ${scores[0]}/5 pts - <span style="opacity:0.7">${scores[0]>=4?'Excelente uso de términos conceptuales.':'Falta profundidad teórica.'}</span></li>
            <li><strong>Criterio 2 (Comparativas):</strong> ${scores[1]}/5 pts - <span style="opacity:0.7">${scores[1]>=4?'Buen análisis de jerarquía y autoridad.':'Detalla más el flujo de información.'}</span></li>
            <li><strong>Criterio 3 (Ejemplos):</strong> ${scores[2]}/3 pts - <span style="opacity:0.7">${scores[2]>=2?'Casos actuales identificados correctamente.':'Faltan ejemplos de red/ágiles.'}</span></li>
            <li><strong>Criterio 4 (Esquemas):</strong> ${scores[3]}/3 pts - <span style="opacity:0.7">${scores[3]>=2?'Organización clara.':'Añade tablas o listas para comparar mejor.'}</span></li>
            <li><strong>Criterio 5 (Bibliografía):</strong> ${scores[4]}/4 pts - <span style="opacity:0.7">${scores[4]>=3?'Buenas referencias a autores (Mintzberg/Galbraith).':'Falta citar teorías de las PPTs.'}</span></li>
        `;
        
        DOM.gradingLoading.classList.add('hidden');
        DOM.gradingResults.classList.remove('hidden');
        
    }, 2000); // 2 second fake AI delay
}

// --- Respuestas Ideales 20/20 ---
function loadPerfectAnswers() {
    const perfectAnswers = {
        // Examen 1
        'pract-e1-q1': 'Interbank presenta una Estructura Híbrida o Ambidiestra. Mantiene una estructura mecanicista tradicional para operaciones financieras reguladas (core business), pero simultáneamente ha implementado estructuras ágiles y orgánicas (squads, tribus) para innovación digital.',
        'pract-e1-q2': 'TRADICIONAL vs ÁGIL:\n1. Jerarquía: Tradicional es Vertical (Top-Down); Ágil es Horizontal (Redarquía).\n2. Autoridad: Tradicional se basa en el cargo (Supervisión Directa); Ágil se basa en el conocimiento.\n3. Flujo: Lento vs Rápido.',
        'pract-e1-q3': 'Ventajas: Innovar rápido, atraer talento joven, mejor Time-to-Market.\nDesventajas: Doble reporte, choque cultural, disonancia de incentivos.',
        'pract-e1-q4': 'Según el Modelo de Alineamiento de Galbraith (Sesión 10), se deben implementar OKRs compartidos que recompensen a las áreas tradicionales y ágiles de manera conjunta, alineando las metas.',
        'pract-e1-q5': 'Predomina la Supervisión Directa y una estructura simple (empresarial), donde el líder toma decisiones centralizadas.',
        'pract-e1-q6': 'Fue útil por ser flexible y rápida, pero al internacionalizarse la complejidad desborda al fundador (límites de control matemático de comunicación).',
        'pract-e1-q7': 'Debe migrar a una Estructura Funcional (Mecanicista) con Normalización de Procesos (ISO, manuales) para estandarizar la exportación.',

        // Examen 2
        'pract-e2-q1': 'Según Bauman, la liquidez implica adaptación. Netflix es líquida por: 1) Sin organigrama rígido, 2) Autonomía alta, 3) Modularidad de equipos, 4) Confianza en talento.',
        'pract-e2-q2': 'Mecanicista busca predictibilidad y control mediante reglas (alta formalización); Líquida busca innovación mediante descentralización y acepta el error.',
        'pract-e2-q3': '1. Spotify (Tribus/Squads). 2. Zappos (Holacracia sin jefes).',
        'pract-e2-q4': 'Rappi usa la Estandarización Algorítmica como coordinador. El algoritmo evalúa, asigna y dirige, sustituyendo a supervisores humanos para lograr hiper-escalabilidad.',
        'pract-e2-q5': 'Deben implementar Responsabilidad Social Algorítmica compartiendo riesgos con el "rider" (seguros, sueldo base) para sostenibilidad.',
        'pract-e2-q6': 'En delivery tradicional la info fluye: Cliente -> Operador -> Moto (centralizado). En Rappi fluye: Cliente <-> Algoritmo <-> Moto (descentralizado y automatizado en tiempo real).',

        // Examen 3
        'pract-e3-q1': 'Burocracia Profesional. Mecanismo de coordinación: Normalización de Habilidades (control recae en el núcleo operativo/profesores).',
        'pract-e3-q2': 'La autoridad en universidad es de "silos" verticales e independientes; en matricial, la autoridad fluye lateralmente y es compartida (múltiples reportes).',
        'pract-e3-q3': 'Crear una Estructura Matricial Débil o Comités de Integración que no destruyan la autonomía académica, combinada con estandarización solo para procesos administrativos.',
        'pract-e3-q4': 'Fase 1 (Estructura Simple) hacia Fase 2 (Crisis de Liderazgo). Pasan de supervisión directa a necesitar Estructura Funcional para dividir el trabajo.',
        'pract-e3-q5': 'Fase 1: Tareas no diferenciadas, coordinación informal.\nFase 2: Especialización departamental, descripciones de puesto, reglas.',
        'pract-e3-q6': 'Según la teoría de Costos de Transacción, crearán el departamento si los costos de negociar y supervisar abogados externos superan a los costos burocráticos internos.',

        // Examen 4
        'pract-e4-q1': 'Burocracia mecanicista: 1. Alta formalización de procesos, 2. Supervisión estricta/algorítmica, 3. Baja autonomía del núcleo, 4. Estructura piramidal para eficiencia.',
        'pract-e4-q2': 'Amazon usa un diseño híbrido ambidiestro: mecanicista estricta en operaciones logísticas (predictibilidad) y estructura orgánica en software (innovación).',
        'pract-e4-q3': '1. Gloria o Alicorp (Plantas de producción estandarizada).\n2. Cadenas de fast-food como Bembos (eficiencia de procesos).',
        'pract-e4-q4': 'Según la Sesión 14, genera riesgos psicosociales (estrés, alienación, burnout) debido a la vigilancia continua y la nula libertad de decisión.',
        'pract-e4-q5': 'Agencia: Orgánica, adaptación mutua, trabajo creativo.\nAmazon: Mecanicista, normalización de procesos, trabajo repetitivo.',
        'pract-e4-q6': 'Alineamiento de Galbraith: Recompensar no solo la rapidez, sino incorporar descansos pautados, bonos de retención y mejoras ergonómicas como parte del "star model".',

        // Examen 5
        'pract-e5-q1': 'Adopta una Estructura Divisional porque maneja múltiples productos y mercados (diversificación). Cada división (lácteos, cementos) opera como casi-empresa.',
        'pract-e5-q2': 'Normalización de Resultados: Lima no le dice a Bolivia *cómo* hacer su trabajo, sino que le fija metas de rentabilidad (ROI, Ventas) a fin de año.',
        'pract-e5-q3': 'Funcional: Especializada por función (Ventas, Finanzas). Poder centralizado.\nDivisional: Especializada por mercado/producto. Poder descentralizado a los gerentes de división.',
        'pract-e5-q4': '1. Unilever (Marcas globales).\n2. Sony (PlayStation, Cámaras, Música).',
        'pract-e5-q5': 'Desventaja: Duplicidad de costos (cada división tiene su propio depto. de marketing o RRHH). Se mitiga creando "Servicios Compartidos" centralizados.',
        'pract-e5-q6': 'Si la matriz micro-gestiona, destruye la agilidad local. La teoría divisional indica que la división debe tener autonomía operativa para responder a su mercado local.'
    };
    
    for (const [id, answer] of Object.entries(perfectAnswers)) {
        const ta = document.getElementById(id);
        if (ta) {
            ta.value = answer;
            ta.style.transition = 'background 0.3s ease';
            ta.style.background = 'rgba(74, 222, 128, 0.2)';
            setTimeout(() => {
                ta.style.background = '';
            }, 1000);
        }
    }
}
