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
    theme: 'dark',
    
    // NEW GAMIFICATION STATES
    activeTab: 'path-view',
    studyMode: 'practice', // 'practice' (instant drawer feedback) or 'exam' (timed simulation)
    questionStartTime: null, // Track time per question
    activeNodeId: 1,
    failedQuestions: [], // Incorrect question IDs for reinforcement quiz
    flashcardsQueue: [],
    currentFlashcardIndex: 0,
    currentDeckId: 1
};

// --- DATA MAPPING ---
const NodeExamsMapping = {
    1: [1, 3],
    2: [4, 11, 12],
    3: [8, 10, 18],
    4: [2, 5, 19],
    5: [6, 7, 9, 14, 15],
    6: [13, 16, 17, 20]
};

const NodeTitles = {
    1: "1. Fundamentos de Estructura",
    2: "2. Dimensiones y Contingencia",
    3: "3. Estrella de Galbraith",
    4: "4. Mintzberg Clásico",
    5: "5. Agilidad y Modernidad Líquida",
    6: "6. Casos Prácticos e Integración"
};

// --- DOM ELEMENTS ---
const DOM = {
    // Views
    dashboardView: document.getElementById('dashboard-view'),
    examView: document.getElementById('exam-view'),
    resultsView: document.getElementById('results-view'),
    casesView: document.getElementById('cases-view'),
    loadingOverlay: document.getElementById('loading-overlay'),
    
    // Gamified Views
    pathView: document.getElementById('path-view'),
    flashcardsView: document.getElementById('flashcards-view'),
    statsView: document.getElementById('stats-view'),
    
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
    btnCloseGrading: document.getElementById('btn-close-grading'),
    gradingModalNote: document.getElementById('grading-modal-note'),
    
    // AI Config Modal
    aiModal: document.getElementById('ai-modal'),
    btnConfigAi: document.getElementById('btn-config-ai'),
    btnCloseAi: document.getElementById('btn-close-ai'),
    btnCancelAi: document.getElementById('btn-cancel-ai'),
    btnSaveAi: document.getElementById('btn-save-ai'),
    aiModelSelect: document.getElementById('ai-model-select'),
    apiKeyInputs: document.querySelectorAll('.api-key-input'),
    
    // NEW GAMIFICATION ELEMENTS
    navTabBtns: document.querySelectorAll('.nav-tab-btn'),
    pathNodes: document.querySelectorAll('.path-node-container'),
    expressModal: document.getElementById('express-study-modal'),
    expressModalClose: document.getElementById('btn-close-express'),
    expressNodeTag: document.getElementById('express-node-tag'),
    expressNodeTitle: document.getElementById('express-node-title'),
    expressNodeDigest: document.getElementById('express-node-digest'),
    btnModalPractice: document.getElementById('btn-modal-practice'),
    btnModalTest: document.getElementById('btn-modal-test'),
    
    // DUOLINGO DYNAMIC ELEMENTS
    modalProgressFill: document.getElementById('modal-progress-fill'),
    modalStepText: document.getElementById('modal-step-text'),
    modalSlideContainer: document.getElementById('modal-slide-container'),
    modalGameContainer: document.getElementById('modal-game-container'),
    modalQuizContainer: document.getElementById('modal-quiz-container'),
    modalResultsContainer: document.getElementById('modal-results-container'),
    btnPlayTts: document.getElementById('btn-play-tts'),
    btnStopTts: document.getElementById('btn-stop-tts'),
    gameInstructionText: document.getElementById('game-instruction-text'),
    gamePlayground: document.getElementById('game-playground'),
    gameFeedback: document.getElementById('game-feedback'),
    gameFeedbackText: document.getElementById('game-feedback-text'),
    quizQCounter: document.getElementById('quiz-q-counter'),
    quizQuestionText: document.getElementById('quiz-question-text'),
    quizOptionsGrid: document.getElementById('quiz-options-grid'),
    duoFeedbackBanner: document.getElementById('duo-feedback-banner'),
    duoBannerIcon: document.getElementById('duo-banner-icon'),
    duoBannerVerdict: document.getElementById('duo-banner-verdict'),
    duoBannerExplanation: document.getElementById('duo-banner-explanation'),
    btnDuoNextQ: document.getElementById('btn-duo-next-q'),
    btnModalPrevStep: document.getElementById('btn-modal-prev-step'),
    btnModalNextStep: document.getElementById('btn-modal-next-step'),
    btnModalFinishLesson: document.getElementById('btn-modal-finish-lesson'),
    btnModalRetryLesson: document.getElementById('btn-modal-retry-lesson'),
    modalFooterNav: document.getElementById('modal-footer-nav'),
    completionScore: document.getElementById('completion-score'),
    completionStatusBadge: document.getElementById('completion-status-badge'),
    completionMsg: document.getElementById('completion-msg'),
    dynamicPathRoad: document.getElementById('dynamic-path-road'),

    btnTogglePractice: document.getElementById('btn-toggle-practice'),
    btnToggleTest: document.getElementById('btn-toggle-test'),
    feedbackHints: document.getElementById('feedback-hints'),
    practiceFeedbackDrawer: document.getElementById('practice-feedback-drawer'),
    drawerVerdict: document.getElementById('drawer-verdict'),
    drawerText: document.getElementById('drawer-text'),
    drawerReference: document.getElementById('drawer-reference'),
    
    flashcardBox: document.getElementById('flashcard-box'),
    btnPrevCard: document.getElementById('btn-prev-card'),
    btnNextCard: document.getElementById('btn-next-card'),
    cardCounterText: document.getElementById('card-counter-text'),
    cardFrontCategory: document.getElementById('card-front-category'),
    cardFrontText: document.getElementById('card-front-text'),
    cardBackText: document.getElementById('card-back-text'),
    cardBackRef: document.getElementById('card-back-ref'),
    flashcardDeckSelect: document.querySelector('.flashcard-deck-select'),
    
    statsTotalAnswered: document.getElementById('stats-total-answered'),
    statsAccuracy: document.getElementById('stats-accuracy'),
    statsAvgTime: document.getElementById('stats-avg-time'),
    statsNodesCompleted: document.getElementById('stats-nodes-completed'),
    masteryList: document.getElementById('mastery-list'),
    btnStartReinforcement: document.getElementById('btn-start-reinforcement')
};

// --- INITIALIZATION ---
document.addEventListener('DOMContentLoaded', initApp);

async function initApp() {
    setupTheme();
    loadProgress();
    loadHistoryData();
    await fetchAllExams();
    setupEventListeners();
    updatePathProgress();
    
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
        if (DOM.completedCount) DOM.completedCount.textContent = AppState.completedExams.size;
    }
}

function saveProgress(examId) {
    if (!examId || examId >= 800) return; // Don't save practice/reinforcement exams in completed list
    AppState.completedExams.add(examId);
    localStorage.setItem('tpo_completed_exams', JSON.stringify(Array.from(AppState.completedExams)));
    if (DOM.completedCount) DOM.completedCount.textContent = AppState.completedExams.size;
    updatePathProgress();
}

function loadHistoryData() {
    const savedFailed = localStorage.getItem('tpo_failed_questions');
    if (savedFailed) {
        AppState.failedQuestions = JSON.parse(savedFailed);
    } else {
        AppState.failedQuestions = [];
    }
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
        
        // Seed questions with metadata for easier sorting and stats
        AppState.exams.forEach(exam => {
            let nodeId = 1;
            for (const [nodeKey, examIds] of Object.entries(NodeExamsMapping)) {
                if (examIds.includes(exam.id)) {
                    nodeId = parseInt(nodeKey);
                    break;
                }
            }
            if (exam.questions) {
                exam.questions.forEach(q => {
                    q.nodeId = nodeId;
                    q.examTitle = exam.title;
                });
            }
        });
        
        renderDashboard(AppState.exams);
        initializeFlashcardDeck(1);
    } catch (error) {
        console.error("Failed to fetch exams", error);
        alert("Error cargando los datos. Por favor, asegúrate de estar ejecutando esto en un servidor web local (Live Server, http-server, etc).");
    }
}

// --- VIEW NAVIGATION ENGINE ---
function switchView(viewId) {
    const views = ['path-view', 'flashcards-view', 'stats-view', 'dashboard-view', 'cases-view', 'exam-view', 'results-view'];
    views.forEach(v => {
        const el = document.getElementById(v);
        if (el) {
            if (v === viewId) {
                el.classList.remove('hidden');
                setTimeout(() => el.classList.add('active'), 10);
            } else {
                el.classList.add('hidden');
                el.classList.remove('active');
            }
        }
    });

    // Update active state in nav buttons
    DOM.navTabBtns.forEach(btn => {
        if (btn.getAttribute('data-target') === viewId) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
    
    AppState.activeTab = viewId;
    
    // Auto-update specific views on tab enter
    if (viewId === 'stats-view') {
        renderStats();
    } else if (viewId === 'flashcards-view') {
        renderFlashcard();
    } else if (viewId === 'path-view') {
        updatePathProgress();
    } else if (viewId === 'cases-view') {
        loadPracticalExamAnswers();
        startCasesTimer();
    }
    
    if (viewId !== 'cases-view') {
        clearInterval(AppState.casesTimerInterval);
    }
    
    window.scrollTo(0, 0);
}

// --- PATH PROGRESS & LOCK CONTROLLER ---
function updatePathProgress() {
    if (!DOM.dynamicPathRoad) return;

    // Load grades from localStorage if not already present
    if (!AppState.subnodeGrades) {
        AppState.subnodeGrades = JSON.parse(localStorage.getItem('tpo_subnode_grades') || '{}');
    }

    DOM.dynamicPathRoad.innerHTML = '';

    // Add vertical connecting line
    const connectingLine = document.createElement('div');
    connectingLine.className = 'serpentine-connecting-line';
    DOM.dynamicPathRoad.appendChild(connectingLine);

    let currentModule = null;
    const order = ["1.1", "1.2", "1.3", "1.4", "2.1", "2.2", "2.3", "3.1", "3.2", "4.1", "4.2", "4.3", "5.1", "5.2", "5.3", "6.1", "6.2"];

    order.forEach((subnodeId, index) => {
        const subnode = TPO_SUBNODES[subnodeId];
        if (!subnode) return;

        // Render module header if changed
        if (subnode.module !== currentModule) {
            currentModule = subnode.module;
            const header = document.createElement('div');
            header.className = 'path-module-header glass-panel animate-fade-in';
            header.style.cssText = `
                width: 95%;
                max-width: 480px;
                text-align: center;
                padding: 0.75rem 1.5rem;
                margin-top: 2rem;
                margin-bottom: 0.5rem;
                font-family: 'Outfit';
                font-weight: 800;
                color: var(--accent-primary);
                border-left: 4px solid var(--accent-primary);
                border-radius: var(--radius-md);
                font-size: 1.05rem;
                z-index: 2;
                box-shadow: var(--shadow-sm);
                background: rgba(15, 23, 42, 0.45);
            `;
            const rawTitle = NodeTitles[subnode.module] || "";
            const cleanTitle = rawTitle.replace(/^\d+\.\s*/, '');
            header.innerHTML = `MÓDULO ${subnode.module}: ${cleanTitle}`;
            DOM.dynamicPathRoad.appendChild(header);
        }

        // Determine node status
        let status = 'locked';
        if (subnodeId === "1.1") {
            status = 'active';
        } else {
            const prevSubnodeId = order[index - 1];
            const prevGrade = AppState.subnodeGrades[prevSubnodeId];
            const prevCompleted = prevGrade !== undefined && prevGrade >= 14;
            
            if (prevCompleted || localStorage.getItem('tpo_emergency_unlocked') === 'true') {
                status = 'active';
            }
        }

        // If this subnode itself has been approved (grade >= 14), it is completed
        const currentGrade = AppState.subnodeGrades[subnodeId];
        if (currentGrade !== undefined && currentGrade >= 14) {
            status = 'completed';
        }

        // Calculate alternating offset using sine wave
        const offset = Math.sin(index * 1.25) * 80;

        // Create node container
        const nodeContainer = document.createElement('div');
        nodeContainer.className = `path-node-container ${status}`;
        nodeContainer.setAttribute('data-subnode', subnodeId);

        // Icon inside circle
        let iconHtml = '';
        if (status === 'completed') {
            iconHtml = '<i class="fa-solid fa-check"></i>';
        } else if (status === 'active') {
            iconHtml = `<span style="font-family:'Outfit'; font-weight:800; font-size:1.6rem;">${subnodeId}</span>`;
        } else {
            iconHtml = '<i class="fa-solid fa-lock"></i>';
        }

        // Badge content for scores
        let badgeHtml = '';
        if (currentGrade !== undefined) {
            const isPassed = currentGrade >= 14;
            badgeHtml = `<span class="subnode-badge ${isPassed ? 'passed' : 'failed'}">${currentGrade}/20</span>`;
        }

        nodeContainer.innerHTML = `
            <div class="node-wrapper" style="transform: translateX(${offset}px); transition: transform 0.3s ease;">
                <div class="node-circle">
                    ${iconHtml}
                    ${badgeHtml}
                </div>
                <div class="node-label">Tema ${subnodeId}: ${subnode.title}</div>
            </div>
        `;

        // Click handler
        nodeContainer.querySelector('.node-wrapper').addEventListener('click', () => {
            handleSubnodeClick(subnodeId, status);
        });

        DOM.dynamicPathRoad.appendChild(nodeContainer);
    });

    // Update stats total completed nodes
    const completedSubnodes = Object.values(AppState.subnodeGrades).filter(g => g >= 14).length;
    if (DOM.statsNodesCompleted) {
        DOM.statsNodesCompleted.textContent = `${completedSubnodes} / 17`;
    }
}

// --- DYNAMIC TPO SUBNODES DATABASE (Duolingo Path Catalog) ---
const TPO_SUBNODES = {
    "1.1": {
        id: "1.1",
        title: "El Esqueleto y Chandler",
        module: 1,
        pdfSource: "06-Sesion 08-TPO.pdf",
        keywords: ["daft", "esqueleto", "propósitos", "chandler", "estrategia", "sigue"],
        slides: [
            {
                html: `
                <div class="express-digest-section animate-fade-in">
                    <h3><i class="fa-solid fa-sitemap" style="color:var(--accent-primary);"></i> La Estructura como Esqueleto</h3>
                    <p>Richard Daft (2010) establece que la <b>estructura organizacional</b> no es un simple diagrama formal colgado en una pared. Es el <b>sistema estructurado</b> que define la división del trabajo, las líneas de autoridad formal y los mecanismos de coordinación lateral para cumplir los objetivos estratégicos.</p>
                    <div class="slide-visual-box text-center" style="margin-top: 1rem;">
                        <p style="font-size: 1rem; font-style: italic; color: var(--accent-primary); font-weight: 700; margin: 0;">
                            "La estructura es el esqueleto dinámico que sostiene la vida operativa de la empresa."
                        </p>
                    </div>
                </div>
                `,
                audioText: "La estructura organizacional según el autor Richard Daft es el sistema formal de tareas y reporte de autoridad que sostiene a la empresa. No debes verla como un dibujo estático, sino como el esqueleto dinámico que define cómo opera y se organiza el trabajo en el día a día para lograr el éxito competitivo."
            },
            {
                html: `
                <div class="express-digest-section animate-fade-in">
                    <h3><i class="fa-solid fa-clipboard-list" style="color:var(--purple);"></i> 3 Propósitos Fundamentales (Daft)</h3>
                    <p>Toda estructura organizacional es diseñada con tres intenciones básicas:</p>
                    <div class="slide-visual-box">
                        <ul style="margin: 0; padding-left: 1.2rem; font-size: 0.9rem; line-height: 1.6;">
                            <li><b>Asignar responsabilidades:</b> Definir con precisión matemática quién hace qué y quién reporta a quién, evitando vacíos de poder o duplicidades.</li>
                            <li><b>Coordinar esfuerzos:</b> Crear sistemas de enlace horizontal que sincronicen las áreas aisladas para trabajar en equipo.</li>
                            <li><b>Integrar el aprendizaje:</b> Facilitar que el conocimiento fluya entre los departamentos para innovar continuamente.</li>
                        </ul>
                    </div>
                </div>
                `,
                audioText: "Daft señala tres propósitos fundamentales del diseño estructural. Primero, asignar responsabilidades claras para evitar que las tareas se dupliquen o queden en el olvido. Segundo, coordinar los esfuerzos dispersos de las áreas. Y tercero, integrar el aprendizaje facilitando los flujos horizontales de información."
            },
            {
                html: `
                <div class="express-digest-section animate-fade-in">
                    <h3><i class="fa-solid fa-route" style="color:var(--warning);"></i> Alfred Chandler y la Estrategia (1962)</h3>
                    <p>El historiador de negocios Alfred Chandler enunció una de las verdades fundamentales del diseño organizativo:</p>
                    <div class="slide-visual-box" style="border-left: 5px solid var(--warning); background: var(--warning-light); padding: 1rem; border-radius: var(--radius-md);">
                        <h4 style="margin:0 0 0.5rem 0; color:var(--warning); font-weight:800; font-size:1.1rem;">"La estructura sigue a la estrategia"</h4>
                        <p style="margin:0; font-size:0.85rem; color:var(--text-secondary);">El diseño de las áreas y reportes debe adaptarse para ejecutar los objetivos comerciales. Si la estrategia comercial cambia radicalmente y la estructura interna se mantiene idéntica, la empresa entrará en crisis operativa y fracasará.</p>
                    </div>
                </div>
                `,
                audioText: "El célebre Alfred Chandler descubrió en 1962 que la estructura sigue a la estrategia. Esto significa que si una empresa cambia su rumbo estratégico o decide diversificar sus productos, está obligada a rediseñar su estructura organizativa para soportar ese cambio, de lo contrario colapsará."
            },
            {
                html: `
                <div class="express-digest-section animate-fade-in">
                    <h3><i class="fa-solid fa-building" style="color:var(--accent-primary);"></i> Caso BCP: Ajustando la Estrategia</h3>
                    <p>Un claro ejemplo nacional del principio de Chandler ocurrió en el <b>Banco de Crédito del Perú</b>:</p>
                    <div class="slide-visual-box" style="font-size:0.9rem;">
                        <p>Cuando el BCP adoptó una estrategia enfocada en la <b>diferenciación digital rápida</b> (con el nacimiento de Yape), su estructura jerárquica y funcional tradicional no le permitía reaccionar rápido.</p>
                        <p style="margin: 0; color: var(--accent-primary); font-weight: 700;">Solución: Crearon squads autónomos y multifuncionales que operan de forma independiente para lanzar productos en semanas en lugar de meses.</p>
                    </div>
                </div>
                `,
                audioText: "En el Perú, el Banco de Crédito ilustra perfectamente la máxima de Chandler. Al cambiar su estrategia hacia la banca digital con Yape, tuvo que transformar su estructura jerárquica tradicional y rígida por una estructura ágil de squads multidisciplinarios, logrando entregas rápidas."
            },
            {
                html: `
                <div class="express-digest-section animate-fade-in">
                    <h3><i class="fa-solid fa-microchip" style="color:var(--purple);"></i> Relevancia para Ingeniería de Sistemas</h3>
                    <p>¿Por qué el ingeniero de sistemas debe dominar el diseño organizacional?</p>
                    <div class="slide-visual-box" style="font-size: 0.9rem; line-height: 1.5;">
                        <ul style="margin:0; padding-left: 1.25rem;">
                            <li><b>Gobernanza de Información:</b> Define los flujos de datos oficiales de la empresa.</li>
                            <li><b>Gestión de Proyectos TI:</b> Determina si los equipos de desarrollo reportarán a un gerente funcional o a líderes de proyecto en redes matriciales.</li>
                            <li><b>Arquitectura de Software:</b> La Ley de Conway establece que el diseño de software de una empresa imita la estructura de comunicación de la organización.</li>
                        </ul>
                    </div>
                </div>
                `,
                audioText: "Para ti como estudiante de Ingeniería de Sistemas, la estructura define cómo se gobierna la información y cómo se organizan tus equipos de proyectos tecnológicos. Además, según la Ley de Conway, los sistemas informáticos que diseñes terminarán copiando la estructura de comunicación de la empresa."
            }
        ],
        game: {
            type: "fill",
            instruction: "Arrastra o completa las palabras en la máxima de Chandler:",
            sentence: "La _BLANK_ sigue a la _BLANK_.",
            options: ["estrategia", "estructura"],
            correct: ["estructura", "estrategia"]
        }
    },
    "1.2": {
        id: "1.2",
        title: "El Organigrama y Dimensiones",
        module: 1,
        pdfSource: "06-Sesion 08-TPO.pdf",
        keywords: ["organigrama", "jerarquía", "departamentalización", "tramo de control", "revela"],
        slides: [
            {
                html: `
                <div class="express-digest-section animate-fade-in">
                    <h3><i class="fa-solid fa-diagram-project" style="color:var(--accent-primary);"></i> ¿Qué es el Organigrama?</h3>
                    <p>El organigrama es el <b>mapa formal</b> de la estructura organizacional. Muestra gráficamente las unidades de trabajo, los niveles de autoridad, quién reporta a quién y los canales oficiales de comunicación formal.</p>
                    <div class="slide-visual-box text-center" style="background: var(--accent-light);">
                        <p style="margin:0; font-weight:700; color:var(--text-primary);">
                            ¡Atención! Es la herramienta de diagnóstico más rápida para entender la estructura oficial.
                        </p>
                    </div>
                </div>
                `,
                audioText: "El organigrama es la representación visual oficial de la estructura de la empresa. Es como una radiografía formal que muestra de forma rápida cómo están ordenadas las unidades de trabajo, las líneas jerárquicas directas y los canales formales de comunicación autorizada."
            },
            {
                html: `
                <div class="express-digest-section animate-fade-in">
                    <h3><i class="fa-solid fa-sitemap" style="color:var(--purple);"></i> Dimensión 1: Jerarquía y Autoridad</h3>
                    <p>El organigrama revela de inmediato la **diferenciación vertical** de la empresa:</p>
                    <div class="slide-visual-box" style="font-size:0.9rem;">
                        <ul>
                            <li>Muestra el número de niveles jerárquicos desde el CEO hasta los operarios.</li>
                            <li>Establece la <b>cadena de mando</b> o la línea ininterrumpida de autoridad que une a todos los miembros de la empresa.</li>
                        </ul>
                    </div>
                </div>
                `,
                audioText: "La jerarquía muestra la diferenciación vertical de la organización. Al ver el organigrama, puedes trazar de inmediato la cadena de mando ininterrumpida de la empresa, identificando con claridad los niveles jerárquicos de autoridad y supervisión vertical."
            },
            {
                html: `
                <div class="express-digest-section animate-fade-in">
                    <h3><i class="fa-solid fa-folder-tree" style="color:var(--warning);"></i> Dimensión 2: Departamentalización</h3>
                    <p>Es el criterio utilizado para agrupar las actividades individuales en unidades y áreas de negocio:</p>
                    <div class="slide-visual-box" style="font-size:0.85rem;">
                        <ul style="margin:0; padding-left:1.2rem;">
                            <li><b>Funcional:</b> Agrupa por especialidades (Finanzas, TI, Ventas).</li>
                            <li><b>Por Producto:</b> Agrupa por línea comercial (e.g. Alicorp: Consumo Masivo, Acuicultura).</li>
                            <li><b>Por Cliente:</b> Agrupa por tipo de usuario (e.g. Banca Personal vs. Banca Corporativa).</li>
                            <li><b>Por Zona Geográfica:</b> Agrupa por territorios (e.g. LATAM: Perú, Chile, Brasil).</li>
                        </ul>
                    </div>
                </div>
                `,
                audioText: "La departamentalización es el criterio de agrupación de tareas. Las empresas pueden agrupar por funciones, por productos como en el caso de Alicorp, por segmentos de clientes como en la banca, o por zonas geográficas cuando operan de forma multinacional."
            },
            {
                html: `
                <div class="express-digest-section animate-fade-in">
                    <h3><i class="fa-solid fa-users-rectangle" style="color:var(--accent-primary);"></i> Dimensión 3: Tramo de Control</h3>
                    <p>El **tramo de control** define el número de empleados que reportan de forma directa a un solo gerente o jefe:</p>
                    <div class="slide-visual-box" style="font-size: 0.9rem;">
                        <p><b>Tramo Estrecho (Organizaciones Altas):</b> Pocos subordinados por jefe. Permite supervisión minuciosa y cercana, pero genera lentitud burocrática y altos costos gerenciales.</p>
                        <p style="margin:0;"><b>Tramo Amplio (Organizaciones Planas):</b> Muchos subordinados por jefe. Fomenta la autonomía del empleado y agiliza las decisiones, pero dificulta la supervisión estricta.</p>
                    </div>
                </div>
                `,
                audioText: "El tramo de control indica cuántos colaboradores supervisa directamente cada jefe. Un tramo estrecho da un control muy minucioso pero genera estructuras altas y lentas; mientras que un tramo amplio promueve la autonomía pero exige personal capacitado y maduro."
            },
            {
                html: `
                <div class="express-digest-section animate-fade-in">
                    <h3><i class="fa-solid fa-triangle-exclamation" style="color:var(--danger);"></i> Lo que el Organigrama NO Muestra</h3>
                    <p>Es una gran herramienta, pero tiene una limitación conceptual crítica:</p>
                    <div class="slide-visual-box" style="border-left: 5px solid var(--danger); padding:1rem; font-size:0.9rem;">
                        <p style="margin:0 0 0.5rem 0; font-weight:700;"><b>La Organización Informal:</b></p>
                        <p style="margin:0;">No captura las relaciones informales de amistad, las influencias reales de poder ni los canales informales de comunicación entre compañeros. Tampoco refleja el flujo real diario del trabajo operativo.</p>
                    </div>
                </div>
                `,
                audioText: "Debes recordar que el organigrama tiene límites. No captura la organización informal, las relaciones humanas dinámicas ni las redes invisibles de influencia y comunicación real que ocurren diariamente fuera de los canales oficiales."
            }
        ],
        game: {
            type: "match",
            instruction: "Relaciona cada concepto con su definición en el organigrama:",
            pairs: [
                { left: "Tramo de control", right: "Número de empleados que reporta a un jefe" },
                { left: "Departamentalización", right: "Criterio de agrupación (función, cliente, etc.)" },
                { left: "Jerarquía", right: "Nivel vertical de autoridad en la cadena de mando" }
            ]
        }
    },
    "1.3": {
        id: "1.3",
        title: "Coordinación de Mintzberg",
        module: 1,
        pdfSource: "06-Sesion 08-TPO.pdf",
        keywords: ["mecanismos", "coordinación", "mintzberg", "ajuste mutuo", "supervisión directa", "normalización"],
        slides: [
            {
                html: `
                <div class="express-digest-section animate-fade-in">
                    <h3><i class="fa-solid fa-arrows-spin" style="color:var(--purple);"></i> El Enfoque de Henry Mintzberg</h3>
                    <p>Henry Mintzberg (1979) afirma que coordinar es el problema central del diseño organizativo. Cuanto más se divide el trabajo en especialidades, más silos rígidos se crean. Para unirlos, Mintzberg identificó 5 mecanismos:</p>
                    <div class="slide-visual-box" style="background:var(--purple-light); padding:1rem;">
                        <p style="margin:0; font-size:0.9rem; font-style:italic; font-weight:700; color:var(--purple);">
                            "Sin coordinación adecuada, la especialización en silos destruye más valor del que genera."
                        </p>
                    </div>
                </div>
                `,
                audioText: "El gran teórico Henry Mintzberg señala que la coordinación es el corazón del diseño. Si las empresas dividen mucho el trabajo por especialidades sin coordinar horizontalmente, crean silos aislados que arruinan la productividad y la colaboración."
            },
            {
                html: `
                <div class="express-digest-section animate-fade-in">
                    <h3><i class="fa-solid fa-comments" style="color:var(--accent-primary);"></i> 1. Ajuste Mutuo y 2. Supervisión Directa</h3>
                    <p>Los dos mecanismos más básicos y directos de comunicación:</p>
                    <div class="slide-visual-box" style="font-size:0.9rem;">
                        <p><b>Ajuste Mutuo:</b> La coordinación ocurre por comunicación informal directa y horizontal entre compañeros. Ideal para pequeñas startups o equipos altamente innovadores (ej: 3 programadores en una oficina sin jefe formal).</p>
                        <p style="margin:0;"><b>Supervisión Directa:</b> Un líder o jefe asume la responsabilidad del trabajo de los demás, dándoles órdenes específicas y controlando sus acciones presencialmente (ej: un capataz en una obra de construcción).</p>
                    </div>
                </div>
                `,
                audioText: "Los mecanismos más directos son el ajuste mutuo y la supervisión directa. El ajuste mutuo coordina mediante comunicación informal directa entre pares; mientras que la supervisión directa introduce a un jefe que da órdenes e instrucciones de forma personal."
            },
            {
                html: `
                <div class="express-digest-section animate-fade-in">
                    <h3><i class="fa-solid fa-scroll" style="color:var(--warning);"></i> 3. Normalización de Procesos</h3>
                    <p>La coordinación se diseña antes de empezar a trabajar, estandarizando las acciones diarias mediante documentos escritos:</p>
                    <div class="slide-visual-box" style="font-size:0.9rem;">
                        <p>El trabajo se ejecuta siguiendo detallados manuales, flujogramas y políticas escritas oficiales. El contenido de la tarea ya está predefinido.</p>
                        <p style="margin: 0; font-weight:700; color:var(--warning);">Ejemplos Clásicos: Las recetas paso a paso de McDonald's, los manuales de atención del Banco de la Nación o los protocolos tributarios de la SUNAT.</p>
                    </div>
                </div>
                `,
                audioText: "La normalización de procesos estandariza los procedimientos y tareas diarias por escrito. Las personas siguen manuales y flujogramas estrictos, como ocurre con las recetas precisas en McDonald's o con los procedimientos formales en la SUNAT."
            },
            {
                html: `
                <div class="express-digest-section animate-fade-in">
                    <h3><i class="fa-solid fa-bullseye" style="color:var(--accent-primary);"></i> 4. Normalización de Resultados</h3>
                    <p>La coordinación ocurre al estandarizar los **outputs** u objetivos finales del trabajo, dejando total libertad al colaborador sobre cómo lograrlos:</p>
                    <div class="slide-visual-box" style="font-size:0.9rem;">
                        <p>No se controlan las horas de conexión ni el método exacto utilizado, sino la entrega conforme de los resultados exigidos (calidad, volúmenes, ganancias).</p>
                        <p style="margin:0; font-weight:700; color:var(--accent-primary);">Ejemplo Común: Gerentes divisionales con metas de facturación anual o programadores con sprints cerrados de entrega de código.</p>
                    </div>
                </div>
                `,
                audioText: "La normalización de resultados estandariza los objetivos y metas finales del trabajo. Se da total autonomía en el proceso siempre que el colaborador entregue el resultado esperado, como los gerentes comerciales que reportan rentabilidad."
            },
            {
                html: `
                <div class="express-digest-section animate-fade-in">
                    <h3><i class="fa-solid fa-graduation-cap" style="color:var(--purple);"></i> 5. Normalización de Habilidades</h3>
                    <p>La coordinación se basa en la **formación previa común** y estandarizada que poseen los profesionales especializados:</p>
                    <div class="slide-visual-box" style="font-size: 0.9rem;">
                        <p>Los miembros coordinan de forma natural porque comparten el mismo marco de conocimientos certificados de sus carreras.</p>
                        <p style="margin:0; font-weight:700; color:var(--purple);">Ejemplo Clásico: Los cirujanos y anestesistas en una sala de operaciones. Saben qué hacer sin necesidad de que el director del hospital les dé un manual paso a paso durante la cirugía.</p>
                    </div>
                </div>
                `,
                audioText: "Finalmente, la normalización de habilidades coordina por los saberes y certificaciones profesionales previos de los empleados. En un quirófano, los cirujanos y médicos saben cómo sincronizarse porque comparten una misma formación universitaria especializada."
            }
        ],
        game: {
            type: "sort",
            instruction: "Clasifica cada caso en su mecanismo de coordinación correspondiente:",
            columns: ["Normalización de Procesos", "Ajuste Mutuo", "Normalización de Habilidades"],
            items: [
                { name: "Médicos cirujanos en sala de operaciones", category: "Normalización de Habilidades" },
                { name: "Paso a paso para preparar hamburguesa en Burger King", category: "Normalización de Procesos" },
                { name: "3 programadores independientes en una startup", category: "Ajuste Mutuo" },
                { name: "Manual de atención al cliente de la SUNAT", category: "Normalización de Procesos" }
            ]
        }
    },
    "1.4": {
        id: "1.4",
        title: "Las 4 Estructuras Clásicas",
        module: 1,
        pdfSource: "06-Sesion 08-TPO.pdf",
        keywords: ["funcional", "divisional", "matricial", "red", "estructuras"],
        slides: [
            {
                html: `
                <div class="express-digest-section animate-fade-in">
                    <h3><i class="fa-solid fa-building-user" style="color:var(--accent-primary);"></i> 1. Estructura Funcional</h3>
                    <p>Agrupa a las personas de acuerdo con las **funciones comunes** que desempeñan en la organización (Ventas, Finanzas, TI, Logística):</p>
                    <div class="slide-visual-box" style="font-size:0.85rem;">
                        <p><b>Ventajas:</b> Economías de escala en conocimiento especializado, supervisión efectiva por pares técnicos y uso eficiente de recursos.</p>
                        <p style="margin:0;"><b>Limitaciones:</b> Genera silos rígidos, respuesta lenta al cliente y la coordinación horizontal se hace lenta, recargando a la Gerencia General.</p>
                        <p style="margin-top:0.5rem; font-weight:700; color:var(--accent-primary);">Ejemplo Peruano: Gloria S.A. centraliza sus departamentos corporativos en Lima.</p>
                    </div>
                </div>
                `,
                audioText: "La estructura funcional agrupa al personal por sus especialidades técnicas. Esto optimiza los costos y profundiza el conocimiento del área, pero genera silos departamentales rígidos con respuestas lentas al mercado. Gloria S.A. es un gran ejemplo."
            },
            {
                html: `
                <div class="express-digest-section animate-fade-in">
                    <h3><i class="fa-solid fa-boxes-stacked" style="color:var(--purple);"></i> 2. Estructura Divisional</h3>
                    <p>En este diseño, los departamentos se agrupan de acuerdo con productos, servicios, clientes o regiones geográficas:</p>
                    <div class="slide-visual-box" style="font-size:0.85rem;">
                        <p>Cada división contiene todas las funciones necesarias (operaciones, marketing, ventas) siendo casi autosuficiente.</p>
                        <p><b>Variante por Producto:</b> Alicorp divide en Consumo Masivo y Nutrición Animal.</p>
                        <p><b>Variante por Cliente:</b> BCP divide en Banca Corporativa y Banca Personal.</p>
                        <p style="margin:0;"><b>Variante por Región:</b> LATAM Airlines divide por países (Perú, Chile, Brasil).</p>
                    </div>
                </div>
                `,
                audioText: "La estructura divisional fragmenta la organización en unidades de negocio casi independientes, divididas por productos, tipos de clientes o zonas geográficas. Es idónea para empresas grandes y diversificadas porque descentraliza el control operativo."
            },
            {
                html: `
                <div class="express-digest-section animate-fade-in">
                    <h3><i class="fa-solid fa-window-restore" style="color:var(--warning);"></i> 3. Estructura Matricial</h3>
                    <p>Combina simultáneamente dos formas de departamentalización (funcional y de proyecto/producto) creando una **doble cadena de mando**:</p>
                    <div class="slide-visual-box" style="font-size:0.85rem;">
                        <p>El empleado reporta a dos jefes en simultáneo: un gerente funcional (que le da estabilidad técnica) y un gerente de proyecto (que le da flexibilidad comercial).</p>
                        <p style="margin:0; color:var(--warning); font-weight:700;">Riesgo Principal: Conflicto continuo de autoridad y poder. Exige alta madurez organizacional.</p>
                        <p style="margin-top:0.5rem; font-weight:700;">Ejemplo: Procter & Gamble Perú reportando por marcas y funciones.</p>
                    </div>
                </div>
                `,
                audioText: "La estructura matricial cruza la departamentalización funcional con la de proyectos, instaurando una doble cadena de mando en la que los colaboradores tienen dos jefes en paralelo. Aunque maximiza la flexibilidad, su gran talón de Aquiles son los conflictos de poder."
            },
            {
                html: `
                <div class="express-digest-section animate-fade-in">
                    <h3><i class="fa-solid fa-circle-nodes" style="color:var(--accent-primary);"></i> 4. Estructura en Red (Ecosistema)</h3>
                    <p>La organización **subcontrata** la mayoría de sus funciones clave a empresas externas separadas y las coordina desde un núcleo central pequeño apoyado en la tecnología:</p>
                    <div class="slide-visual-box" style="font-size:0.85rem;">
                        <p><b>Ventajas:</b> Máxima flexibilidad operativa, alta agilidad para entornos de gran incertidumbre y nula inversión en activos físicos fijos.</p>
                        <p><b>Limitaciones:</b> Pérdida de control directo sobre los procesos subcontratados y alta dependencia de contratos contractuales.</p>
                        <p style="margin:0; font-weight:700; color:var(--accent-primary);">Ejemplo Peruano: Rappi Perú coordina restaurantes, repartidores y usuarios sin poseer activos.</p>
                    </div>
                </div>
                `,
                audioText: "La estructura en red mantiene un núcleo de gestión pequeño y externaliza todo lo demás mediante alianzas y contratos. Ofrece la máxima flexibilidad operativa ante la incertidumbre, pero su riesgo es la pérdida del control total, tal como opera Rappi."
            },
            {
                html: `
                <div class="express-digest-section animate-fade-in">
                    <h3><i class="fa-solid fa-table-columns" style="color:var(--purple);"></i> Comparativa Estratégica Integral</h3>
                    <p>No existe el diseño perfecto; toda estructura requiere equilibrar pros y contras:</p>
                    <div class="digest-table-wrapper" style="font-size:0.75rem; margin-top:0.5rem;">
                        <table class="digest-table" style="width:100%;">
                            <thead>
                                <tr><th>Estructura</th><th>Ventaja Principal</th><th>Riesgo Mayor</th></tr>
                            </thead>
                            <tbody>
                                <tr><td><b>Funcional</b></td><td>Eficiencia técnica y costos</td><td>Silos comunicativos</td></tr>
                                <tr><td><b>Divisional</b></td><td>Orientación al cliente</td><td>Duplicidad de recursos</td></tr>
                                <tr><td><b>Matricial</b></td><td>Flexibilidad y balance</td><td>Conflictos de doble reporte</td></tr>
                                <tr><td><b>En Red</b></td><td>Máxima agilidad de escala</td><td>Pérdida de control</td></tr>
                            </tbody>
                        </table>
                    </div>
                </div>
                `,
                audioText: "En resumen, no hay una estructura universal. La funcional ofrece alta eficiencia técnica a bajo costo pero genera silos. La divisional se enfoca en el cliente pero duplica recursos. La matricial da flexibilidad pero produce roces gerenciales, y la red escala sin límites pero con menos control."
            }
        ],
        game: {
            type: "match",
            instruction: "Relaciona cada tipo de estructura con su ejemplo corporativo representativo:",
            pairs: [
                { left: "Estructura Funcional", right: "Gloria S.A. (Finanzas, Ventas centralizados)" },
                { left: "Estructura Divisional por Cliente", right: "BCP (Banca Personal, Banca PYME, Corporativo)" },
                { left: "Estructura en Red Digital", right: "Rappi (Coordinación de activos externos)" }
            ]
        }
    },
    "2.1": {
        id: "2.1",
        title: "Anatomía de la Estructura",
        module: 2,
        pdfSource: "07-SesiÃ³n 09-TPO.pdf",
        keywords: ["dimensiones", "diferenciación", "formalización", "centralización", "vertical", "horizontal"],
        slides: [
            {
                html: `
                <div class="express-digest-section animate-fade-in">
                    <h3><i class="fa-solid fa-sliders" style="color:var(--purple);"></i> Dimensiones del Diseño Organizacional</h3>
                    <p>Las dimensiones describen la anatomía interna de cualquier estructura. Son variables que configuran el grado de rigidez y flexibilidad de la organización.</p>
                    <div class="slide-visual-box text-center">
                        <p style="font-size:1rem; font-weight:700; color:var(--purple);">
                            "Diferenciación, Formalización y Centralización son los tres ejes anatómicos de toda empresa."
                        </p>
                    </div>
                </div>
                `,
                audioText: "Las dimensiones estructurales describen la anatomía del diseño organizativo. Configurando de forma deliberada el nivel de diferenciación, formalización y centralización, los líderes pueden definir el grado de control y flexibilidad de su organización."
            },
            {
                html: `
                <div class="express-digest-section animate-fade-in">
                    <h3><i class="fa-solid fa-layer-group" style="color:var(--accent-primary);"></i> Las 3 Formas de Diferenciación</h3>
                    <p>La diferenciación describe cómo la organización divide y subdivide sus tareas y recursos:</p>
                    <div class="slide-visual-box" style="font-size:0.85rem; line-height: 1.5;">
                        <ul style="margin:0; padding-left:1.25rem;">
                            <li><b>Horizontal:</b> Especialización de funciones. Indica la cantidad de departamentos y tareas especializadas diferentes creadas.</li>
                            <li><b>Vertical:</b> Jerarquía y altura. Representa el número de niveles y jefaturas intermedias que separan a la gerencia del operario básico.</li>
                            <li><b>Dispersión Física:</b> Geografía. Muestra qué tan dispersas geográficamente están las plantas, almacenes y oficinas operativas.</li>
                        </ul>
                    </div>
                </div>
                `,
                audioText: "La diferenciación se divide en tres formas. La diferenciación horizontal mide la especialización y variedad de departamentos. La vertical cuantifica la cantidad de niveles jerárquicos de autoridad. Y la dispersión física representa la distancia geográfica de los activos corporativos."
            },
            {
                html: `
                <div class="express-digest-section animate-fade-in">
                    <h3><i class="fa-solid fa-file-signature" style="color:var(--warning);"></i> La Formalización</h3>
                    <p>La formalización es el grado en que la organización se apoya en reglas, manuales escritos, flujos de procesos y políticas oficiales para dirigir el comportamiento de sus miembros:</p>
                    <div class="slide-visual-box" style="font-size:0.9rem;">
                        <p><b>Alta Formalización:</b> Puestos rígidos donde el empleado tiene nula discrecionalidad y debe seguir el manual de operaciones al pie de la letra.</p>
                        <p style="margin:0;"><b>Baja Formalización:</b> Puestos flexibles donde los colaboradores resuelven contingencias usando su propio criterio.</p>
                    </div>
                </div>
                `,
                audioText: "La formalización es la cantidad de documentación y reglas escritas que guían las labores diarias. Una alta formalización limita las decisiones del empleado obligándolo a seguir el protocolo, mientras que una formalización baja fomenta la iniciativa y la solución creativa."
            },
            {
                html: `
                <div class="express-digest-section animate-fade-in">
                    <h3><i class="fa-solid fa-arrows-to-dot" style="color:var(--accent-primary);"></i> La Centralización de Autoridad</h3>
                    <p>La centralización describe el **nivel jerárquico** en el que reside el poder y la autoridad para la toma de decisiones finales en la empresa:</p>
                    <div class="slide-visual-box" style="font-size:0.9rem;">
                        <p><b>Estructura Centralizada:</b> El poder reside estrictamente en el ápice estratégico (alta gerencia). Los gerentes medios y operarios solo ejecutan órdenes.</p>
                        <p style="margin:0;"><b>Estructura Descentralizada:</b> La toma de decisiones se delega hacia los niveles jerárquicos más bajos, acelerando las respuestas operativas.</p>
                    </div>
                </div>
                `,
                audioText: "La centralización se refiere al lugar jerárquico donde se toman las decisiones. En las estructuras centralizadas el poder recae arriba en el CEO; mientras que en las descentralizadas el poder se distribuye a los niveles inferiores para dar mayor autonomía y rapidez."
            },
            {
                html: `
                <div class="express-digest-section animate-fade-in">
                    <h3><i class="fa-solid fa-scale-balanced" style="color:var(--purple);"></i> Balance y Relación Dinámica</h3>
                    <p>Las dimensiones anatómicas no operan aisladas, sino que se condicionan mutuamente de forma lógica:</p>
                    <div class="slide-visual-box" style="font-size: 0.9rem;">
                        <p>Un exceso de formalización y reglas escritas suele ir acompañado de alta centralización de decisiones críticas en el ápice.</p>
                        <p style="margin: 0; color:var(--purple); font-weight:700;">Un diseño moderno equilibra estas variables según la contingencia del mercado.</p>
                    </div>
                </div>
                `,
                audioText: "Las dimensiones anatómicas se condicionan mutuamente. Generalmente, las empresas con una formalización estricta también suelen tener alta centralización, ya que el ápice de la empresa busca controlar cada decisión basándose en el cumplimiento de los manuales."
            }
        ],
        game: {
            type: "match",
            instruction: "Relaciona cada dimensión anatómica con su característica clave:",
            pairs: [
                { left: "Diferenciación Vertical", right: "Niveles jerárquicos y altura del organigrama" },
                { left: "Formalización", right: "Grado de uso de manuales de procesos escritos" },
                { left: "Centralización", right: "Concentración del poder en el ápice estratégico" }
            ]
        }
    },
    "2.2": {
        id: "2.2",
        title: "Orgánica vs. Mecanicista",
        module: 2,
        pdfSource: "07-SesiÃ³n 09-TPO.pdf",
        keywords: ["mecanicista", "orgánica", "burnout", "estable", "turbulento", "vuca"],
        slides: [
            {
                html: `
                <div class="express-digest-section animate-fade-in">
                    <h3><i class="fa-solid fa-circle-nodes" style="color:var(--accent-primary);"></i> Burns y Stalker (1961)</h3>
                    <p>Los investigadores Tom Burns y G.M. Stalker determinaron que no existe una estructura organizativa perfecta de forma universal. Clasificaron a las empresas en dos grandes polos conceptuales según su capacidad de adaptación al entorno:</p>
                    <div class="slide-visual-box text-center" style="background:var(--accent-light);">
                        <p style="margin:0; font-weight:700; color:var(--text-primary);">
                            El diseño mecanicista frente al diseño orgánico.
                        </p>
                    </div>
                </div>
                `,
                audioText: "Tom Burns y G.M. Stalker revolucionaron el diseño en 1961 al demostrar que la estructura ideal depende del mercado. Dividieron los diseños en dos polos: las estructuras mecanicistas para la estabilidad, y las orgánicas para la turbulencia."
            },
            {
                html: `
                <div class="express-digest-section animate-fade-in">
                    <h3><i class="fa-solid fa-gears" style="color:var(--purple);"></i> La Estructura Mecanicista</h3>
                    <p>Es el diseño ideal para **entornos estables y predecibles** donde la clave competitiva es la eficiencia y la reducción de costos operativos:</p>
                    <div class="slide-visual-box" style="font-size:0.85rem; line-height:1.5;">
                        <ul style="margin:0; padding-left:1.25rem;">
                            <li><b>Alta formalización:</b> Reglas y manuales estrictos que guían todo.</li>
                            <li><b>Alta centralización:</b> Las decisiones recaen estrictamente en la alta dirección.</li>
                            <li><b>Comunicación vertical:</b> Las directrices fluyen de arriba hacia abajo formalmente.</li>
                            <li><b>Tareas especializadas:</b> Roles fijos y muy delimitados.</li>
                        </ul>
                        <p style="margin-top:0.5rem; font-weight:700; color:var(--purple);">Ejemplos: Entidades reguladoras del estado, líneas de producción masiva en fábricas.</p>
                    </div>
                </div>
                `,
                audioText: "La estructura mecanicista se caracteriza por una alta formalización y centralización, con canales formales verticales y tareas extremadamente especializadas y rígidas. Es idónea para mercados predecibles y estables donde la eficiencia de costos es la prioridad."
            },
            {
                html: `
                <div class="express-digest-section animate-fade-in">
                    <h3><i class="fa-solid fa-leaf" style="color:var(--warning);"></i> La Estructura Orgánica</h3>
                    <p>Es el diseño óptimo para **entornos dinámicos, turbulentos e inciertos** donde la velocidad de adaptación es la mayor ventaja del negocio:</p>
                    <div class="slide-visual-box" style="font-size:0.85rem; line-height:1.5;">
                        <ul style="margin:0; padding-left:1.25rem;">
                            <li><b>Baja formalización:</b> Se prefiere la flexibilidad ante las reglas rígidas.</li>
                            <li><b>Alta descentralización:</b> El poder de decisión se otorga a los operarios.</li>
                            <li><b>Comunicación horizontal:</b> La información fluye directamente entre departamentos.</li>
                            <li><b>Roles fluidos:</b> El personal colabora dinámicamente según la necesidad.</li>
                        </ul>
                        <p style="margin-top:0.5rem; font-weight:700; color:var(--warning);">Ejemplos: Consultoras estratégicas de TI, agencias de publicidad creativa.</p>
                    </div>
                </div>
                `,
                audioText: "La estructura orgánica destaca por ser altamente flexible, descentralizada y colaborativa, con roles fluidos y comunicación principalmente horizontal. Es la mejor opción ante mercados de alta volatilidad donde reaccionar rápido es vital para sobrevivir."
            },
            {
                html: `
                <div class="express-digest-section animate-fade-in">
                    <h3><i class="fa-solid fa-hurricane" style="color:var(--danger);"></i> La Incertidumbre del Entorno VUCA</h3>
                    <p>Los entornos del siglo XXI se describen bajo la sigla militar **VUCA**:</p>
                    <div class="slide-visual-box" style="font-size:0.9rem;">
                        <p><b>V</b>olatilidad, <b>U</b>ncertainty (Incertidumbre), <b>C</b>omplejidad y <b>A</b>mbigüedad.</p>
                        <p style="margin:0; font-weight:700; color:var(--danger);">Bajo un entorno VUCA (ej: crisis sanitarias globales, disrupción por Inteligencia Artificial), los diseños mecanicistas colapsan por su lentitud. La agilidad orgánica se vuelve obligatoria.</p>
                    </div>
                </div>
                `,
                audioText: "En el siglo veintiuno, las empresas navegan entornos VUCA, caracterizados por la volatilidad, incertidumbre, complejidad y ambigüedad. En este contexto de disrupción constante, los diseños mecanicistas fallan por lentos y las organizaciones requieren organicidad para cambiar de rumbo."
            },
            {
                html: `
                <div class="express-digest-section animate-fade-in">
                    <h3><i class="fa-solid fa-table-cells" style="color:var(--accent-primary);"></i> Resumen de Diferencias Clave</h3>
                    <p>Contrastemos ambos modelos de diseño según sus dimensiones fundamentales:</p>
                    <div class="digest-table-wrapper" style="font-size:0.75rem; margin-top:0.5rem;">
                        <table class="digest-table" style="width:100%;">
                            <thead>
                                <tr><th>Dimensión</th><th>Mecanicista</th><th>Orgánica</th></tr>
                            </thead>
                            <tbody>
                                <tr><td><b>Entorno</b></td><td>Estable, predecible</td><td>Dinámico, turbulento</td></tr>
                                <tr><td><b>Decisión</b></td><td>Centralizada en CEO</td><td>Descentralizada en equipos</td></tr>
                                <tr><td><b>Especialización</b></td><td>Alta, tareas fijas</td><td>Baja, roles fluidos</td></tr>
                                <tr><td><b>Mecanismo</b></td><td>Normalización procesos</td><td>Ajuste mutuo</td></tr>
                            </tbody>
                        </table>
                    </div>
                </div>
                `,
                audioText: "Para resumir, las estructuras mecanicistas centralizan las decisiones en el CEO y estandarizan tareas para mercados estables; en cambio, las estructuras orgánicas descentralizan la autoridad y usan el ajuste mutuo informal para adaptarse dinámicamente a la turbulencia."
            }
        ],
        game: {
            type: "sort",
            instruction: "Clasifica cada característica según corresponda al diseño Mecanicista u Orgánico:",
            columns: ["Diseño Mecanicista", "Diseño Orgánico"],
            items: [
                { name: "Alta centralización de decisiones en el CEO", category: "Diseño Mecanicista" },
                { name: "Roles fluidos y adaptables por proyectos", category: "Diseño Orgánico" },
                { name: "Canales formales de comunicación vertical", category: "Diseño Mecanicista" },
                { name: "Coordinación basada en el Ajuste Mutuo", category: "Diseño Orgánico" }
            ]
        }
    },
    "2.3": {
        id: "2.3",
        title: "Contingencia Tecnológica y Tamaño",
        module: 2,
        pdfSource: "07-SesiÃ³n 09-TPO.pdf",
        keywords: ["woodward", "contingencia", "tecnología", "lotes", "masiva", "continua", "tamaño"],
        slides: [
            {
                html: `
                <div class="express-digest-section animate-fade-in">
                    <h3><i class="fa-solid fa-arrows-to-eye" style="color:var(--accent-primary);"></i> Joan Woodward (1965)</h3>
                    <p>La investigadora Joan Woodward estudió 100 empresas manufactureras británicas y demostró científicamente que **la tecnología de producción determina la estructura óptima**:</p>
                    <div class="slide-visual-box text-center">
                        <p style="font-size:1rem; font-style:italic; font-weight:700; color:var(--accent-primary);">
                            "Las empresas con mejor desempeño tenían estructuras perfectamente alineadas con su tipo de tecnología."
                        </p>
                    </div>
                </div>
                `,
                audioText: "Joan Woodward demostró en 1965 que no existe una estructura óptima universal. Su investigación con cien empresas británicas evidenció que el tipo de tecnología utilizada en la producción de bienes determina de forma contingente cuál es el mejor diseño organizativo."
            },
            {
                html: `
                <div class="express-digest-section animate-fade-in">
                    <h3><i class="fa-solid fa-palette" style="color:var(--purple);"></i> 1. Producción Unitaria o Lotes Pequeños</h3>
                    <p>Los productos se fabrican **a pedido del cliente o de forma artesanal**, por lo que cada unidad es diferente y única:</p>
                    <div class="slide-visual-box" style="font-size:0.9rem;">
                        <p><b>Estructura Óptima:</b> Orgánica. Requiere pocos niveles jerárquicos, baja formalización y una alta comunicación informal (Ajuste Mutuo) entre operarios altamente calificados.</p>
                        <p style="margin: 0; font-weight:700; color:var(--purple);">Ejemplos actuales: Estudios de arquitectura, desarrollo de software a medida, talleres de sastrería fina.</p>
                    </div>
                </div>
                `,
                audioText: "La producción unitaria o por lotes pequeños manufactura productos personalizados y a medida del cliente. Su estructura óptima es orgánica, debido a que requiere una alta comunicación informal y una gran flexibilidad técnica para responder a los requerimientos cambiantes."
            },
            {
                html: `
                <div class="express-digest-section animate-fade-in">
                    <h3><i class="fa-solid fa-industry" style="color:var(--warning);"></i> 2. Producción Masiva o en Serie</h3>
                    <p>Se fabrican **grandes volúmenes de productos estandarizados** en líneas de ensamblaje masivas:</p>
                    <div class="slide-visual-box" style="font-size:0.9rem;">
                        <p><b>Estructura Óptima:</b> Mecanicista. Para maximizar la velocidad y reducir costos, se requiere alta división del trabajo, gran cantidad de manuales escritos y centralización estricta.</p>
                        <p style="margin:0; font-weight:700; color:var(--warning);">Ejemplos actuales: Fábricas automotrices, líneas de producción láctea (Gloria S.A.), ensambladoras de electrodomésticos.</p>
                    </div>
                </div>
                `,
                audioText: "La producción masiva genera grandes volúmenes de artículos totalmente idénticos. Su diseño ideal es mecanicista, ya que depende de una rígida división del trabajo y de manuales estandarizados detallados que garanticen la máxima velocidad con menores costos."
            },
            {
                html: `
                <div class="express-digest-section animate-fade-in">
                    <h3><i class="fa-solid fa-filter" style="color:var(--accent-primary);"></i> 3. Producción Continua</h3>
                    <p>El proceso de producción es **ininterrumpido (las 24 horas)**, automatizado y gestionado por ingenieros desde salas de control digital:</p>
                    <div class="slide-visual-box" style="font-size:0.9rem;">
                        <p><b>Estructura Óptima:</b> Orgánica. Al automatizarse el trabajo rutinario, los operarios son especialistas técnicos que gestionan excepciones complejas mediante la coordinación horizontal por resultados.</p>
                        <p style="margin:0; font-weight:700; color:var(--accent-primary);">Ejemplos actuales: Refinerías de petróleo, plantas industriales de tratamiento de agua potable, data centers corporativos.</p>
                    </div>
                </div>
                `,
                audioText: "La producción de proceso continuo opera de forma automatizada las veinticuatro horas. Curiosamente, su estructura óptima vuelve a ser orgánica, ya que las tareas rutinarias son hechas por máquinas, y los operarios son técnicos dedicados a resolver emergencias en equipo."
            },
            {
                html: `
                <div class="express-digest-section animate-fade-in">
                    <h3><i class="fa-solid fa-minimize" style="color:var(--purple);"></i> El Impacto del Tamaño y Ciclo de Vida</h3>
                    <p>Además de la tecnología, el **tamaño** de la empresa es una contingencia crucial en el diseño:</p>
                    <div class="slide-visual-box" style="font-size: 0.9rem;">
                        <p><b>Startups Pequeñas:</b> Baja formalización y centralizadas en el fundador.</p>
                        <p style="margin:0;"><b>Corporaciones Grandes:</b> Al crecer en personal, se ven obligadas a formalizarse, definir manuales y descentralizar responsabilidades para evitar cuellos de botella en la toma de decisiones.</p>
                    </div>
                </div>
                `,
                audioText: "El tamaño de la organización también impacta el diseño. Las empresas pequeñas inician con poca formalización y mucha comunicación directa, pero al expandirse, se ven obligadas a documentar reglas escritas y descentralizar decisiones para evitar atascos operativos."
            }
        ],
        game: {
            type: "match",
            instruction: "Relaciona cada tecnología de Woodward con su estructura óptima:",
            pairs: [
                { left: "Producción por Lotes Pequeños", right: "Estructura Orgánica para alta flexibilidad" },
                { left: "Producción Masiva estándar", right: "Estructura Mecanicista para máxima eficiencia" },
                { left: "Proceso Continuo automatizado", right: "Estructura Orgánica basada en expertos" }
            ]
        }
    },
    "3.1": {
        id: "3.1",
        title: "Los 5 Vértices de Galbraith",
        module: 3,
        pdfSource: "08-SesiÃ³n 10-TPO.pdf",
        keywords: ["estrella", "galbraith", "vértices", "alineamiento", "diseño", "dimensiones"],
        slides: [
            {
                html: `
                <div class="express-digest-section animate-fade-in">
                    <h3><i class="fa-solid fa-star" style="color:var(--warning);"></i> Modelo Estrella de Jay Galbraith</h3>
                    <p>Jay Galbraith enseña en su teoría del diseño que una organización exitosa no depende únicamente de su organigrama. El diseño organizativo consta de **5 vértices interconectados** que forman una estrella y deben estar alineados:</p>
                    <div class="slide-visual-box text-center" style="background:var(--warning-light);">
                        <p style="margin:0; font-weight:700; color:var(--warning);">
                            Estrategia, Estructura, Procesos, Recompensas y Personal.
                        </p>
                    </div>
                </div>
                `,
                audioText: "El Modelo Estrella de Jay Galbraith establece que la efectividad no radica solo en el organigrama. Un diseño bien balanceado exige un alineamiento armonioso entre cinco vértices estratégicos. Si descuidas uno de ellos, se sabotea el éxito de toda la empresa."
            },
            {
                html: `
                <div class="express-digest-section animate-fade-in">
                    <h3><i class="fa-solid fa-bullseye" style="color:var(--accent-primary);"></i> 1. Estrategia y 2. Estructura</h3>
                    <p>Los dos primeros pilares que definen el rumbo y el poder en la organización:</p>
                    <div class="slide-visual-box" style="font-size:0.9rem;">
                        <p><b>Estrategia:</b> Es el pilar de inicio. Define la visión de la empresa, las metas a largo plazo y las ventajas competitivas en el mercado.</p>
                        <p style="margin:0;"><b>Estructura:</b> Determina dónde reside la autoridad formal de decisión y cómo se agrupan las áreas operativas (criterio de departamentalización).</p>
                    </div>
                </div>
                `,
                audioText: "Los dos primeros vértices son la estrategia y la estructura. La estrategia establece el rumbo y objetivos comerciales que guiarán la ventaja competitiva. La estructura materializa el poder, definiendo los canales formales y dónde residen las decisiones operativas."
            },
            {
                html: `
                <div class="express-digest-section animate-fade-in">
                    <h3><i class="fa-solid fa-arrows-split-up-and-left" style="color:var(--purple);"></i> 3. Procesos (Información Horizontal)</h3>
                    <p>Los **procesos** determinan el flujo de datos e información a través de toda la estructura de la empresa:</p>
                    <div class="slide-visual-box" style="font-size:0.9rem;">
                        <p>Son los mecanismos de control e información lateral que rompen las barreras departamentales tradicionales, garantizando que el trabajo fluya de forma horizontal sin atascarse.</p>
                        <p style="margin:0; font-weight:700; color:var(--purple);">Ejemplo: Flujos integrados por ERPs SAP, reuniones de sincronización entre áreas o comités de desarrollo.</p>
                    </div>
                </div>
                `,
                audioText: "El tercer vértice son los procesos, que definen cómo fluyen los datos y la información a lo largo de la estructura. Son los canales de comunicación y control lateral que permiten romper los silos departamentales, agilizando el flujo diario del trabajo."
            },
            {
                html: `
                <div class="express-digest-section animate-fade-in">
                    <h3><i class="fa-solid fa-award" style="color:var(--accent-primary);"></i> 4. Recompensas (Los Incentivos)</h3>
                    <p>El pilar que define los motivadores económicos y de reconocimiento en la organización:</p>
                    <div class="slide-visual-box" style="font-size:0.9rem;">
                        <p>Mide el desempeño a través de indicadores clave, bonos anuales, metas y ascensos profesionales.</p>
                        <p style="margin:0; font-weight:700; color:var(--accent-primary);">Principio: Los incentivos deben premiar las conductas que la estrategia exige. Si la estrategia requiere colaboración pero las recompensas premian solo metas individuales de silo, el diseño fallará por incoherencia.</p>
                    </div>
                </div>
                `,
                audioText: "El cuarto vértice, las recompensas, gestiona los incentivos y métricas de desempeño del personal. Estos deben recompensar las conductas deseadas. Si premias únicamente los logros individuales de silos pero tu estrategia pide trabajo colaborativo, las personas elegirán su beneficio individual."
            },
            {
                html: `
                <div class="express-digest-section animate-fade-in">
                    <h3><i class="fa-solid fa-users" style="color:var(--purple);"></i> 5. Personal (Talento y Cultura)</h3>
                    <p>Este vértice define las políticas de selección de personal, la formación corporativa, el desarrollo del talento y la cultura organizacional:</p>
                    <div class="slide-visual-box" style="font-size:0.9rem;">
                        <p>Alinea los conocimientos y competencias de las personas con el modelo operativo. Un gran diseño organizativo es inútil si la empresa no selecciona personal compatible con esa cultura de trabajo.</p>
                    </div>
                </div>
                `,
                audioText: "El quinto vértice es el personal. Representa la selección de talento, la capacitación técnica y la compatibilidad cultural. Ninguna estructura, por más inteligente que sea, funcionará de manera efectiva si carece del talento humano y competencias adecuadas para operarla."
            }
        ],
        game: {
            type: "match",
            instruction: "Relaciona cada vértice de la Estrella de Galbraith con su definición técnica:",
            pairs: [
                { left: "Estrategia", right: "Establece las metas, visión y dirección del negocio" },
                { left: "Recompensas", right: "Incentivos y métricas de desempeño para el personal" },
                { left: "Procesos", right: "Flujo de información y sistemas de control lateral" }
            ]
        }
    },
    "3.2": {
        id: "3.2",
        title: "Coherencia y Disonancia",
        module: 3,
        pdfSource: "08-SesiÃ³n 10-TPO.pdf",
        keywords: ["disonancia", "coherencia", "alineamiento", "incoherencia", "sabotea"],
        slides: [
            {
                html: `
                <div class="express-digest-section animate-fade-in">
                    <h3><i class="fa-solid fa-link-slash" style="color:var(--danger);"></i> ¿Qué es la Disonancia de Diseño?</h3>
                    <p>La **disonancia de diseño** ocurre cuando las variables o vértices de la Estrella de Galbraith se contradicen abiertamente entre sí en el día a día:</p>
                    <div class="slide-visual-box" style="border-left: 5px solid var(--danger); background: var(--danger-bg); padding:1rem; font-size:0.9rem;">
                        <p style="margin:0 0 0.5rem 0; font-weight:700; color:var(--danger);">Ejemplo de Incoherencia Crítica:</p>
                        <p style="margin:0;">Exigir que las áreas comerciales operen en equipos ágiles multidisciplinarios y colaboren de forma horizontal (Estructura y Procesos), pero recompensar y dar bonos a los empleados únicamente por su desempeño individual (Recompensas).</p>
                    </div>
                </div>
                `,
                audioText: "La disonancia de diseño ocurre cuando los vértices se contradicen directamente. Un ejemplo típico es exigirle agilidad lateral a tus empleados pero seguir evaluando y entregándoles bonificaciones en base a su desempeño aislado por silos funcionales."
            },
            {
                html: `
                <div class="express-digest-section animate-fade-in">
                    <h3><i class="fa-solid fa-triangle-exclamation" style="color:var(--warning);"></i> Consecuencias de la Disonancia</h3>
                    <p>Cuando la disonancia se instala en la organización, sabotea silenciosamente la ejecución de la estrategia competitiva:</p>
                    <div class="slide-visual-box" style="font-size:0.9rem;">
                        <ul style="margin:0; padding-left:1.25rem;">
                            <li><b>Frustración y Confusión:</b> El empleado no comprende a qué comportamiento darle prioridad.</li>
                            <li><b>Lentitud de Respuesta:</b> El trabajo horizontal se sabotea por las peleas de poder internas.</li>
                            <li><b>Pérdida de Dinero:</b> Procesos ineficientes con silos refractarios al cambio.</li>
                        </ul>
                    </div>
                </div>
                `,
                audioText: "Las consecuencias de la disonancia son sumamente destructivas. Generan frustración y confusión en tus colaboradores, lentitud ante las necesidades de tus clientes, y graves pérdidas de rentabilidad debido a guerras internas por objetivos departamentales opuestos."
            },
            {
                html: `
                <div class="express-digest-section animate-fade-in">
                    <h3><i class="fa-solid fa-layer-group" style="color:var(--purple);"></i> Diseño en Capas (Layered Design)</h3>
                    <p>Galbraith propone superar la disonancia mediante un diseño estructurado en capas. No basta con dibujar un nuevo organigrama, debes diseñar a la par:</p>
                    <div class="slide-visual-box" style="font-size:0.85rem; line-height:1.5;">
                        <ol style="margin:0; padding-left:1.25rem;">
                            <li><b>La Estructura Formal:</b> El reparto oficial del poder de decisión.</li>
                            <li><b>Los Procesos Horizontales:</b> Cómo se comunicarán las distintas divisiones.</li>
                            <li><b>Los Sistemas de Gestión del Talento:</b> Cómo seleccionamos y recompensamos conductas colaborativas.</li>
                        </ol>
                    </div>
                </div>
                `,
                audioText: "Para superar la disonancia, Galbraith propone diseñar en capas. No te limites a cambiar los puestos y reportes del organigrama formal; debes definir al mismo tiempo los procesos horizontales de comunicación y los incentivos para tu personal."
            },
            {
                html: `
                <div class="express-digest-section animate-fade-in">
                    <h3><i class="fa-solid fa-arrows-rotate" style="color:var(--accent-primary);"></i> Principio de Iteración Continua</h3>
                    <p>El diseño organizacional no es un evento administrativo único que se realiza cada cinco años. Es un **proceso vivo y continuo**:</p>
                    <div class="slide-visual-box" style="font-size:0.9rem;">
                        <p>Los modelos híbridos y complejos deben iterarse y ajustarse constantemente a medida que el negocio acumula aprendizaje, la competencia lanza innovaciones y el entorno cambia de rumbo.</p>
                    </div>
                </div>
                `,
                audioText: "El diseño organizativo no es una tarea de una sola vez. Es un proceso continuo e iterativo. A medida que el entorno cambia y que la empresa acumula experiencia práctica, la estructura debe irse adaptando y optimizando de forma constante."
            },
            {
                html: `
                <div class="express-digest-section animate-fade-in">
                    <h3><i class="fa-solid fa-check-double" style="color:var(--purple);"></i> El Veredicto de Galbraith</h3>
                    <p>El mensaje central que debes recordar para tu examen sobre Jay Galbraith:</p>
                    <div class="slide-visual-box text-center" style="background:var(--purple-light);">
                        <p style="margin:0; font-size:0.95rem; font-weight:700; color:var(--purple);">
                            "El diseño organizacional exitoso reside en la coherencia de todo el sistema."
                        </p>
                    </div>
                </div>
                `,
                audioText: "El mensaje central que debes recordar es que la coherencia integral del sistema de diseño es el verdadero factor crítico. Los cinco vértices de tu estrella organizativa deben mirar y tirar hacia el mismo objetivo estratégico."
            }
        ],
        game: {
            type: "fill",
            instruction: "Completa la idea de Galbraith sobre las contradicciones de diseño:",
            sentence: "Se genera una _BLANK_ cuando la estructura exige agilidad pero las recompensas fomentan el individualismo y silos.",
            options: ["disonancia", "armonía"],
            correct: ["disonancia", "armonía"]
        }
    },
    "4.1": {
        id: "4.1",
        title: "Los 5 Pilares de Mintzberg",
        module: 4,
        pdfSource: "09-Sesion11-TPO.pdf",
        keywords: ["ápice", "línea media", "núcleo", "tecnoestructura", "staff", "pilares", "partes"],
        slides: [
            {
                html: `
                <div class="express-digest-section animate-fade-in">
                    <h3><i class="fa-solid fa-cubes" style="color:var(--purple);"></i> La Estructura de Mintzberg (1979)</h3>
                    <p>Henry Mintzberg establece que toda organización compleja consta de **cinco componentes o pilares básicos** que actúan interconectados:</p>
                    <div class="slide-visual-box text-center" style="background:var(--purple-light);">
                        <p style="margin:0; font-weight:700; color:var(--purple);">
                            Ápice, Línea Media, Núcleo de Operaciones, Tecnoestructura y Staff de Apoyo.
                        </p>
                    </div>
                </div>
                `,
                audioText: "Henry Mintzberg postuló en 1979 que toda organización, sin importar su industria, está conformada por cinco pilares anatómicos principales que colaboran entre sí. Entender estas cinco partes te permitirá diagnosticar la estructura."
            },
            {
                html: `
                <div class="express-digest-section animate-fade-in">
                    <h3><i class="fa-solid fa-shield-halved" style="color:var(--accent-primary);"></i> Ápice Estratégico y Núcleo Operativo</h3>
                    <p>Los dos extremos de la jerarquía de una organización:</p>
                    <div class="slide-visual-box" style="font-size:0.9rem;">
                        <p><b>Ápice Estratégico:</b> La alta dirección (Directorio, Gerente General, CEO). Su rol principal es garantizar que la empresa cumpla su misión, diseñando la visión y estrategia global.</p>
                        <p style="margin:0;"><b>Núcleo de Operaciones:</b> Los trabajadores que realizan el trabajo básico de producción de bienes o entrega de servicios directos a los clientes.</p>
                    </div>
                </div>
                `,
                audioText: "En los extremos de la organización se ubican el ápice estratégico y el núcleo operativo. El ápice está constituido por la alta dirección responsable del rumbo global, mientras que el núcleo lo conforman quienes producen directamente los bienes o servicios."
            },
            {
                html: `
                <div class="express-digest-section animate-fade-in">
                    <h3><i class="fa-solid fa-grip-lines-vertical" style="color:var(--warning);"></i> La Línea Media</h3>
                    <p>Es la cadena de **gerentes intermedios** que une al ápice estratégico con el núcleo de operaciones:</p>
                    <div class="slide-visual-box" style="font-size:0.9rem;">
                        <p>Su función es servir de enlace vertical, transmitiendo las metas y directivas del ápice corporativo hacia abajo, supervisando directamente a los jefes de equipo de primera línea e informando sobre el avance diario de las operaciones.</p>
                    </div>
                </div>
                `,
                audioText: "La línea media está conformada por las gerencias intermedias. Sirven como un canal de enlace e información bidireccional, traduciendo las visiones y planes estratégicos del ápice a metas concretas para el núcleo de operaciones."
            },
            {
                html: `
                <div class="express-digest-section animate-fade-in">
                    <h3><i class="fa-solid fa-calculator" style="color:var(--accent-primary);"></i> La Tecnoestructura</h3>
                    <p>Los analistas y profesionales encargados de diseñar y proponer mejoras en los métodos de trabajo de los demás:</p>
                    <div class="slide-visual-box" style="font-size:0.9rem;">
                        <p><b>Su Rol Dominante:</b> Estandarizan los procesos de la empresa (normalización). No ejecutan ni supervisan directamente la producción, sino que diseñan las reglas del juego.</p>
                        <p style="margin:0; font-weight:700; color:var(--accent-primary);">Ejemplos: Analistas de procesos, auditores contables, ingenieros de calidad, estandarizadores de TI.</p>
                    </div>
                </div>
                `,
                audioText: "La tecnoestructura está compuesta por analistas especializados que no fabrican nada directamente, sino que diseñan los manuales y procesos operativos. Son los responsables de la normalización del trabajo en la organización."
            },
            {
                html: `
                <div class="express-digest-section animate-fade-in">
                    <h3><i class="fa-solid fa-handshake-angle" style="color:var(--purple);"></i> El Staff de Apoyo</h3>
                    <p>Las unidades especializadas destinadas a proporcionar un **soporte indirecto** a las actividades esenciales de la empresa:</p>
                    <div class="slide-visual-box" style="font-size:0.9rem;">
                        <p>No forman parte del núcleo productivo directo ni estandarizan los procesos de los demás, sino que brindan servicios de asistencia general.</p>
                        <p style="margin:0; font-weight:700; color:var(--purple);">Ejemplos: El área de Asesoría Legal corporativa, servicios de mantenimiento de oficinas, seguridad de planta o cafetería.</p>
                    </div>
                </div>
                `,
                audioText: "El staff de apoyo son unidades que brindan asistencia indirecta a la empresa. No forman parte del flujo de operaciones pero son indispensables, tales como el departamento legal, la seguridad física o el soporte de sistemas."
            }
        ],
        game: {
            type: "sort",
            instruction: "Clasifica cada puesto en la parte de la organización de Mintzberg correcta:",
            columns: ["Ápice Estratégico", "Tecnoestructura", "Staff de Apoyo"],
            items: [
                { name: "Gerencia General y CEO corporativo", category: "Ápice Estratégico" },
                { name: "Analista de Tiempos y Procesos / Estandarizadores", category: "Tecnoestructura" },
                { name: "Asesor Legal / Abogados de la empresa", category: "Staff de Apoyo" },
                { name: "Área de Limpieza y Seguridad de planta", category: "Staff de Apoyo" }
            ]
        }
    },
    "4.2": {
        id: "4.2",
        title: "Estructura Simple y Burocracia Mecánica",
        module: 4,
        pdfSource: "09-Sesion11-TPO.pdf",
        keywords: ["simple", "maquinal", "mecánica", "burocracia", "ápice", "tecnoestructura"],
        slides: [
            {
                html: `
                <div class="express-digest-section animate-fade-in">
                    <h3><i class="fa-solid fa-cube" style="color:var(--accent-primary);"></i> Configuraciones Estructurales</h3>
                    <p>Mintzberg agrupó a las organizaciones en configuraciones o modelos puros según **cuál de los cinco pilares predomina** y **qué mecanismo de coordinación domina** en el diseño. Veremos las dos primeras.</p>
                    <div class="slide-visual-box text-center">
                        <p style="font-size:1rem; font-weight:700; color:var(--accent-primary);">
                            Estructura Simple frente a Burocracia Mecánica.
                        </p>
                    </div>
                </div>
                `,
                audioText: "Mintzberg descubrió que las partes de una organización se agrupan de formas lógicas. Creó cinco configuraciones puras. La primera es la estructura simple, dominada por el líder, y la segunda es la burocracia maquinal, dominada por las reglas."
            },
            {
                html: `
                <div class="express-digest-section animate-fade-in">
                    <h3><i class="fa-solid fa-bolt" style="color:var(--purple);"></i> 1. La Estructura Simple</h3>
                    <p>Es la configuración básica, plana, ágil y altamente centralizada:</p>
                    <div class="slide-visual-box" style="font-size:0.85rem; line-height:1.5;">
                        <ul style="margin:0; padding-left:1.25rem;">
                            <li><b>Parte Dominante:</b> El **Ápice Estratégico** (el fundador o dueño).</li>
                            <li><b>Mecanismo de Coordinación:</b> **Supervisión Directa**.</li>
                            <li><b>Características:</b> Nula formalización de procesos, tramos de control muy amplios y flexibilidad extrema.</li>
                            <li><b>Ejemplos:</b> Startups en fase semilla, bodegas de barrio o consultorías pequeñas.</li>
                        </ul>
                    </div>
                </div>
                `,
                audioText: "La estructura simple es la configuración clásica de las empresas nacientes. Está dominada por el ápice estratégico, es decir por el dueño, y coordina a través de supervisión directa personal, careciendo de formalización pero con alta flexibilidad."
            },
            {
                html: `
                <div class="express-digest-section animate-fade-in">
                    <h3><i class="fa-solid fa-gears" style="color:var(--warning);"></i> 2. La Burocracia Mecánica (Maquinal)</h3>
                    <p>Es el modelo puro diseñado para la **eficiencia a gran escala**, con puestos de trabajo rígidos y altamente estandarizados:</p>
                    <div class="slide-visual-box" style="font-size:0.85rem; line-height:1.5;">
                        <ul style="margin:0; padding-left:1.25rem;">
                            <li><b>Parte Dominante:</b> La **Tecnoestructura** (analistas diseñadores de procesos).</li>
                            <li><b>Mecanismo de Coordinación:</b> **Normalización de Procesos**.</li>
                            <li><b>Características:</b> Extrema formalización, centralización vertical y tareas muy repetitivas.</li>
                            <li><b>Ejemplos:</b> SUNAT, Banco de la Nación, fábricas de ensamblaje industrial.</li>
                        </ul>
                    </div>
                </div>
                `,
                audioText: "La burocracia maquinal o mecánica busca la eficiencia extrema en tareas predecibles y masivas. Está dominada por la tecnoestructura y se coordina a través de la normalización estricta de procesos, como en la SUNAT o en aerolíneas comerciales."
            },
            {
                html: `
                <div class="express-digest-section animate-fade-in">
                    <h3><i class="fa-solid fa-triangle-exclamation" style="color:var(--danger);"></i> Patología de la Burocracia Mecánica</h3>
                    <p>Aunque es altamente eficiente en costos, este diseño puro arrastra importantes limitaciones humanas:</p>
                    <div class="slide-visual-box" style="border-left: 5px solid var(--danger); padding:1rem; font-size:0.9rem;">
                        <p style="margin:0 0 0.5rem 0; font-weight:700;"><b>Obsesión por el Control:</b></p>
                        <p style="margin:0;">Los trabajadores del núcleo operativo se sienten alienados debido a tareas repetitivas y nula autonomía. El área se vuelve refractaria y lenta a los cambios del cliente.</p>
                    </div>
                </div>
                `,
                audioText: "El gran defecto de la burocracia maquinal es su extrema rigidez. La obsesión corporativa por controlar los manuales provoca la alienación del operario y hace que la organización sea lenta e incapaz de adaptarse ante las novedades competitivas."
            },
            {
                html: `
                <div class="express-digest-section animate-fade-in">
                    <h3><i class="fa-solid fa-road" style="color:var(--purple);"></i> Transición Obligatoria de Crecimiento</h3>
                    <p>Una startup exitosa que inició como *Estructura Simple* y crece exponencialmente en clientes y personal, se ve **obligada a migrar** hacia la burocracia formal para no colapsar administrativamente.</p>
                    <div class="slide-visual-box text-center" style="background:var(--purple-light);">
                        <p style="margin:0; font-size:0.95rem; font-weight:700; color:var(--purple);">
                            "El crecimiento de volumen exige normalización de procesos."
                        </p>
                    </div>
                </div>
                `,
                audioText: "A medida que una pequeña empresa crece en volumen y personal, la coordinación informal inicial colapsa. Esto obliga a los fundadores a transicionar su estructura simple hacia una burocracia formalizada para garantizar la consistencia en gran escala."
            }
        ],
        game: {
            type: "fill",
            instruction: "Completa las partes clave en la Burocracia Mecánica según Mintzberg:",
            sentence: "En la burocracia maquinal predomina la _BLANK_ y se coordina mediante la normalización de _BLANK_.",
            options: ["procesos", "tecnoestructura"],
            correct: ["tecnoestructura", "procesos"]
        }
    },
    "4.3": {
        id: "4.3",
        title: "Burocracia Profesional, Divisional y Adhocracia",
        module: 4,
        pdfSource: "09-Sesion11-TPO.pdf",
        keywords: ["profesional", "divisional", "adhocracia", "innovadora", "configuración", "habilidades"],
        slides: [
            {
                html: `
                <div class="express-digest-section animate-fade-in">
                    <h3><i class="fa-solid fa-graduation-cap" style="color:var(--accent-primary);"></i> 3. Burocracia Profesional</h3>
                    <p>Configuración dominada por el <b>núcleo de operaciones</b> integrado por expertos altamente calificados:</p>
                    <div class="slide-visual-box" style="font-size:0.9rem;">
                        <ul style="margin:0; padding-left:1.25rem;">
                            <li><b>Parte Dominante:</b> Núcleo de Operaciones (Profesionales).</li>
                            <li><b>Mecanismo:</b> <b>Normalización de Habilidades</b> (formación universitaria previa).</li>
                            <li><b>Características:</b> Alta descentralización, autonomía profesional y baja formalización de procesos.</li>
                            <li><b>Ejemplos:</b> Hospitales, universidades, estudios jurídicos.</li>
                        </ul>
                    </div>
                </div>
                `,
                audioText: "La burocracia profesional está compuesta por expertos altamente formados que ejecutan un trabajo complejo con gran autonomía personal. La coordinación se logra a través de la normalización de habilidades adquiridas en su formación académica previa, no de reglas internas. Ejemplos típicos son hospitales y universidades."
            },
            {
                html: `
                <div class="express-digest-section animate-fade-in">
                    <h3><i class="fa-solid fa-layer-group" style="color:var(--purple);"></i> 4. La Forma Divisional</h3>
                    <p>Configuración característica de grandes corporaciones diversificadas en múltiples líneas de negocio:</p>
                    <div class="slide-visual-box" style="font-size:0.9rem;">
                        <ul style="margin:0; padding-left:1.25rem;">
                            <li><b>Parte Dominante:</b> La Línea Media (Gerentes divisionales autónomos).</li>
                            <li><b>Mecanismo:</b> <b>Normalización de Resultados</b> (cuotas de ganancia y KPIs por división).</li>
                            <li><b>Características:</b> Cada división opera casi como una empresa autónoma con su propio P&L.</li>
                            <li><b>Ejemplos:</b> Grupo Gloria, Alicorp, General Motors.</li>
                        </ul>
                    </div>
                </div>
                `,
                audioText: "La forma divisional es la configuración preferida por los grandes conglomerados. El poder reside en la línea media, es decir en los gerentes de cada división. La sede central coordina midiendo los resultados financieros de cada unidad a través de la normalización de outputs o resultados esperados."
            },
            {
                html: `
                <div class="express-digest-section animate-fade-in">
                    <h3><i class="fa-solid fa-rocket" style="color:var(--success);"></i> 5. La Adhocracia (Estructura Innovadora)</h3>
                    <p>La configuración más orgánica, dinámica y flexible de todas las de Mintzberg:</p>
                    <div class="slide-visual-box" style="font-size:0.9rem;">
                        <ul style="margin:0; padding-left:1.25rem;">
                            <li><b>Parte Dominante:</b> El Staff de Apoyo y el Núcleo Operativo a la vez.</li>
                            <li><b>Mecanismo:</b> <b>Ajuste Mutuo</b> (coordinación horizontal informal entre profesionales creativos).</li>
                            <li><b>Características:</b> Alta innovación, equipos temporales por proyecto y nula burocracia.</li>
                            <li><b>Ejemplos:</b> Agencias de publicidad, productoras de cine, startups tecnológicas.</li>
                        </ul>
                    </div>
                </div>
                `,
                audioText: "La adhocracia es la configuración del caos creativo controlado. No tiene reglas rígidas: los equipos multidisciplinarios se forman y disuelven según cada proyecto, coordinándose mediante el ajuste mutuo informal. Agencias de publicidad y startups intensivas en innovación son ejemplos perfectos."
            },
            {
                html: `
                <div class="express-digest-section animate-fade-in">
                    <h3><i class="fa-solid fa-table-columns" style="color:var(--warning);"></i> Cuadro Comparativo: Las 5 Configuraciones</h3>
                    <p>Resumen visual para memorizar de forma rápida antes del examen:</p>
                    <div class="slide-visual-box" style="font-size:0.78rem; overflow-x:auto;">
                        <table style="width:100%; border-collapse:collapse;">
                            <thead>
                                <tr style="background:var(--accent-primary); color:#fff;">
                                    <th style="padding:4px 6px; text-align:left;">Configuración</th>
                                    <th style="padding:4px 6px; text-align:left;">Parte Clave</th>
                                    <th style="padding:4px 6px; text-align:left;">Mecanismo</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr style="border-bottom:1px solid var(--border-glass);"><td style="padding:3px 6px;">Simple</td><td>Ápice</td><td>Supervisión Directa</td></tr>
                                <tr style="border-bottom:1px solid var(--border-glass); background:rgba(255,255,255,0.04);"><td style="padding:3px 6px;">Maquinal</td><td>Tecnoestructura</td><td>Normaliz. Procesos</td></tr>
                                <tr style="border-bottom:1px solid var(--border-glass);"><td style="padding:3px 6px;">Profesional</td><td>Núcleo Operativo</td><td>Normaliz. Habilidades</td></tr>
                                <tr style="border-bottom:1px solid var(--border-glass); background:rgba(255,255,255,0.04);"><td style="padding:3px 6px;">Divisional</td><td>Línea Media</td><td>Normaliz. Resultados</td></tr>
                                <tr><td style="padding:3px 6px;">Adhocracia</td><td>Staff/Núcleo</td><td>Ajuste Mutuo</td></tr>
                            </tbody>
                        </table>
                    </div>
                </div>
                `,
                audioText: "Para el examen de mañana, memoriza este cuadro resumen de las cinco configuraciones de Mintzberg. Estructura Simple con supervisión directa, Burocracia Maquinal con normalización de procesos, Burocracia Profesional con normalización de habilidades, Forma Divisional con normalización de resultados, y Adhocracia con ajuste mutuo."
            },
            {
                html: `
                <div class="express-digest-section animate-fade-in">
                    <h3><i class="fa-solid fa-lightbulb" style="color:var(--purple);"></i> ¿Cuál Usar? El Diagnóstico Situacional</h3>
                    <p>Mintzberg enseña que no hay una configuración perfecta universal. La correcta depende del contexto:</p>
                    <div class="slide-visual-box" style="font-size:0.9rem;">
                        <ul style="margin:0; padding-left:1.25rem;">
                            <li>¿Entorno <b>estable y simple</b>? → Estructura Simple o Maquinal.</li>
                            <li>¿Trabajo <b>complejo y especializado</b>? → Burocracia Profesional.</li>
                            <li>¿Empresa <b>grande y diversificada</b>? → Forma Divisional.</li>
                            <li>¿Entorno <b>dinámico e incierto</b>? → Adhocracia.</li>
                        </ul>
                    </div>
                </div>
                `,
                audioText: "Mintzberg insiste en que ninguna configuración es la mejor en abstracto. El contexto manda. Un entorno estable pide estructuras simples o maquinales. El trabajo profesional complejo exige una burocracia profesional. Las grandes corporaciones diversificadas necesitan la forma divisional. Y si innovas en mercados dinámicos, la adhocracia es tu aliada."
            }
        ],
        game: {
            type: "match",
            instruction: "Asocia cada configuración compleja con su mecanismo de coordinación central:",
            pairs: [
                { left: "Burocracia Profesional", right: "Normalización de Habilidades (Conocimientos previos)" },
                { left: "Forma Divisional", right: "Normalización de Resultados (Métricas de negocio)" },
                { left: "Adhocracia o Innovadora", right: "Ajuste Mutuo (Colaboración informal en proyectos)" }
            ]
        }
    },
    "5.1": {
        id: "5.1",
        title: "Sociedades y Organizaciones Líquidas",
        module: 5,
        pdfSource: "Sesión 12-.pdf",
        keywords: ["bauman", "líquido", "líquida", "modernidad", "sólida", "flexibilidad"],
        slides: [
            {
                html: `
                <div class="express-digest-section animate-fade-in">
                    <h3><i class="fa-solid fa-water" style="color:var(--accent-primary);"></i> Modernidad Líquida: Zygmunt Bauman</h3>
                    <p>El sociólogo polaco <b>Zygmunt Bauman</b> define nuestra era como una <b>"modernidad líquida"</b>: los mercados, tecnologías y preferencias son volátiles, cambiantes e inestables.</p>
                    <div class="slide-visual-box" style="border-left: 5px solid var(--accent-primary); background: var(--accent-light);">
                        <p style="margin:0; font-size:0.9rem;">Las organizaciones <b>"sólidas"</b> (burocracias rígidas tradicionales) tienden a fracturarse ante el oleaje del mercado moderno.</p>
                    </div>
                </div>
                `,
                audioText: "Zygmunt Bauman acuñó el concepto de Modernidad Líquida para describir el dinamismo e inestabilidad de nuestra era. Las burocracias sólidas y rígidas tradicionales ya no pueden subsistir; las organizaciones deben fluir y adaptarse como el agua."
            },
            {
                html: `
                <div class="express-digest-section animate-fade-in">
                    <h3><i class="fa-solid fa-arrows-spin" style="color:var(--purple);"></i> Lo Sólido vs. Lo Líquido</h3>
                    <p>Bauman contrasta dos eras organizacionales opuestas:</p>
                    <div class="slide-visual-box" style="font-size:0.9rem;">
                        <table style="width:100%; border-collapse:collapse;">
                            <thead><tr style="background:var(--purple); color:#fff;">
                                <th style="padding:6px;">Modernidad Sólida</th>
                                <th style="padding:6px;">Modernidad Líquida</th>
                            </tr></thead>
                            <tbody>
                                <tr style="border-bottom:1px solid var(--border-glass);"><td style="padding:5px;">Empleo estable de por vida</td><td style="padding:5px;">Gig Economy y contratos flexibles</td></tr>
                                <tr style="border-bottom:1px solid var(--border-glass); background:rgba(255,255,255,0.04);"><td style="padding:5px;">Jerarquías rígidas permanentes</td><td style="padding:5px;">Redes ágiles y equipos efímeros</td></tr>
                                <tr><td style="padding:5px;">Productos estandarizados</td><td style="padding:5px;">Personalización masiva</td></tr>
                            </tbody>
                        </table>
                    </div>
                </div>
                `,
                audioText: "Bauman contrasta la modernidad sólida, caracterizada por el empleo de por vida y las jerarquías rígidas, con la modernidad líquida, donde predominan los contratos flexibles, las redes ágiles y la personalización masiva de productos y servicios."
            },
            {
                html: `
                <div class="express-digest-section animate-fade-in">
                    <h3><i class="fa-solid fa-building-circle-arrow-right" style="color:var(--warning);"></i> La Organización Líquida</h3>
                    <p>Para sobrevivir en la modernidad líquida, las organizaciones deben adoptar tres atributos críticos:</p>
                    <div class="slide-visual-box" style="font-size:0.9rem;">
                        <ul style="margin:0; padding-left:1.25rem;">
                            <li><b>Adaptabilidad Radical:</b> Capacidad de pivotar modelos de negocio en semanas, no años.</li>
                            <li><b>Estructura Modular:</b> Equipos que se ensamblan y disuelven según la oportunidad.</li>
                            <li><b>Aprendizaje Continuo:</b> La organización aprende más rápido que el entorno cambia.</li>
                        </ul>
                    </div>
                </div>
                `,
                audioText: "Para existir en la modernidad líquida, una organización debe desarrollar tres capacidades: adaptabilidad radical para pivotar su modelo de negocio con rapidez, estructura modular con equipos que se forman y disuelven según cada proyecto, y aprendizaje continuo más veloz que el cambio del entorno."
            },
            {
                html: `
                <div class="express-digest-section animate-fade-in">
                    <h3><i class="fa-solid fa-diagram-next" style="color:var(--success);"></i> Formas Organizacionales Líquidas</h3>
                    <p>Las organizaciones están adoptando nuevas formas estructurales para responder a la liquidez:</p>
                    <div class="slide-visual-box" style="font-size:0.9rem;">
                        <ul style="margin:0; padding-left:1.25rem;">
                            <li><b>Holocracias:</b> Sin jefes, autogestión total (ej. Zappos).</li>
                            <li><b>Redes de Talento:</b> Plataformas que conectan freelancers con proyectos en tiempo real.</li>
                            <li><b>Organizaciones Ambidiestras:</b> Una parte explota el negocio actual y otra explora innovaciones radicales.</li>
                            <li><b>Ecosistemas Empresariales:</b> Alianzas dinámicas entre empresas independientes con un objetivo común.</li>
                        </ul>
                    </div>
                </div>
                `,
                audioText: "Las nuevas formas organizacionales líquidas incluyen las holocracias sin jerarquía como Zappos, las redes de talento freelance, las organizaciones ambidiestras que exploran y explotan a la vez, y los ecosistemas empresariales de alianzas dinámicas multi-empresa."
            },
            {
                html: `
                <div class="express-digest-section animate-fade-in">
                    <h3><i class="fa-solid fa-flag-checkered" style="color:var(--accent-primary);"></i> Impacto en el Diseño Organizacional</h3>
                    <p>La modernidad líquida obliga a repensar los principios clásicos del diseño organizacional:</p>
                    <div class="slide-visual-box" style="font-size:0.9rem; border-left:5px solid var(--accent-primary);">
                        <p><b>Antes (Sólido):</b> Optimizar la eficiencia de procesos predecibles y repetitivos.</p>
                        <p style="margin:0;"><b>Ahora (Líquido):</b> Diseñar capacidad de absorber incertidumbre, explorar oportunidades y combinar recursos de forma dinámica y no planificada.</p>
                    </div>
                </div>
                `,
                audioText: "La gran consecuencia de la modernidad líquida es que el diseño organizacional ya no busca solo la eficiencia en procesos predecibles. Ahora debe construir la capacidad de absorber incertidumbre, explorar mercados emergentes y recombinar recursos de forma dinámica ante lo desconocido."
            }
        ],
        game: {
            type: "fill",
            instruction: "Rellena el espacio en blanco de la teoría sociológica de Bauman:",
            sentence: "Zygmunt Bauman sostiene que la modernidad actual es _BLANK_ e inestable, lo que exige total flexibilidad organizacional.",
            options: ["líquida", "sólida"],
            correct: ["líquida", "sólida"]
        }
    },
    "5.2": {
        id: "5.2",
        title: "Modelo Spotify: La Empresa Ágil",
        module: 5,
        pdfSource: "Sesión 12-.pdf",
        keywords: ["spotify", "squads", "tribus", "chapters", "guilds", "ágil", "autónomo"],
        slides: [
            {
                html: `
                <div class="express-digest-section animate-fade-in">
                    <h3><i class="fa-solid fa-bolt" style="color:var(--success);"></i> ¿Por Qué Nació el Modelo Spotify?</h3>
                    <p>A medida que Spotify creció de startup a empresa global, los métodos ágiles tradicionales (Scrum) ya no escalaban bien. Necesitaban una nueva arquitectura organizacional:</p>
                    <div class="slide-visual-box" style="border-left:5px solid var(--success); background:rgba(34,197,94,0.1);">
                        <p style="margin:0; font-size:0.9rem;">El desafío: ¿Cómo mantener la <b>velocidad y autonomía de una startup</b> cuando tienes miles de ingenieros distribuidos globalmente?</p>
                    </div>
                </div>
                `,
                audioText: "Spotify inventó su modelo porque el crecimiento masivo de la empresa hacía que Scrum y los métodos ágiles clásicos perdieran eficacia. Necesitaban una estructura que mantuviera la agilidad y autonomía de los equipos pequeños incluso a escala de miles de ingenieros distribuidos en el mundo."
            },
            {
                html: `
                <div class="express-digest-section animate-fade-in">
                    <h3><i class="fa-solid fa-people-group" style="color:var(--accent-primary);"></i> Los Squads: La Unidad Básica</h3>
                    <p>El <b>Squad</b> es el corazón del modelo. Cada squad es un mini-startup autónomo:</p>
                    <div class="slide-visual-box" style="font-size:0.9rem;">
                        <ul style="margin:0; padding-left:1.25rem;">
                            <li><b>Tamaño:</b> 6 a 10 personas multidisciplinarias (developer, designer, tester, PM).</li>
                            <li><b>Responsabilidad:</b> Total ownership de una feature o área de producto (ej. el motor de búsqueda de Spotify).</li>
                            <li><b>Filosofía:</b> "Be Autonomous but Aligned" — toman sus propias decisiones técnicas dentro de la misión global.</li>
                            <li><b>Metodología:</b> Cada squad elige su propio proceso (Scrum, Kanban, etc.).</li>
                        </ul>
                    </div>
                </div>
                `,
                audioText: "El squad es la unidad base indivisible del modelo Spotify. Es un equipo de seis a diez personas multidisciplinarias con responsabilidad total sobre una feature de producto. Son autónomos en decisiones técnicas pero alineados con la misión global de la empresa. Cada squad elige su propio método de trabajo."
            },
            {
                html: `
                <div class="express-digest-section animate-fade-in">
                    <h3><i class="fa-solid fa-users-rectangle" style="color:var(--purple);"></i> Tribus, Chapters y Guilds</h3>
                    <p>Los tres niveles superiores de cohesión y alineamiento:</p>
                    <div class="slide-visual-box" style="font-size:0.88rem;">
                        <p><b><i class="fa-solid fa-mountain"></i> Tribus (Tribes):</b> Conjunto de squads relacionados bajo una misma área de negocio (ej. Tribu de Monetización). Límite recomendado: 100 personas (Ley de Dunbar).</p>
                        <p><b><i class="fa-solid fa-code-branch"></i> Chapters:</b> Hermanos de la misma tribu con la misma especialidad técnica (ej. todos los backend developers de la tribu). Tienen un Chapter Lead formal.</p>
                        <p style="margin:0;"><b><i class="fa-solid fa-star-of-life"></i> Guilds:</b> Comunidades de práctica voluntaria que cruzan tribus (ej. Guild de Accesibilidad). Sin liderazgo formal.</p>
                    </div>
                </div>
                `,
                audioText: "Sobre los squads se construyen tres estructuras de cohesión. Las tribus agrupan squads relacionados bajo un área de negocio con un límite de cien personas. Los chapters reúnen a la misma especialidad técnica dentro de una tribu. Y los guilds son comunidades voluntarias de práctica que atraviesan toda la empresa sin jerarquía formal."
            },
            {
                html: `
                <div class="express-digest-section animate-fade-in">
                    <h3><i class="fa-solid fa-diagram-predecessor" style="color:var(--warning);"></i> Ventajas y Límites del Modelo Spotify</h3>
                    <p>¿Por qué no todas las empresas adoptan este modelo?</p>
                    <div class="slide-visual-box" style="font-size:0.88rem;">
                        <p><b style="color:var(--success);">✅ Ventajas:</b> Alta velocidad de innovación, autonomía que aumenta la motivación, escalabilidad del conocimiento y eliminación de silos funcionales.</p>
                        <p style="margin:0;"><b style="color:var(--danger);">⚠️ Límites:</b> Requiere alta madurez organizacional. Puede generar duplicación de esfuerzos entre squads. Difícil de implementar en empresas con cultura jerárquica fuerte. El propio Spotify ha admitido que no lo sigue al pie de la letra.</p>
                    </div>
                </div>
                `,
                audioText: "El modelo Spotify tiene grandes ventajas: alta velocidad de innovación, mayor motivación por la autonomía y eliminación de silos. Pero también tiene límites importantes: requiere madurez organizacional alta, puede duplicar esfuerzos entre squads y es difícil de implementar en culturas jerárquicas. El mismo Spotify admitió que es un ideal aspiracional."
            },
            {
                html: `
                <div class="express-digest-section animate-fade-in">
                    <h3><i class="fa-solid fa-globe" style="color:var(--accent-primary);"></i> Spotify en el Contexto TPO</h3>
                    <p>¿Cómo se conecta el Modelo Spotify con los conceptos del curso?</p>
                    <div class="slide-visual-box" style="font-size:0.9rem;">
                        <ul style="margin:0; padding-left:1.25rem;">
                            <li>Los <b>squads</b> = <b>Adhocracia</b> de Mintzberg (ajuste mutuo, equipos por proyecto).</li>
                            <li>Los <b>chapters</b> = <b>Departamentalización Matricial</b> (doble reporte: al squad y al chapter lead).</li>
                            <li>La autonomía de squads = principio de <b>descentralización</b> de Daft.</li>
                            <li>Los guilds = <b>mecanismos de enlace lateral</b> para compartir conocimiento transversal.</li>
                        </ul>
                    </div>
                </div>
                `,
                audioText: "Conectando con el curso: los squads de Spotify son adhocracias de Mintzberg. Los chapters reflejan la departamentalización matricial con doble reporte. La autonomía de squads encarna la descentralización de Daft. Y los guilds son mecanismos de enlace lateral horizontal para la transferencia transversal de conocimiento."
            }
        ],
        game: {
            type: "sort",
            instruction: "Clasifica los componentes de agilidad del modelo Spotify según su alcance:",
            columns: ["Unidad Autónoma", "Alineamiento Técnico", "Comunidad Cruzada"],
            items: [
                { name: "Squad multidisciplinar de 6 a 10 integrantes", category: "Unidad Autónoma" },
                { name: "Chapter (Desarrolladores Android de la Tribu)", category: "Alineamiento Técnico" },
                { name: "Guild de Diseñadores UX de toda la compañía", category: "Comunidad Cruzada" }
            ]
        }
    },
    "5.3": {
        id: "5.3",
        title: "Economía de Plataformas y Gig Economy",
        module: 5,
        pdfSource: "Sesión 12-.pdf",
        keywords: ["plataformas", "gig", "rappi", "uber", "algorítmica", "reputación", "red", "freelancer"],
        slides: [
            {
                html: `
                <div class="express-digest-section animate-fade-in">
                    <h3><i class="fa-solid fa-mobile-screen" style="color:var(--accent-primary);"></i> ¿Qué es la Gig Economy?</h3>
                    <p>La <b>Gig Economy</b> o economía de trabajos por encargo es un modelo económico donde los servicios se realizan por <b>freelancers o trabajadores independientes</b> en lugar de empleados de planta tradicionales.</p>
                    <div class="slide-visual-box" style="background:var(--accent-light); border-left:5px solid var(--accent-primary);">
                        <p style="margin:0; font-size:0.9rem;">La tecnología digital, especialmente las <b>plataformas y apps móviles</b>, es el motor que hace posible coordinar millones de microcontratos en tiempo real.</p>
                    </div>
                </div>
                `,
                audioText: "La Gig Economy es la economía de los trabajos por encargo o gigs. En lugar de empleados fijos, las empresas contratan freelancers e independientes para tareas específicas. Las plataformas digitales son el tejido conectivo que hace posible coordinar millones de estos microcontratos de forma simultánea y en tiempo real."
            },
            {
                html: `
                <div class="express-digest-section animate-fade-in">
                    <h3><i class="fa-solid fa-network-wired" style="color:var(--purple);"></i> Organizaciones en Red Digital</h3>
                    <p>Empresas como <b>Uber, Rappi y Airbnb</b> son el arquetipo de la organización en red pura:</p>
                    <div class="slide-visual-box" style="font-size:0.9rem;">
                        <ul style="margin:0; padding-left:1.25rem;">
                            <li><b>Sin activos físicos propios:</b> Uber no posee taxis. Airbnb no tiene hoteles. Rappi no tiene almacenes.</li>
                            <li><b>Sin empleados masivos:</b> Operan con miles de proveedores independientes autónomos.</li>
                            <li><b>Valor desde la red:</b> Su ventaja competitiva es el volumen de usuarios conectados (Ley de Metcalfe).</li>
                        </ul>
                    </div>
                </div>
                `,
                audioText: "Las organizaciones en red como Uber, Rappi y Airbnb representan el extremo de la liquidez organizacional. Su genialidad es que crean valor masivo sin poseer los activos físicos del servicio. Uber no tiene taxis, Airbnb no tiene hoteles. Su ventaja competitiva es la red misma y los efectos exponenciales de la Ley de Metcalfe."
            },
            {
                html: `
                <div class="express-digest-section animate-fade-in">
                    <h3><i class="fa-solid fa-gears" style="color:var(--warning);"></i> Los Dos Pilares del Control en Plataformas</h3>
                    <p>Sin supervisores tradicionales, ¿cómo controlan la calidad estas plataformas?</p>
                    <div class="slide-visual-box" style="font-size:0.9rem;">
                        <p><b><i class="fa-solid fa-robot"></i> 1. Estandarización Algorítmica:</b> Un algoritmo de IA asigna tareas, optimiza rutas, calcula precios dinámicos y monitorea el desempeño en tiempo real. Es la tecnoestructura digital.</p>
                        <p style="margin:0;"><b><i class="fa-solid fa-star"></i> 2. Control por Reputación Digital:</b> Los clientes califican con estrellas al prestador. Las malas calificaciones reducen visibilidad y oportunidades. Es el control social descentralizado.</p>
                    </div>
                </div>
                `,
                audioText: "Las plataformas controlan sin supervisores a través de dos mecanismos ingeniosos. El algoritmo es su tecnoestructura digital: asigna, optimiza y mide el desempeño en tiempo real. Y el sistema de estrellas crea un control social descentralizado donde la reputación digital del prestador determina su acceso a oportunidades de trabajo."
            },
            {
                html: `
                <div class="express-digest-section animate-fade-in">
                    <h3><i class="fa-solid fa-scale-balanced" style="color:var(--danger);"></i> Controversias y Tensiones</h3>
                    <p>La Gig Economy genera debates estructurales importantes sobre el diseño del trabajo:</p>
                    <div class="slide-visual-box" style="font-size:0.9rem;">
                        <ul style="margin:0; padding-left:1.25rem;">
                            <li><b>Flexibilidad vs. Seguridad:</b> Los gig workers tienen libertad de horario pero sin beneficios laborales (seguro médico, jubilación).</li>
                            <li><b>Autonomía vs. Algoritmización:</b> Aparentemente libres, pero sus decisiones son guiadas por el algoritmo.</li>
                            <li><b>Eficiencia vs. Bienestar:</b> Las plataformas son muy eficientes económicamente pero pueden precarizar el empleo.</li>
                        </ul>
                    </div>
                </div>
                `,
                audioText: "La Gig Economy no es perfecta. Genera tensiones críticas entre la flexibilidad aparente del trabajador independiente y su falta de seguridad social. Entre la supuesta autonomía y la realidad de ser guiado por el algoritmo. Y entre la eficiencia del modelo de negocio y la posible precarización de los trabajadores."
            },
            {
                html: `
                <div class="express-digest-section animate-fade-in">
                    <h3><i class="fa-solid fa-arrow-trend-up" style="color:var(--success);"></i> Futuro: El Trabajo en 2030</h3>
                    <p>Tendencias que definen cómo trabajaremos en la próxima década según los expertos:</p>
                    <div class="slide-visual-box" style="font-size:0.9rem;">
                        <ul style="margin:0; padding-left:1.25rem;">
                            <li><b>IA + Automatización:</b> Elimina trabajos repetitivos, crea roles de supervisión y diseño de IA.</li>
                            <li><b>Trabajo Híbrido Permanente:</b> Combinación de presencial y remoto como estándar global.</li>
                            <li><b>Portafolios de Carreras:</b> Trabajadores con múltiples clientes y proyectos simultáneos en lugar de un empleador.</li>
                            <li><b>DAOs:</b> Organizaciones Autónomas Descentralizadas basadas en blockchain sin jerarquía central.</li>
                        </ul>
                    </div>
                </div>
                `,
                audioText: "El futuro del trabajo está siendo moldeado por cuatro tendencias clave. La inteligencia artificial automatiza los roles repetitivos. El trabajo híbrido se consolida como el estándar permanente. Los trabajadores construirán portafolios de carreras con múltiples clientes simultáneos. Y las organizaciones autónomas descentralizadas en blockchain podrían eliminar la jerarquía central."
            }
        ],
        game: {
            type: "match",
            instruction: "Relaciona las características de las plataformas con sus mecanismos técnicos:",
            pairs: [
                { left: "Organización en Red Digital", right: "Modelo sin activos físicos (ej. Uber, Rappi, Airbnb)" },
                { left: "Estandarización Algorítmica", right: "Algoritmos que asignan tareas, rutas e incentivos" },
                { left: "Control por Reputación", right: "Calificaciones por estrellas dadas por los usuarios" }
            ]
        }
    },
    "6.1": {
        id: "6.1",
        title: "Consecuencias del Diseño Organizacional",
        module: 6,
        pdfSource: "11-Sesión 14-TPO.pdf",
        keywords: ["consecuencias", "formalización", "estrés", "burnout", "alienación", "tramo", "patologías", "disfunciones"],
        slides: [
            {
                html: `
                <div class="express-digest-section animate-fade-in">
                    <h3><i class="fa-solid fa-heart-pulse" style="color:var(--danger);"></i> El Diseño Tiene Consecuencias Humanas</h3>
                    <p>El diseño estructural no es neutral. Cada decisión de organigrama impacta directamente en la <b>motivación, salud y desempeño</b> de las personas:</p>
                    <div class="slide-visual-box" style="border-left:5px solid var(--danger); background:rgba(239,68,68,0.08);">
                        <p style="margin:0; font-size:0.9rem;">Un mal diseño puede generar desde baja productividad hasta burnout masivo, rotación de talento clave y pérdida de ventaja competitiva.</p>
                    </div>
                </div>
                `,
                audioText: "El diseño organizacional no es una decisión técnica neutral. Cada elección sobre cómo dividir el trabajo, cuántos niveles jerárquicos crear y cuánta autonomía dar a los empleados tiene consecuencias directas y profundas en la motivación, la salud mental y el desempeño de las personas."
            },
            {
                html: `
                <div class="express-digest-section animate-fade-in">
                    <h3><i class="fa-solid fa-chain" style="color:var(--warning);"></i> Patología 1: Exceso de Formalización</h3>
                    <p>Cuando las reglas y procedimientos se multiplican descontroladamente:</p>
                    <div class="slide-visual-box" style="font-size:0.9rem;">
                        <ul style="margin:0; padding-left:1.25rem;">
                            <li><b>Alienación Laboral:</b> El trabajador se convierte en autómata sin iniciativa propia.</li>
                            <li><b>Apatía ante el cliente:</b> "No es mi función" — las reglas bloquean la resolución de problemas reales.</li>
                            <li><b>Innovación bloqueada:</b> El sistema de reglas castiga implícitamente la experimentación.</li>
                            <li><b>Ejemplo:</b> Tramitadores en entidades estatales que requieren 15 formularios para una gestión simple.</li>
                        </ul>
                    </div>
                </div>
                `,
                audioText: "El exceso de formalización es una de las patologías más comunes. Cuando las reglas proliferan sin control, el trabajador pierde toda iniciativa y se aliena. Se convierte en un seguidor de manuales que repite lo que dice el procedimiento aunque sea absurdo para el cliente. La innovación queda completamente bloqueada."
            },
            {
                html: `
                <div class="express-digest-section animate-fade-in">
                    <h3><i class="fa-solid fa-arrows-to-dot" style="color:var(--danger);"></i> Patología 2: Centralización Extrema</h3>
                    <p>Cuando todas las decisiones deben subir hasta la cima de la jerarquía:</p>
                    <div class="slide-visual-box" style="font-size:0.9rem;">
                        <ul style="margin:0; padding-left:1.25rem;">
                            <li><b>Embudo de Decisiones:</b> El CEO o gerente general se convierte en cuello de botella de todos los procesos.</li>
                            <li><b>Lentitud Operativa:</b> Las respuestas al mercado se demoran semanas mientras esperan aprobación.</li>
                            <li><b>Desmotivación de mandos medios:</b> Los gerentes se sienten irrelevantes si no pueden decidir nada.</li>
                            <li><b>Microgestión Tóxica:</b> Los líderes superiores no confían en los subordinados y los vigilan constantemente.</li>
                        </ul>
                    </div>
                </div>
                `,
                audioText: "La centralización extrema convierte al CEO o gerente en un cuello de botella que bloquea toda la operación. Las decisiones se demoran semanas esperando aprobación de la cima. Los mandos medios se sienten irrelevantes porque no pueden decidir nada. Y la microgestión tóxica destruye la confianza y la autonomía en todos los niveles."
            },
            {
                html: `
                <div class="express-digest-section animate-fade-in">
                    <h3><i class="fa-solid fa-fire-flame-curved" style="color:var(--danger);"></i> Burnout y Tramo de Control</h3>
                    <p>El tramo de control (número de subordinados por jefe) impacta directamente en la carga de trabajo gerencial:</p>
                    <div class="slide-visual-box" style="font-size:0.9rem;">
                        <p><b style="color:var(--danger);">Tramo Estrecho (2-4 personas):</b> Más niveles jerárquicos, mayor costo, microgestión y sensación de ser vigilado constantemente → burnout del jefe y del subordinado.</p>
                        <p style="margin:0;"><b style="color:var(--success);">Tramo Amplio (8-15 personas):</b> Menos niveles, mayor autonomía operativa, más costo por coordinación pero estructuras más planas y ágiles.</p>
                    </div>
                </div>
                `,
                audioText: "El tramo de control es el número de subordinados directos que tiene un jefe. Un tramo estrecho de dos a cuatro personas genera muchos niveles jerárquicos, microgestión y altos costos de supervisión, causando burnout en ambos lados. Un tramo amplio produce estructuras más planas con mayor autonomía pero mayor complejidad de coordinación."
            },
            {
                html: `
                <div class="express-digest-section animate-fade-in">
                    <h3><i class="fa-solid fa-seedling" style="color:var(--success);"></i> Diseño para el Bienestar y la Alta Performance</h3>
                    <p>¿Cómo diseñar estructuras que potencien, no destruyan, el talento humano?</p>
                    <div class="slide-visual-box" style="font-size:0.9rem;">
                        <ul style="margin:0; padding-left:1.25rem;">
                            <li><b>Enriquecimiento del Puesto:</b> Ampliar las responsabilidades verticales del empleado para dar mayor significado al trabajo.</li>
                            <li><b>Rotación de Puestos:</b> Mover a las personas entre áreas para desarrollar versatilidad y evitar el tedio.</li>
                            <li><b>Equipos Autogestionados:</b> Dar al equipo control sobre su propia planificación y métodos de trabajo.</li>
                            <li><b>Descentralización Selectiva:</b> Delegar decisiones operativas al nivel más cercano al cliente.</li>
                        </ul>
                    </div>
                </div>
                `,
                audioText: "La solución es diseñar estructuras orientadas al bienestar y la alta performance. Esto implica enriquecer los puestos ampliando responsabilidades, implementar rotación de roles para mantener el compromiso, crear equipos autogestionados con control sobre su propio trabajo y delegar decisiones operativas al nivel más cercano al cliente."
            },
            {
                html: `
                <div class="express-digest-section animate-fade-in">
                    <h3><i class="fa-solid fa-trophy" style="color:var(--warning);"></i> El Rediseño Organizacional Exitoso</h3>
                    <p>Tres principios para rediseñar una estructura disfuncional sin destruir la operación:</p>
                    <div class="slide-visual-box" style="font-size:0.9rem;">
                        <ul style="margin:0; padding-left:1.25rem;">
                            <li><b>1. Diagnóstico Primero:</b> Antes de rediseñar, medir síntomas reales: encuestas de clima, rotación, tiempos de decisión.</li>
                            <li><b>2. Cambio Gradual:</b> Los cambios bruscos de estructura generan resistencia masiva. Pilotar en una división antes de escalar.</li>
                            <li><b>3. Alineación Estratégica (Chandler):</b> El rediseño siempre debe servir a la nueva estrategia, no ser un fin en sí mismo.</li>
                        </ul>
                    </div>
                </div>
                `,
                audioText: "Un rediseño organizacional exitoso requiere tres principios. Primero, diagnosticar los síntomas reales con datos antes de actuar. Segundo, implementar cambios de forma gradual en pilotos antes de escalar, porque los cambios bruscos generan resistencia masiva. Y tercero, siempre recordar el principio de Chandler: la estructura debe seguir a la estrategia."
            }
        ],
        game: {
            type: "fill",
            instruction: "Completa la patología del diseño organizacional en el trabajador:",
            sentence: "La microgestión asfixiante y el exceso de formalización destruyen la autonomía laboral, provocando estrés y _BLANK_.",
            options: ["burnout", "entusiasmo"],
            correct: ["burnout", "entusiasmo"]
        }
    },
    "6.2": {
        id: "6.2",
        title: "Casos Reales: Empresas Peruanas",
        module: 6,
        pdfSource: "11-Sesión 14-TPO.pdf",
        keywords: ["gloria", "interbank", "danper", "casos", "peruano", "peruanos", "bcp", "yape"],
        slides: [
            {
                html: `
                <div class="express-digest-section animate-fade-in">
                    <h3><i class="fa-solid fa-map" style="color:var(--accent-primary);"></i> La Teoría en el Mercado Peruano</h3>
                    <p>La mejor forma de consolidar los conceptos del curso es verlos aplicados en empresas del mercado local que conoces:</p>
                    <div class="slide-visual-box" style="background:var(--accent-light); border-left:5px solid var(--accent-primary);">
                        <p style="margin:0; font-size:0.9rem;">Analizaremos tres casos emblemáticos: <b>Danper, Grupo Gloria e Interbank</b>, identificando qué configuración de Mintzberg y qué principios de Daft y Galbraith aplican en cada uno.</p>
                    </div>
                </div>
                `,
                audioText: "La mejor forma de afianzar los conceptos del curso es verlos aplicados en empresas reales del mercado peruano. Analizaremos tres casos emblemáticos: Danper, Grupo Gloria e Interbank, aplicando las configuraciones de Mintzberg y los principios de Daft y Galbraith que estudiamos."
            },
            {
                html: `
                <div class="express-digest-section animate-fade-in">
                    <h3><i class="fa-solid fa-seedling" style="color:var(--success);"></i> Caso 1: Danper — De Simple a Funcional</h3>
                    <p>La agroexportadora trujillana Danper ilustra la transición más clásica de Mintzberg:</p>
                    <div class="slide-visual-box" style="font-size:0.9rem;">
                        <p><b>Inicio (Estructura Simple):</b> El fundador tomaba todas las decisiones centralizadas. Equipo pequeño, coordinación por supervisión directa personal.</p>
                        <p><b>Crecimiento:</b> Al expandirse a mercados internacionales (EE.UU., Europa), la complejidad superó la capacidad del fundador.</p>
                        <p style="margin:0;"><b>Transformación (Burocracia Funcional):</b> Creó gerencias especializadas de Operaciones, Comercio Exterior, Calidad y RRHH con manuales estandarizados de proceso.</p>
                    </div>
                </div>
                `,
                audioText: "Danper comenzó como una estructura simple centrada en su fundador, quien tomaba todas las decisiones. Al crecer y exportar a Europa y Estados Unidos, la complejidad superó lo que una sola persona puede gestionar. Entonces realizó la transición clásica de Mintzberg hacia una burocracia funcional con gerencias especializadas y procesos estandarizados."
            },
            {
                html: `
                <div class="express-digest-section animate-fade-in">
                    <h3><i class="fa-solid fa-cow" style="color:var(--purple);"></i> Caso 2: Grupo Gloria — Estructura Divisional</h3>
                    <p>El gigante corporativo peruano emplea la forma divisional de Mintzberg para gestionar su diversificación:</p>
                    <div class="slide-visual-box" style="font-size:0.9rem;">
                        <ul style="margin:0; padding-left:1.25rem;">
                            <li><b>Divisiones autónomas:</b> Lácteos, Cementos (YURA), papeles (GLORIA PAPELES), negocios en Bolivia y Ecuador.</li>
                            <li><b>Control por resultados:</b> Cada división entrega sus estados financieros propios (P&L) a la sede corporativa.</li>
                            <li><b>Sede corporativa:</b> Solo define la asignación de capital y los KPIs. No interfiere en la operación diaria.</li>
                            <li><b>Mintzberg:</b> Línea media (gerentes divisionales) es la parte dominante.</li>
                        </ul>
                    </div>
                </div>
                `,
                audioText: "El Grupo Gloria emplea la forma divisional de Mintzberg para manejar su enorme diversificación en lácteos, cementos, papeles y operaciones en múltiples países. Cada división opera casi como una empresa autónoma con su propio P&L. La sede corporativa solo controla la asignación de capital y los resultados financieros, sin interferir en la gestión operativa diaria."
            },
            {
                html: `
                <div class="express-digest-section animate-fade-in">
                    <h3><i class="fa-solid fa-building-columns" style="color:var(--warning);"></i> Caso 3: Interbank — Estructura Ambidiestra</h3>
                    <p>Interbank es el caso más sofisticado: una empresa que coexiste en dos mundos estructurales simultáneamente:</p>
                    <div class="slide-visual-box" style="font-size:0.9rem;">
                        <p><b style="color:var(--warning);">Mano Derecha (Explotar):</b> La banca tradicional con sus sucursales, procesos regulados y jerarquías formales para gestionar el riesgo y la operación masiva de créditos y depósitos.</p>
                        <p style="margin:0;"><b style="color:var(--success);">Mano Izquierda (Explorar):</b> Los squads ágiles de innovación digital que desarrollan apps, mejoras de UX y nuevos productos financieros con metodología Scrum y ciclos cortos de sprint.</p>
                    </div>
                </div>
                `,
                audioText: "Interbank es el ejemplo peruano de la organización ambidiestra: convive en dos mundos estructurales al mismo tiempo. Por un lado, la banca tradicional con sucursales, jerarquías y procesos regulados para explotar el negocio actual. Por otro lado, squads ágiles de innovación digital que exploran nuevos productos financieros en sprints cortos, como una startup interna."
            },
            {
                html: `
                <div class="express-digest-section animate-fade-in">
                    <h3><i class="fa-solid fa-mobile-alt" style="color:var(--accent-primary);"></i> Caso 4: BCP y Yape — Estrategia y Estructura</h3>
                    <p>El caso Yape del Banco de Crédito del Perú es el ejemplo perfecto del principio de Chandler en acción:</p>
                    <div class="slide-visual-box" style="font-size:0.9rem;">
                        <ul style="margin:0; padding-left:1.25rem;">
                            <li><b>Problema:</b> La estructura funcional tradicional del BCP era demasiado lenta para competir en pagos digitales.</li>
                            <li><b>Solución Estructural:</b> Crearon Yape como una unidad de negocio casi independiente con squads propios y autonomía de decisión.</li>
                            <li><b>Resultado:</b> Yape alcanzó más de 12 millones de usuarios en Perú, un logro imposible bajo la jerarquía bancaria tradicional.</li>
                            <li><b>Lección Chandler:</b> "La nueva estrategia digital exigió una nueva estructura ágil".</li>
                        </ul>
                    </div>
                </div>
                `,
                audioText: "El caso Yape del BCP es Chandler en estado puro. La estructura funcional bancaria tradicional era demasiado lenta para competir en pagos digitales contra Plin y otros competidores. La solución fue crear Yape como una unidad casi independiente con squads autónomos. El resultado fue doce millones de usuarios, un logro imposible bajo la jerarquía tradicional."
            },
            {
                html: `
                <div class="express-digest-section animate-fade-in">
                    <h3><i class="fa-solid fa-star" style="color:var(--warning);"></i> Síntesis Final: Integrando el Curso</h3>
                    <p>Los casos peruanos demuestran que todos los conceptos del curso están interconectados:</p>
                    <div class="slide-visual-box" style="font-size:0.88rem;">
                        <ul style="margin:0; padding-left:1.25rem;">
                            <li><b>Chandler:</b> La estrategia de expansión de Danper obligó a la transición estructural.</li>
                            <li><b>Mintzberg:</b> Gloria usa la Forma Divisional; Interbank combina Burocracia Maquinal y Adhocracia.</li>
                            <li><b>Galbraith:</b> La Estrella de Interbank pivotó sus recompensas e incentivos para soportar la innovación digital.</li>
                            <li><b>Modernidad Líquida:</b> BCP creó Yape para sobrevivir en el mercado líquido de fintech.</li>
                        </ul>
                    </div>
                </div>
                `,
                audioText: "La síntesis final del curso: los casos peruanos integran todos los conceptos. Chandler explica la transición de Danper. Mintzberg clasifica las estructuras de Gloria e Interbank. Galbraith muestra cómo el rediseño de recompensas de Interbank apoyó la innovación. Y la modernidad líquida de Bauman explica por qué el BCP creó Yape para sobrevivir en el mundo fintech."
            }
        ],
        game: {
            type: "sort",
            instruction: "Clasifica cada empresa peruana según su diseño de estructura característico:",
            columns: ["Divisional por Producto", "Estructura Ambidiestra", "Transición a Funcional"],
            items: [
                { name: "Grupo Gloria (Unidades de negocio autónomas)", category: "Divisional por Producto" },
                { name: "Interbank (Silos tradicionales coexistiendo con squads)", category: "Estructura Ambidiestra" },
                { name: "Danper (Formalizando y agrupando por especialidad comercial)", category: "Transición a Funcional" }
            ]
        }
    }
};

// --- NATIVE SOUND SYNTHESIZER (Duolingo Style Web Audio) ---
const SoundEffects = {
    playCorrect() {
        try {
            const ctx = new (window.AudioContext || window.webkitAudioContext)();
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.connect(gain);
            gain.connect(ctx.destination);

            osc.type = 'sine';
            const now = ctx.currentTime;
            osc.frequency.setValueAtTime(523.25, now); // C5
            gain.gain.setValueAtTime(0, now);
            gain.gain.linearRampToValueAtTime(0.15, now + 0.05);
            gain.gain.linearRampToValueAtTime(0, now + 0.25);
            osc.start(now);
            osc.stop(now + 0.3);

            const osc2 = ctx.createOscillator();
            const gain2 = ctx.createGain();
            osc2.connect(gain2);
            gain2.connect(ctx.destination);
            osc2.type = 'sine';
            osc2.frequency.setValueAtTime(659.25, now + 0.08); // E5
            gain2.gain.setValueAtTime(0, now + 0.08);
            gain2.gain.linearRampToValueAtTime(0.15, now + 0.13);
            gain2.gain.linearRampToValueAtTime(0, now + 0.35);
            osc2.start(now + 0.08);
            osc2.stop(now + 0.4);
        } catch (e) {
            console.error("Audio Context blocked or unsupported", e);
        }
    },

    playIncorrect() {
        try {
            const ctx = new (window.AudioContext || window.webkitAudioContext)();
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.connect(gain);
            gain.connect(ctx.destination);

            osc.type = 'triangle';
            const now = ctx.currentTime;
            osc.frequency.setValueAtTime(180, now);
            osc.frequency.linearRampToValueAtTime(110, now + 0.25);
            gain.gain.setValueAtTime(0, now);
            gain.gain.linearRampToValueAtTime(0.2, now + 0.05);
            gain.gain.linearRampToValueAtTime(0, now + 0.3);
            osc.start(now);
            osc.stop(now + 0.3);
        } catch (e) {
            console.error("Audio Context blocked or unsupported", e);
        }
    },

    playFanfare() {
        try {
            const ctx = new (window.AudioContext || window.webkitAudioContext)();
            const now = ctx.currentTime;
            const notes = [392.00, 523.25, 659.25, 783.99]; // G4 -> C5 -> E5 -> G5
            notes.forEach((freq, idx) => {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(freq, now + idx * 0.1);
                gain.gain.setValueAtTime(0, now + idx * 0.1);
                gain.gain.linearRampToValueAtTime(0.15, now + idx * 0.1 + 0.05);
                gain.gain.linearRampToValueAtTime(0, now + idx * 0.1 + 0.4);
                osc.start(now + idx * 0.1);
                osc.stop(now + idx * 0.1 + 0.5);
            });
        } catch (e) {
            console.error("Audio Context failed", e);
        }
    }
};

// --- SUB-NODE STUDY ENGINE ---
function handleSubnodeClick(subnodeId, status) {
    if (status === 'locked') {
        if (confirm("Este sub-nodo está bloqueado conceptualmente. ¿Deseas aplicar el ACCESO DE EMERGENCIA para habilitar todos los temas rápidamente para tu examen de mañana?")) {
            localStorage.setItem('tpo_emergency_unlocked', 'true');
            updatePathProgress();
            // Try again after unlocking
            setTimeout(() => handleSubnodeClick(subnodeId, 'active'), 100);
        }
        return;
    }

    initiateSubnodeStudy(subnodeId);
}

function initiateSubnodeStudy(subnodeId) {
    // Prevent Speech Synthesis overlap
    if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
    }

    AppState.activeSubnodeId = subnodeId;
    const subnode = TPO_SUBNODES[subnodeId];
    if (!subnode) return;

    // Reset TTS UI states
    DOM.btnPlayTts.classList.remove('hidden');
    DOM.btnStopTts.classList.add('hidden');

    // Reset Feedback banner states
    DOM.duoFeedbackBanner.classList.add('hidden');

    // Build study flow stages (Slides -> Game -> Quiz)
    AppState.subnodeStudyStages = [];

    // Add slides
    subnode.slides.forEach(slide => {
        AppState.subnodeStudyStages.push({
            type: 'slide',
            html: typeof slide === 'string' ? slide : slide.html,
            audioText: typeof slide === 'string' ? subnode.audioText : (slide.audioText || '')
        });
    });

    // Add minigame
    if (subnode.game) {
        AppState.subnodeStudyStages.push({
            type: 'game',
            game: subnode.game
        });
    }

    // Add final quiz stage
    AppState.subnodeStudyStages.push({
        type: 'quiz'
    });

    AppState.currentSubnodeStageIndex = 0;

    // Set static UI text
    DOM.expressNodeTag.textContent = `Sub-nodo ${subnodeId}`;
    DOM.expressNodeTitle.textContent = subnode.title;

    // Show modal overlay
    DOM.expressModal.classList.remove('hidden');
    renderSubnodeStudyStep();
}

function renderSubnodeStudyStep() {
    const stages = AppState.subnodeStudyStages;
    const currentIndex = AppState.currentSubnodeStageIndex;
    const stage = stages[currentIndex];

    // Silence any speech synthesis when changing steps
    if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
    }
    DOM.btnPlayTts.classList.remove('hidden');
    DOM.btnStopTts.classList.add('hidden');

    // Reset game and feedback drawer elements
    DOM.gameFeedback.classList.add('hidden');

    // Update Duolingo-style horizontal step indicator
    const progressPct = (currentIndex / stages.length) * 100;
    DOM.modalProgressFill.style.width = `${progressPct}%`;
    DOM.modalStepText.textContent = `Paso ${currentIndex + 1} de ${stages.length}`;

    // Hide all stage sub-panels
    DOM.modalSlideContainer.classList.add('hidden');
    DOM.modalGameContainer.classList.add('hidden');
    DOM.modalQuizContainer.classList.add('hidden');
    DOM.modalResultsContainer.classList.add('hidden');
    DOM.duoFeedbackBanner.classList.add('hidden');

    // Show step-by-step footer navigation by default (Quiz and results manage their own navigation)
    DOM.modalFooterNav.style.display = 'flex';
    DOM.btnModalPrevStep.disabled = (currentIndex === 0);
    DOM.btnModalNextStep.disabled = false;
    DOM.btnModalNextStep.innerHTML = `Siguiente <i class="fa-solid fa-arrow-right"></i>`;

    // Render depending on stage type
    if (stage.type === 'slide') {
        DOM.modalSlideContainer.classList.remove('hidden');
        DOM.expressNodeDigest.innerHTML = stage.html;
    } else if (stage.type === 'game') {
        DOM.modalGameContainer.classList.remove('hidden');
        renderPlaygroundGame(stage.game);
        
        // Disable "Next" until game is correctly resolved
        DOM.btnModalNextStep.disabled = true;
    } else if (stage.type === 'quiz') {
        DOM.modalFooterNav.style.display = 'none';
        DOM.modalQuizContainer.classList.remove('hidden');
        startSubnodeQuiz();
    }
}

// --- TEXT-TO-SPEECH (TTS) VOICEOVER NARRATION ---
function playSubnodeTts() {
    const stages = AppState.subnodeStudyStages;
    const currentIndex = AppState.currentSubnodeStageIndex;
    const stage = stages[currentIndex];
    
    if (!stage || stage.type !== 'slide' || !stage.audioText) return;

    if (!window.speechSynthesis) {
        alert("La síntesis de voz no está soportada en tu navegador actual.");
        return;
    }

    // Terminate existing streams
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(stage.audioText);
    utterance.lang = 'es-ES';
    utterance.rate = 0.95; // Crisp, study-friendly rhythm

    utterance.onend = () => {
        DOM.btnPlayTts.classList.remove('hidden');
        DOM.btnStopTts.classList.add('hidden');
    };

    utterance.onerror = () => {
        DOM.btnPlayTts.classList.remove('hidden');
        DOM.btnStopTts.classList.add('hidden');
    };

    DOM.btnPlayTts.classList.add('hidden');
    DOM.btnStopTts.classList.remove('hidden');

    window.speechSynthesis.speak(utterance);
}

function stopSubnodeTts() {
    if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
    }
    DOM.btnPlayTts.classList.remove('hidden');
    DOM.btnStopTts.classList.add('hidden');
}

// --- INTERACTIVE MINIGAMES PLAYGROUND ---
function renderPlaygroundGame(game) {
    DOM.gameFeedback.classList.add('hidden');

    if (game.type === 'fill') {
        DOM.gameInstructionText.textContent = game.instruction || "Completa los espacios vacíos con el término correcto:";
        
        const sentenceDiv = document.createElement('div');
        sentenceDiv.className = 'game-fill-sentence';
        sentenceDiv.style.cssText = `
            font-size: 1.15rem;
            line-height: 2.2;
            text-align: center;
            font-weight: 600;
            color: var(--text-primary);
        `;

        const parts = game.sentence.split('_BLANK_');
        const shuffledOpts = [...game.options].sort(() => Math.random() - 0.5);

        parts.forEach((part, idx) => {
            sentenceDiv.appendChild(document.createTextNode(part));
            if (idx < parts.length - 1) {
                const select = document.createElement('select');
                select.className = 'game-fill-blank';
                select.id = `fill-blank-${idx}`;
                select.style.cssText = `
                    background: var(--bg-secondary);
                    color: var(--accent-primary);
                    border: none;
                    border-bottom: 3px solid var(--accent-primary);
                    font-weight: 800;
                    padding: 0.2rem 0.5rem;
                    margin: 0 0.5rem;
                    border-radius: var(--radius-sm);
                    font-size: 1rem;
                    cursor: pointer;
                `;

                const defaultOpt = document.createElement('option');
                defaultOpt.value = "";
                defaultOpt.textContent = "...";
                select.appendChild(defaultOpt);

                shuffledOpts.forEach(opt => {
                    const opEl = document.createElement('option');
                    opEl.value = opt;
                    opEl.textContent = opt;
                    select.appendChild(opEl);
                });

                sentenceDiv.appendChild(select);
            }
        });

        DOM.gamePlayground.innerHTML = '';
        DOM.gamePlayground.appendChild(sentenceDiv);

        // Verification button
        const verifyBtn = document.createElement('button');
        verifyBtn.className = 'btn btn-primary';
        verifyBtn.style.marginTop = '1.5rem';
        verifyBtn.textContent = 'Verificar';
        verifyBtn.onclick = () => {
            let allCorrect = true;
            for (let i = 0; i < parts.length - 1; i++) {
                const sel = document.getElementById(`fill-blank-${i}`);
                if (sel.value !== game.correct[i]) {
                    allCorrect = false;
                }
            }

            if (allCorrect) {
                SoundEffects.playCorrect();
                DOM.gameFeedback.className = 'game-feedback success';
                DOM.gameFeedbackText.textContent = "¡Perfecto! Has completado el enunciado de forma correcta.";
                DOM.gameFeedback.classList.remove('hidden');
                DOM.btnModalNextStep.disabled = false;
                verifyBtn.disabled = true;
                for (let i = 0; i < parts.length - 1; i++) {
                    document.getElementById(`fill-blank-${i}`).disabled = true;
                }
            } else {
                SoundEffects.playIncorrect();
                DOM.gameFeedback.className = 'game-feedback error';
                DOM.gameFeedbackText.textContent = "Enunciado incorrecto. Revisa el orden conceptual e intenta nuevamente.";
                DOM.gameFeedback.classList.remove('hidden');
            }
        };

        DOM.gamePlayground.appendChild(verifyBtn);
    } 
    else if (game.type === 'match') {
        DOM.gameInstructionText.textContent = game.instruction || "Asocia los conceptos de la izquierda con su contraparte derecha:";

        const container = document.createElement('div');
        container.className = 'game-match-container';
        container.style.cssText = 'display:flex; width:100%; justify-content:space-between; gap:1rem;';

        const leftCol = document.createElement('div');
        leftCol.className = 'game-match-col';
        leftCol.style.cssText = 'display:flex; flex-direction:column; gap:0.75rem; width:48%;';

        const rightCol = document.createElement('div');
        rightCol.className = 'game-match-col';
        rightCol.style.cssText = 'display:flex; flex-direction:column; gap:0.75rem; width:48%;';

        const leftItems = game.pairs.map(p => p.left).sort(() => Math.random() - 0.5);
        const rightItems = game.pairs.map(p => p.right).sort(() => Math.random() - 0.5);

        let selectedLeft = null;
        let selectedRight = null;
        let matchesCount = 0;

        leftItems.forEach(leftVal => {
            const card = document.createElement('div');
            card.className = 'game-card-item';
            card.textContent = leftVal;
            card.setAttribute('data-left', leftVal);
            card.onclick = () => {
                if (card.classList.contains('matched')) return;
                leftCol.querySelectorAll('.game-card-item').forEach(c => c.classList.remove('selected'));
                card.classList.add('selected');
                selectedLeft = leftVal;
                checkMatchSelection();
            };
            leftCol.appendChild(card);
        });

        rightItems.forEach(rightVal => {
            const card = document.createElement('div');
            card.className = 'game-card-item';
            card.textContent = rightVal;
            card.setAttribute('data-right', rightVal);
            card.onclick = () => {
                if (card.classList.contains('matched')) return;
                rightCol.querySelectorAll('.game-card-item').forEach(c => c.classList.remove('selected'));
                card.classList.add('selected');
                selectedRight = rightVal;
                checkMatchSelection();
            };
            rightCol.appendChild(card);
        });

        container.appendChild(leftCol);
        container.appendChild(rightCol);

        DOM.gamePlayground.innerHTML = '';
        DOM.gamePlayground.appendChild(container);

        function checkMatchSelection() {
            if (selectedLeft && selectedRight) {
                const pair = game.pairs.find(p => p.left === selectedLeft && p.right === selectedRight);
                const leftCard = leftCol.querySelector(`[data-left="${CSS.escape(selectedLeft)}"]`);
                const rightCard = rightCol.querySelector(`[data-right="${CSS.escape(selectedRight)}"]`);

                if (pair) {
                    SoundEffects.playCorrect();
                    leftCard.classList.remove('selected');
                    rightCard.classList.remove('selected');
                    leftCard.classList.add('matched');
                    rightCard.classList.add('matched');

                    selectedLeft = null;
                    selectedRight = null;
                    matchesCount++;

                    if (matchesCount === game.pairs.length) {
                        DOM.gameFeedback.className = 'game-feedback success';
                        DOM.gameFeedbackText.textContent = "¡Perfecto! Has emparejado todos los conceptos correctamente.";
                        DOM.gameFeedback.classList.remove('hidden');
                        DOM.btnModalNextStep.disabled = false;
                    }
                } else {
                    SoundEffects.playIncorrect();
                    leftCard.style.background = 'rgba(239, 68, 68, 0.2)';
                    rightCard.style.background = 'rgba(239, 68, 68, 0.2)';
                    leftCard.style.borderColor = 'var(--danger)';
                    rightCard.style.borderColor = 'var(--danger)';

                    setTimeout(() => {
                        leftCard.classList.remove('selected');
                        rightCard.classList.remove('selected');
                        leftCard.style.background = '';
                        rightCard.style.background = '';
                        leftCard.style.borderColor = '';
                        rightCard.style.borderColor = '';
                    }, 600);

                    selectedLeft = null;
                    selectedRight = null;
                }
            }
        }
    } 
    else if (game.type === 'sort') {
        DOM.gameInstructionText.textContent = game.instruction || "Clasifica los elementos en las columnas académicas correspondientes:";

        // Create flex columns
        const colsContainer = document.createElement('div');
        colsContainer.className = 'game-sort-columns';
        colsContainer.style.cssText = 'display:flex; width:100%; gap:0.75rem;';

        const colElements = {};
        game.columns.forEach(colName => {
            const colDiv = document.createElement('div');
            colDiv.className = 'game-sort-col';
            colDiv.style.cssText = 'flex:1; background:rgba(15,23,42,0.25); border:1px solid var(--border-glass); border-radius:var(--radius-md); padding:0.75rem; min-height:160px; display:flex; flex-direction:column; gap:0.5rem;';

            const header = document.createElement('h5');
            header.style.cssText = 'text-align:center; font-weight:800; font-family:"Outfit"; font-size:0.85rem; color:var(--accent-primary); margin-bottom:0.5rem;';
            header.textContent = colName;
            colDiv.appendChild(header);

            const itemsCont = document.createElement('div');
            itemsCont.style.cssText = 'display:flex; flex-direction:column; gap:0.4rem; flex:1;';
            colDiv.appendChild(itemsCont);

            colsContainer.appendChild(colDiv);
            colElements[colName] = itemsCont;
        });

        const poolContainer = document.createElement('div');
        poolContainer.className = 'game-draggable-pool';
        poolContainer.style.cssText = 'display:flex; gap:0.5rem; flex-wrap:wrap; justify-content:center; width:100%; margin-top:1rem; border-top:1px solid var(--border-glass); padding-top:0.75rem;';

        DOM.gamePlayground.innerHTML = '';
        DOM.gamePlayground.appendChild(colsContainer);
        DOM.gamePlayground.appendChild(poolContainer);

        const cardPlacements = {};

        game.items.forEach((item, idx) => {
            const card = document.createElement('div');
            card.className = 'game-card-item';
            card.style.cssText = 'display:flex; flex-direction:column; gap:0.4rem; padding:0.4rem 0.6rem; font-size:0.8rem; background:var(--bg-primary);';

            const itemText = document.createElement('span');
            itemText.textContent = item.name;
            card.appendChild(itemText);

            const select = document.createElement('select');
            select.style.cssText = 'background:var(--bg-secondary); color:var(--text-primary); border:1px solid var(--border-glass); border-radius:4px; font-size:0.75rem; cursor:pointer; padding:0.1rem;';
            
            const defaultOpt = document.createElement('option');
            defaultOpt.value = "";
            defaultOpt.textContent = "Clasificar...";
            select.appendChild(defaultOpt);

            game.columns.forEach(colName => {
                const opt = document.createElement('option');
                opt.value = colName;
                opt.textContent = colName;
                select.appendChild(opt);
            });

            card.appendChild(select);
            poolContainer.appendChild(card);
            cardPlacements[idx] = { card, select, category: item.category };

            select.onchange = () => {
                const val = select.value;
                if (val) {
                    colElements[val].appendChild(card);
                } else {
                    poolContainer.appendChild(card);
                }
            };
        });

        // Verification button
        const verifyBtn = document.createElement('button');
        verifyBtn.className = 'btn btn-primary';
        verifyBtn.style.marginTop = '1rem';
        verifyBtn.textContent = 'Verificar';
        verifyBtn.onclick = () => {
            let allCorrect = true;
            game.items.forEach((item, idx) => {
                const p = cardPlacements[idx];
                if (p.select.value !== p.category) {
                    allCorrect = false;
                    p.card.style.borderColor = 'var(--danger)';
                    p.card.style.background = 'rgba(239, 68, 68, 0.15)';
                } else {
                    p.card.style.borderColor = 'var(--success)';
                    p.card.style.background = 'rgba(16, 185, 129, 0.15)';
                }
            });

            if (allCorrect) {
                SoundEffects.playCorrect();
                DOM.gameFeedback.className = 'game-feedback success';
                DOM.gameFeedbackText.textContent = "¡Perfecto! Has clasificado todos los elementos correctamente.";
                DOM.gameFeedback.classList.remove('hidden');
                DOM.btnModalNextStep.disabled = false;
                verifyBtn.disabled = true;
                game.items.forEach((item, idx) => {
                    cardPlacements[idx].select.disabled = true;
                    cardPlacements[idx].card.style.background = 'var(--success-bg)';
                });
            } else {
                SoundEffects.playIncorrect();
                DOM.gameFeedback.className = 'game-feedback error';
                DOM.gameFeedbackText.textContent = "Clasificación incorrecta. Revisa qué elementos no encajan.";
                DOM.gameFeedback.classList.remove('hidden');
            }
        };

        DOM.gamePlayground.appendChild(verifyBtn);
    }
}

// --- DYNAMIC DUOLINGO QUIZ GENERATOR & FILTER ---
function getSubnodeQuizQuestions(subnode) {
    let allQuestions = [];
    AppState.exams.forEach(exam => {
        if (exam && exam.questions) {
            allQuestions = allQuestions.concat(exam.questions);
        }
    });

    const keywords = subnode.keywords || [];
    let matches = allQuestions.filter(q => {
        const qText = (q.text || '').toLowerCase();
        const qExp = (q.explanation || '').toLowerCase();
        return keywords.some(k => {
            const kw = k.toLowerCase();
            return qText.includes(kw) || qExp.includes(kw) || (q.options || []).some(o => o.toLowerCase().includes(kw));
        });
    });

    // Fall back to module parent questions if matching keywords yields less than 5
    if (matches.length < 5) {
        const fallbackQuestions = allQuestions.filter(q => q.nodeId === subnode.module);
        matches = matches.concat(fallbackQuestions);
    }

    // Ensure uniqueness
    const unique = [];
    const seen = new Set();
    matches.forEach(q => {
        const key = q.text;
        if (!seen.has(key)) {
            seen.add(key);
            unique.push(q);
        }
    });

    // Shuffle and pick 5
    const shuffled = unique.sort(() => Math.random() - 0.5);
    const selected = shuffled.slice(0, 5);

    // Shuffle options for selected questions to randomize answer position
    return selected.map(q => {
        const optsWithIndex = q.options.map((opt, i) => ({text: opt, originalIndex: i}));
        const shuffledOpts = optsWithIndex.sort(() => Math.random() - 0.5);
        const newCorrectIdx = shuffledOpts.findIndex(opt => opt.originalIndex === q.correct);
        
        return {
            ...q,
            options: shuffledOpts.map(o => o.text),
            correct: newCorrectIdx,
            originalQuestion: q
        };
    });
}

function startSubnodeQuiz() {
    const subnode = TPO_SUBNODES[AppState.activeSubnodeId];
    const questions = getSubnodeQuizQuestions(subnode);

    AppState.subnodeQuizData = {
        questions: questions,
        currentQuestionIndex: 0,
        correctCount: 0,
        userAnswers: []
    };

    renderSubnodeQuizQuestion();
}

function renderSubnodeQuizQuestion() {
    const quiz = AppState.subnodeQuizData;
    const idx = quiz.currentQuestionIndex;
    const q = quiz.questions[idx];

    // Hide feedback banner drawer
    DOM.duoFeedbackBanner.classList.add('hidden');
    DOM.duoFeedbackBanner.classList.remove('correct', 'incorrect');

    DOM.quizQCounter.textContent = `Pregunta ${idx + 1} de 5`;
    DOM.quizQuestionText.textContent = q.text;

    // Render options
    DOM.quizOptionsGrid.innerHTML = '';
    q.options.forEach((opt, optIdx) => {
        const btn = document.createElement('button');
        btn.className = 'quiz-opt-btn';
        
        const badge = document.createElement('span');
        badge.className = 'quiz-opt-badge';
        badge.textContent = String.fromCharCode(65 + optIdx); // A, B, C, D

        const text = document.createElement('span');
        text.textContent = opt;

        btn.appendChild(badge);
        btn.appendChild(text);

        btn.onclick = () => handleQuizAnswer(optIdx);
        DOM.quizOptionsGrid.appendChild(btn);
    });
}

function handleQuizAnswer(optIdx) {
    const quiz = AppState.subnodeQuizData;
    const idx = quiz.currentQuestionIndex;
    const q = quiz.questions[idx];
    const isCorrect = (optIdx === q.correct);

    // Disable all options
    const btns = DOM.quizOptionsGrid.querySelectorAll('.quiz-opt-btn');
    btns.forEach(btn => btn.disabled = true);

    const selectedBtn = btns[optIdx];
    const correctBtn = btns[q.correct];

    // Track user answers
    quiz.userAnswers.push(optIdx);

    // Dynamic Sound & Visual feedback drawer
    DOM.duoFeedbackBanner.classList.remove('hidden');
    DOM.duoFeedbackBanner.classList.remove('correct', 'incorrect');

    if (isCorrect) {
        SoundEffects.playCorrect();
        quiz.correctCount++;
        selectedBtn.classList.add('correct');
        
        DOM.duoFeedbackBanner.classList.add('correct');
        DOM.duoBannerVerdict.textContent = '¡Correcto!';
        DOM.duoBannerIcon.className = 'fa-solid fa-circle-check';
        DOM.duoBannerExplanation.innerHTML = q.explanation || "¡Gran trabajo! Comprendes el concepto perfectamente.";
    } else {
        SoundEffects.playIncorrect();
        selectedBtn.classList.add('incorrect');
        correctBtn.classList.add('correct');

        DOM.duoFeedbackBanner.classList.add('incorrect');
        DOM.duoBannerVerdict.textContent = 'Incorrecto';
        DOM.duoBannerIcon.className = 'fa-solid fa-circle-xmark';
        DOM.duoBannerExplanation.innerHTML = `<b>Respuesta Correcta:</b> ${q.options[q.correct]}<br><br>${q.explanation || 'Revisa los materiales de lectura para profundizar en este punto.'}`;
        
        // Push error to reinforcement queue
        recordQuestionResult(q.originalQuestion.id || q.text, false, 5, q.nodeId);
    }

    // Wire up next button inside feedback banner
    DOM.btnDuoNextQ.onclick = () => {
        advanceSubnodeQuiz();
    };
}

function advanceSubnodeQuiz() {
    const quiz = AppState.subnodeQuizData;
    quiz.currentQuestionIndex++;

    if (quiz.currentQuestionIndex < 5) {
        renderSubnodeQuizQuestion();
    } else {
        renderSubnodeResults();
    }
}

function renderSubnodeResults() {
    DOM.modalSlideContainer.classList.add('hidden');
    DOM.modalGameContainer.classList.add('hidden');
    DOM.modalQuizContainer.classList.add('hidden');
    DOM.duoFeedbackBanner.classList.add('hidden');
    DOM.modalFooterNav.style.display = 'none';

    DOM.modalResultsContainer.classList.remove('hidden');

    const quiz = AppState.subnodeQuizData;
    const correct = quiz.correctCount;
    const grade = correct * 4; // Max score 20 (4 points per question)
    const isPassed = grade >= 14;

    DOM.completionScore.textContent = `${grade} / 20`;

    const subnodeId = AppState.activeSubnodeId;
    if (!AppState.subnodeGrades) {
        AppState.subnodeGrades = {};
    }

    // Save if higher than prior score
    const previousGrade = AppState.subnodeGrades[subnodeId] || 0;
    if (grade > previousGrade) {
        AppState.subnodeGrades[subnodeId] = grade;
        localStorage.setItem('tpo_subnode_grades', JSON.stringify(AppState.subnodeGrades));
    }

    // Live update the serpentine path behind the modal
    updatePathProgress();

    const icon = document.getElementById('completion-icon');
    const title = document.getElementById('completion-title');
    const msg = document.getElementById('completion-msg');
    const badge = DOM.completionStatusBadge;

    badge.className = 'grade-badge';

    if (isPassed) {
        icon.innerHTML = '<i class="fa-solid fa-trophy" style="font-size: 3rem; color: #eab308;"></i>';
        icon.className = 'celebration-icon animate-bounce';
        title.textContent = '¡Tema Completado!';
        msg.textContent = `¡Felicidades! Lograste responder ${correct} de 5 preguntas de forma correcta. Estás un paso más cerca de aprobar el examen.`;
        badge.textContent = '¡APROBADO!';
        badge.classList.add('passed');
        SoundEffects.playFanfare();
    } else {
        icon.innerHTML = '<i class="fa-solid fa-circle-exclamation" style="font-size: 3rem; color: var(--danger);"></i>';
        icon.className = 'celebration-icon';
        title.textContent = 'Repaso Sugerido';
        msg.textContent = `Respondiste ${correct} de 5 preguntas correctamente. Necesitas al menos 4 correctas (nota >= 14) para habilitar el siguiente tema de estudio.`;
        badge.textContent = 'BAJO EL MÍNIMO';
        badge.classList.add('failed');
        SoundEffects.playIncorrect();
    }
}

function setExamStudyMode(mode) {
    AppState.studyMode = mode;
    if (mode === 'practice') {
        DOM.btnTogglePractice.classList.add('active');
        DOM.btnToggleTest.classList.remove('active');
        DOM.feedbackHints.innerHTML = `<i class="fa-solid fa-info-circle" style="color: var(--accent-primary);"></i> Modo Práctica: Recibirás respuestas explicadas al instante.`;
    } else {
        DOM.btnToggleTest.classList.add('active');
        DOM.btnTogglePractice.classList.remove('active');
        DOM.feedbackHints.innerHTML = `<i class="fa-solid fa-info-circle" style="color: var(--accent-primary);"></i> Modo Examen: Simulación silenciosa cronometrada. Resultados al final.`;
    }
    
    // If exam is running, re-render question to apply mode styles
    if (AppState.currentExamData) {
        renderQuestion();
    }
}

// --- DASHBOARD FOR ALL EXAMS GRID ---
function renderDashboard(examsToRender) {
    DOM.examGrid.innerHTML = '';
    
    if (examsToRender.length === 0) {
        DOM.examGrid.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: var(--text-muted);">No se encontraron exámenes.</p>';
        return;
    }

    examsToRender.forEach((exam) => {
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
        
        card.addEventListener('click', () => {
            // By default traditional exams from grid launch in Test Mode (Modo Examen)
            AppState.studyMode = 'exam';
            startExam(exam);
        });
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

// --- REPASO RAPIDO: FLASHCARDS DECK ENGINE ---
function initializeFlashcardDeck(deckId) {
    AppState.currentDeckId = deckId;
    
    // Collect questions of this node
    const examIds = NodeExamsMapping[deckId] || [];
    let questions = [];
    
    examIds.forEach(id => {
        const exam = AppState.exams.find(e => e.id === id);
        if (exam && exam.questions) {
            questions = questions.concat(exam.questions);
        }
    });
    
    if (questions.length === 0) {
        AppState.flashcardsQueue = [
            {
                category: `Tema ${deckId}`,
                front: "Cargando tarjetas...",
                back: "Las tarjetas estarán disponibles tan pronto se carguen las preguntas JSON. Ejecuta esto con un Live Server local.",
                ref: "Sesión " + (deckId + 7)
            }
        ];
    } else {
        // Map questions into premium conceptual flashcards
        AppState.flashcardsQueue = questions.slice(0, 15).map(q => ({
            category: q.reference.split(',')[0],
            front: q.text,
            back: q.explanation,
            ref: q.reference
        }));
    }
    
    AppState.currentFlashcardIndex = 0;
    renderFlashcard();
}

function renderFlashcard() {
    if (AppState.flashcardsQueue.length === 0) return;
    
    // Reset flip class
    DOM.flashcardBox.classList.remove('flipped');
    
    const card = AppState.flashcardsQueue[AppState.currentFlashcardIndex];
    DOM.cardFrontCategory.textContent = card.category;
    DOM.cardFrontText.textContent = card.front;
    DOM.cardBackText.textContent = card.back;
    DOM.cardBackRef.innerHTML = `<i class="fa-solid fa-book-open"></i> Ref: ${card.ref}`;
    
    DOM.cardCounterText.textContent = `${AppState.currentFlashcardIndex + 1} / ${AppState.flashcardsQueue.length}`;
}

function nextFlashcard() {
    if (AppState.flashcardsQueue.length === 0) return;
    AppState.currentFlashcardIndex = (AppState.currentFlashcardIndex + 1) % AppState.flashcardsQueue.length;
    
    DOM.flashcardBox.classList.remove('flipped');
    setTimeout(renderFlashcard, 150); // small delay to match card face rotation reset
}

function prevFlashcard() {
    if (AppState.flashcardsQueue.length === 0) return;
    AppState.currentFlashcardIndex = (AppState.currentFlashcardIndex - 1 + AppState.flashcardsQueue.length) % AppState.flashcardsQueue.length;
    
    DOM.flashcardBox.classList.remove('flipped');
    setTimeout(renderFlashcard, 150);
}

function selectFlashcardDeck(deckId, element) {
    const deckBtns = DOM.flashcardsView.querySelectorAll('.deck-btn');
    deckBtns.forEach(btn => btn.classList.remove('active'));
    element.classList.add('active');
    
    initializeFlashcardDeck(deckId);
}

// --- ESTADISTICAS & REFORZAMIENTO INTELIGENTE ---
function recordQuestionResult(qId, isCorrect, timeSpentSecs, nodeId) {
    const history = JSON.parse(localStorage.getItem('tpo_question_history') || '{}');
    history[qId] = {
        correct: isCorrect,
        time: timeSpentSecs,
        nodeId: nodeId,
        timestamp: Date.now()
    };
    localStorage.setItem('tpo_question_history', JSON.stringify(history));
    
    // Synchronize errors list
    const failed = JSON.parse(localStorage.getItem('tpo_failed_questions') || '[]');
    const idx = failed.indexOf(qId);
    if (!isCorrect) {
        if (idx === -1) failed.push(qId);
    } else {
        if (idx !== -1) failed.splice(idx, 1);
    }
    AppState.failedQuestions = failed;
    localStorage.setItem('tpo_failed_questions', JSON.stringify(failed));
}

function renderStats() {
    const history = JSON.parse(localStorage.getItem('tpo_question_history') || '{}');
    const totalAnswered = Object.keys(history).length;
    
    let correctCount = 0;
    let totalTime = 0;
    
    const nodeStats = { 1: { correct: 0, total: 0 }, 2: { correct: 0, total: 0 }, 3: { correct: 0, total: 0 }, 4: { correct: 0, total: 0 }, 5: { correct: 0, total: 0 }, 6: { correct: 0, total: 0 } };
    
    Object.keys(history).forEach(qId => {
        const item = history[qId];
        if (item.correct) correctCount++;
        totalTime += item.time || 0;
        
        const nodeId = item.nodeId;
        if (nodeId && nodeStats[nodeId]) {
            nodeStats[nodeId].total++;
            if (item.correct) nodeStats[nodeId].correct++;
        }
    });
    
    const accuracy = totalAnswered > 0 ? Math.round((correctCount / totalAnswered) * 100) : 0;
    const avgTime = totalAnswered > 0 ? Math.round(totalTime / totalAnswered) : 0;
    
    // Render statistics boxes
    DOM.statsTotalAnswered.textContent = totalAnswered;
    DOM.statsAccuracy.textContent = `${accuracy}%`;
    DOM.statsAvgTime.textContent = `${avgTime}s`;
    
    // Render dynamic Node Mastery Levels
    let completedCount = 0;
    DOM.masteryList.innerHTML = '';
    
    for (let id = 1; id <= 6; id++) {
        const stats = nodeStats[id];
        const masteryPct = stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0;
        
        if (masteryPct >= 75) completedCount++;
        
        const row = document.createElement('div');
        row.className = 'mastery-row';
        row.innerHTML = `
            <div class="mastery-meta">
                <span class="mastery-title">${NodeTitles[id]}</span>
                <span class="mastery-percent">${masteryPct}%</span>
            </div>
            <div class="mastery-bar-bg">
                <div class="mastery-bar-fill" style="width: ${masteryPct}%"></div>
            </div>
        `;
        DOM.masteryList.appendChild(row);
    }
    
    DOM.statsNodesCompleted.textContent = `${completedCount} / 6`;
}

function startReinforcementQuiz() {
    const failedList = JSON.parse(localStorage.getItem('tpo_failed_questions') || '[]');
    
    if (failedList.length === 0) {
        alert("¡Excelente! No tienes preguntas con error registradas actualmente. Completa evaluaciones en la Ruta para registrar tus fallas.");
        return;
    }
    
    // Find failed questions database objects
    let questions = [];
    AppState.exams.forEach(exam => {
        if (exam.questions) {
            exam.questions.forEach(q => {
                if (failedList.includes(q.id)) {
                    questions.push(q);
                }
            });
        }
    });
    
    if (questions.length === 0) {
        alert("No se pudieron encontrar los datos de tus fallas en la base local. Por favor, reintenta tras responder nuevos exámenes.");
        return;
    }
    
    // Shuffle and pick 15 questions
    const shuffled = [...questions].sort(() => Math.random() - 0.5);
    const selectedQuestions = shuffled.slice(0, 15);
    
    const processedQuestions = selectedQuestions.map(q => {
        const optionsWithIndex = q.options.map((opt, i) => ({text: opt, originalIndex: i}));
        const shuffledOptions = optionsWithIndex.sort(() => Math.random() - 0.5);
        const newCorrectIndex = shuffledOptions.findIndex(opt => opt.originalIndex === q.correct);
        
        return {
            ...q,
            options: shuffledOptions.map(opt => opt.text),
            correct: newCorrectIndex
        };
    });
    
    AppState.currentExamData = {
        id: 999, // Custom temporary ID for reinforcement
        title: "Reforzamiento Inteligente de Fallas",
        session: "Debilidades Detectadas",
        questions: processedQuestions
    };
    
    AppState.currentQuestionIndex = 0;
    AppState.userAnswers = new Array(processedQuestions.length).fill(null);
    AppState.timeLeft = 15 * 60; // 15 mins
    
    // Run in Practice mode for instant drawer feedback
    AppState.studyMode = 'practice';
    setExamStudyMode('practice');
    
    DOM.currentExamTitle.textContent = AppState.currentExamData.title;
    switchView('exam-view');
    renderQuestion();
    startTimer();
}

// --- EVENT LISTENERS REGISTRATION ---
function setupEventListeners() {
    DOM.themeToggle.addEventListener('click', toggleTheme);
    DOM.searchInput.addEventListener('input', handleSearch);
    
    DOM.btnExitExam.addEventListener('click', exitToDashboard);
    DOM.btnBackDashboard.addEventListener('click', exitToDashboard);
    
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
            const targetId = e.currentTarget.getAttribute('data-target');
            
            // Update buttons
            DOM.practTabBtns.forEach(b => {
                b.classList.remove('active', 'btn-accent');
                b.classList.add('btn-secondary');
            });
            e.currentTarget.classList.add('active', 'btn-accent');
            e.currentTarget.classList.remove('btn-secondary');
            
            // Show Target Tab
            DOM.practExamTabs.forEach(tab => {
                tab.style.display = 'none';
                tab.classList.remove('active');
            });
            const targetTab = document.getElementById(targetId);
            if(targetTab) {
                targetTab.style.display = 'block';
                targetTab.classList.add('active');
                targetTab.style.opacity = '0';
                setTimeout(()=> targetTab.style.opacity = '1', 50);
            }
        });
    });
    
    DOM.btnCloseGrading.addEventListener('click', () => {
        DOM.gradingModal.classList.add('hidden');
    });
    
    // AI Config listeners
    DOM.btnConfigAi.addEventListener('click', openAiConfigModal);
    DOM.btnCloseAi.addEventListener('click', closeAiConfigModal);
    DOM.btnCancelAi.addEventListener('click', closeAiConfigModal);
    DOM.btnSaveAi.addEventListener('click', saveAiConfig);
    
    const providerSelect = document.getElementById('ai-provider-select');
    if (providerSelect) {
        providerSelect.addEventListener('change', (e) => {
            renderModelOptions(e.target.value);
            renderKeysInputs(e.target.value);
        });
    }
    const btnResetKeys = document.getElementById('btn-reset-keys');
    if (btnResetKeys) {
        btnResetKeys.addEventListener('click', resetExhaustedKeys);
    }
    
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

    // --- NEW GAMIFICATION EVENT HANDLERS ---
    DOM.navTabBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const viewId = e.currentTarget.getAttribute('data-target');
            switchView(viewId);
        });
    });

    // Modal Close
    if (DOM.expressModalClose) {
        DOM.expressModalClose.addEventListener('click', () => {
            DOM.expressModal.classList.add('hidden');
            stopSubnodeTts();
        });
    }

    // TTS Voice narrates slide summary
    if (DOM.btnPlayTts) {
        DOM.btnPlayTts.addEventListener('click', playSubnodeTts);
    }
    if (DOM.btnStopTts) {
        DOM.btnStopTts.addEventListener('click', stopSubnodeTts);
    }

    // Slide step buttons inside modal
    if (DOM.btnModalPrevStep) {
        DOM.btnModalPrevStep.addEventListener('click', () => {
            if (AppState.currentSubnodeStageIndex > 0) {
                AppState.currentSubnodeStageIndex--;
                renderSubnodeStudyStep();
            }
        });
    }
    if (DOM.btnModalNextStep) {
        DOM.btnModalNextStep.addEventListener('click', () => {
            if (AppState.currentSubnodeStageIndex < AppState.subnodeStudyStages.length - 1) {
                AppState.currentSubnodeStageIndex++;
                renderSubnodeStudyStep();
            }
        });
    }

    // Modal Results buttons
    if (DOM.btnModalFinishLesson) {
        DOM.btnModalFinishLesson.addEventListener('click', () => {
            DOM.expressModal.classList.add('hidden');
            stopSubnodeTts();
        });
    }
    if (DOM.btnModalRetryLesson) {
        DOM.btnModalRetryLesson.addEventListener('click', () => {
            initiateSubnodeStudy(AppState.activeSubnodeId);
        });
    }

    DOM.btnTogglePractice.addEventListener('click', () => {
        setExamStudyMode('practice');
    });

    DOM.btnToggleTest.addEventListener('click', () => {
        setExamStudyMode('exam');
    });

    DOM.flashcardBox.addEventListener('click', () => {
        DOM.flashcardBox.classList.toggle('flipped');
    });

    DOM.btnPrevCard.addEventListener('click', prevFlashcard);
    DOM.btnNextCard.addEventListener('click', nextFlashcard);

    // Deck Select button click
    const deckBtns = DOM.flashcardsView.querySelectorAll('.deck-btn');
    deckBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const deckId = parseInt(e.currentTarget.getAttribute('data-deck'));
            selectFlashcardDeck(deckId, e.currentTarget);
        });
    });

    DOM.btnStartReinforcement.addEventListener('click', startReinforcementQuiz);
}

// --- EXAM LOGIC ENGINE ---
function startExam(examData) {
    // Shuffling questions
    const shuffledQuestions = [...examData.questions].sort(() => Math.random() - 0.5);
    
    // Shuffling options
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
    AppState.userAnswers = new Array(processedQuestions.length).fill(null);
    AppState.timeLeft = 30 * 60; // 30 mins
    
    // Update Mode selectors in view
    setExamStudyMode(AppState.studyMode);
    
    // Update UI
    DOM.currentExamTitle.textContent = examData.title;
    switchView('exam-view');
    renderQuestion();
    startTimer();
}

function renderQuestion() {
    const qIndex = AppState.currentQuestionIndex;
    const qData = AppState.currentExamData.questions[qIndex];
    const totalQuestions = AppState.currentExamData.questions.length;
    
    // Re-trigger animation
    DOM.questionContainer.classList.remove('animate-slide-up');
    void DOM.questionContainer.offsetWidth; // trigger reflow
    DOM.questionContainer.classList.add('animate-slide-up');
    
    // Header updates
    DOM.questionCounter.textContent = `Pregunta ${qIndex + 1} de ${totalQuestions}`;
    DOM.progressBar.style.width = `${((qIndex + 1) / totalQuestions) * 100}%`;
    
    // Difficulty
    DOM.questionDifficulty.textContent = qData.difficulty === 'basic' ? 'Básica' : (qData.difficulty === 'intermediate' ? 'Intermedia' : 'Avanzada');
    DOM.questionDifficulty.className = `difficulty-badge diff-${qData.difficulty}`;
    
    // Question Text
    DOM.questionText.textContent = qData.text;
    
    // Start track time for this question
    AppState.questionStartTime = Date.now();
    
    // Options
    DOM.optionsContainer.innerHTML = '';
    const letters = ['A', 'B', 'C', 'D'];
    
    const answeredIndex = AppState.userAnswers[qIndex];
    const isAnswered = answeredIndex !== null;
    
    qData.options.forEach((optText, index) => {
        const btn = document.createElement('button');
        btn.className = `option-btn`;
        
        if (AppState.studyMode === 'practice') {
            if (isAnswered) {
                btn.disabled = true;
                if (index === qData.correct) {
                    btn.classList.add('correct');
                }
                if (index === answeredIndex && answeredIndex !== qData.correct) {
                    btn.classList.add('incorrect');
                }
                if (index === answeredIndex) {
                    btn.classList.add('selected');
                }
            } else {
                btn.addEventListener('click', () => selectOption(index));
            }
        } else {
            // Modo Examen: Standard select toggling
            if (answeredIndex === index) {
                btn.classList.add('selected');
            }
            btn.addEventListener('click', () => selectOption(index));
        }
        
        btn.innerHTML = `<span class="option-letter">${letters[index]}</span> <span>${optText}</span>`;
        DOM.optionsContainer.appendChild(btn);
    });
    
    // Nav Buttons
    DOM.btnPrev.disabled = qIndex === 0;
    
    if (qIndex === totalQuestions - 1) {
        DOM.btnNext.classList.add('hidden');
        DOM.btnSubmit.classList.remove('hidden');
    } else {
        DOM.btnNext.classList.remove('hidden');
        DOM.btnSubmit.classList.add('hidden');
    }

    // Render Drawer in Practice Mode if answered
    if (AppState.studyMode === 'practice' && isAnswered) {
        const isCorrect = answeredIndex === qData.correct;
        
        DOM.drawerVerdict.innerHTML = isCorrect 
            ? `<i class="fa-solid fa-circle-check"></i> ¡Excelente Respuesta! 🏆` 
            : `<i class="fa-solid fa-circle-xmark"></i> ¡Respuesta Incorrecta! ⚠️`;
        
        DOM.drawerVerdict.className = `drawer-header ${isCorrect ? 'correct' : 'incorrect'}`;
        DOM.practiceFeedbackDrawer.className = `practice-feedback-drawer ${isCorrect ? 'correct' : 'incorrect'}`;
        DOM.drawerText.textContent = qData.explanation;
        DOM.drawerReference.innerHTML = `<i class="fa-solid fa-book-open"></i> Ref: ${qData.reference}`;
        
        DOM.practiceFeedbackDrawer.style.display = 'block';
    } else {
        DOM.practiceFeedbackDrawer.style.display = 'none';
    }
}

function selectOption(index) {
    const qIndex = AppState.currentQuestionIndex;
    const qData = AppState.currentExamData.questions[qIndex];
    
    if (AppState.studyMode === 'practice') {
        if (AppState.userAnswers[qIndex] !== null) return; // Prevent multiple clicks
        
        AppState.userAnswers[qIndex] = index;
        const isCorrect = index === qData.correct;
        
        // Measure time spent
        const timeSpent = Math.round((Date.now() - AppState.questionStartTime) / 1000);
        
        // Record unique history
        recordQuestionResult(qData.id, isCorrect, timeSpent, qData.nodeId);
        
        // Render immediate styles and drawer
        renderQuestion();
    } else {
        // Modo Examen: Select normally
        AppState.userAnswers[qIndex] = index;
        const buttons = DOM.optionsContainer.querySelectorAll('.option-btn');
        buttons.forEach((btn, i) => {
            if (i === index) btn.classList.add('selected');
            else btn.classList.remove('selected');
        });
    }
}

function nextQuestion() {
    const totalQuestions = AppState.currentExamData.questions.length;
    if (AppState.currentQuestionIndex < totalQuestions - 1) {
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
    const totalQuestions = questions.length;
    
    questions.forEach((q, i) => {
        const userAns = AppState.userAnswers[i];
        const isCorrect = userAns === q.correct;
        
        if (isCorrect) {
            correctCount++;
        }
        
        // Save stats to history if in Modo Examen (since Practice logs immediately on select)
        if (AppState.studyMode === 'exam') {
            const timeSpent = 15; // default estimation for timed simulation
            recordQuestionResult(q.id, isCorrect, timeSpent, q.nodeId);
        }
    });
    
    const percentage = Math.round((correctCount / totalQuestions) * 100);
    
    // Save completed exam
    saveProgress(AppState.currentExamData.id);
    renderDashboard(AppState.exams); // refresh completed badges
    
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
    AppState.currentExamData = null;
    switchView('path-view'); // Default exit to visual road
}

// --- Practical Cases saving/loading utilities ---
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

// --- DEFAULT GLOBAL KEYS PRE-SEEDED ---
const DEFAULT_KEYS = {
    gemini: [
        '',
        '',
        '',
        ''
    ],
    openai: [
        '',
        '',
        '',
        ''
    ],
    groq: [
        '',
        '',
        '',
        '',
        ''
    ],
    openrouter: [
        '',
        '',
        '',
        '',
        ''
    ]
};

const PROVIDER_MODELS = {
    gemini: [
        { value: 'gemini-1.5-flash-latest', text: 'Gemini 1.5 Flash (Súper veloz, ideal para TPO)' },
        { value: 'gemini-1.5-pro-latest', text: 'Gemini 1.5 Pro (Razonamiento profundo y preciso)' }
    ],
    openai: [
        { value: 'gpt-4o-mini', text: 'GPT-4o Mini (Recomendado: rápido y muy inteligente)' },
        { value: 'gpt-4o', text: 'GPT-4o (Completo y de alto nivel intelectual)' },
        { value: 'gpt-3.5-turbo', text: 'GPT-3.5 Turbo (Clásico)' }
    ],
    groq: [
        { value: 'llama-3.1-70b-versatile', text: 'Llama 3.1 70B (Calificación instantánea y robusta)' },
        { value: 'llama3-8b-8192', text: 'Llama 3 8B (Súper veloz)' },
        { value: 'mixtral-8x7b-32768', text: 'Mixtral 8x7B (Especializado)' }
    ],
    openrouter: [
        { value: 'google/gemini-flash-1.5', text: 'Gemini 1.5 Flash (Gratuito en OpenRouter)' },
        { value: 'meta-llama/llama-3-8b-instruct:free', text: 'Llama 3 8B Instruct (Gratuito)' },
        { value: 'openai/gpt-4o-mini', text: 'GPT-4o Mini (Vía OpenRouter)' },
        { value: 'mistralai/mistral-7b-instruct:free', text: 'Mistral 7B Instruct (Gratuito)' }
    ]
};

async function callGeminiAPI(messages, model, key) {
    const systemPrompt = messages.find(m => m.role === 'system').content;
    const userPrompt = messages.find(m => m.role === 'user').content;
    
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            contents: [
                {
                    role: "user",
                    parts: [{ text: systemPrompt + "\n\n" + userPrompt }]
                }
            ],
            generationConfig: {
                responseMimeType: "application/json",
                temperature: 0.3
            }
        })
    });
    
    if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error?.message || `HTTP ${response.status}`);
    }
    
    const data = await response.json();
    const textContent = data.candidates[0].content.parts[0].text;
    return JSON.parse(textContent);
}

async function callOpenAICompatibleAPI(endpoint, messages, model, key, isOpenRouter = false) {
    const headers = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${key}`
    };
    
    if (isOpenRouter) {
        headers['HTTP-Referer'] = 'http://localhost:8000';
        headers['X-Title'] = 'TPO Simulator';
    }
    
    const response = await fetch(endpoint, {
        method: 'POST',
        headers: headers,
        body: JSON.stringify({
            model: model,
            messages: messages,
            response_format: { type: "json_object" },
            temperature: 0.3
        })
    });
    
    if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error?.message || `HTTP ${response.status}`);
    }
    
    const data = await response.json();
    return JSON.parse(data.choices[0].message.content);
}

async function callAIViaRotation(messages, provider, model) {
    let keys = [];
    const savedKeys = localStorage.getItem('tpo_api_keys_' + provider);
    if (savedKeys) {
        keys = JSON.parse(savedKeys);
    } else {
        keys = DEFAULT_KEYS[provider] || [];
    }
    
    const activeKeys = keys.filter(k => k && k.trim().length > 0);
    if (activeKeys.length === 0) {
        throw new Error(`No hay API Keys configuradas para el proveedor ${provider.toUpperCase()}.`);
    }
    
    const exhaustedKeys = JSON.parse(localStorage.getItem('tpo_exhausted_keys') || '{}');
    
    let lastError = "";
    for (let i = 0; i < activeKeys.length; i++) {
        if (exhaustedKeys[`${provider}_${i}`] === true) {
            continue;
        }
        
        const key = activeKeys[i];
        try {
            const loadingText = DOM.gradingLoading.querySelector('p');
            if (loadingText) {
                loadingText.innerHTML = `IA Analizando Respuestas...<br><span style="opacity:0.8; font-size:0.85rem; display:block; margin-top:0.5rem;"><i class="fa-solid fa-spinner fa-spin"></i> Evaluando con <strong>${provider.toUpperCase()} (${model})</strong><br>Llave #${i + 1} de ${activeKeys.length}...</span>`;
            }
            
            let result;
            if (provider === 'gemini') {
                result = await callGeminiAPI(messages, model, key);
            } else if (provider === 'openai') {
                result = await callOpenAICompatibleAPI('https://api.openai.com/v1/chat/completions', messages, model, key);
            } else if (provider === 'groq') {
                result = await callOpenAICompatibleAPI('https://api.groq.com/openai/v1/chat/completions', messages, model, key);
            } else if (provider === 'openrouter') {
                result = await callOpenAICompatibleAPI('https://openrouter.ai/api/v1/chat/completions', messages, model, key, true);
            }
            
            return result;
        } catch (err) {
            lastError = err.message || err;
            console.warn(`${provider.toUpperCase()} Llave #${i + 1} falló: ${lastError}`);
            
            exhaustedKeys[`${provider}_${i}`] = true;
            localStorage.setItem('tpo_exhausted_keys', JSON.stringify(exhaustedKeys));
        }
    }
    throw new Error(`Todas tus llaves para ${provider.toUpperCase()} (${activeKeys.length}) fallaron o están agotadas. Último error: ${lastError}`);
}

async function gradePracticalExam() {
    let totalChars = 0;
    let allText = "";
    let emptyCount = 0;
    
    const activeTab = document.querySelector('.pract-exam-tab.active');
    if (!activeTab) return;
    const activeTextareas = activeTab.querySelectorAll('.exam-textarea');
    
    activeTextareas.forEach(ta => {
        const val = ta.value.trim().toLowerCase();
        if (val.length < 10) emptyCount++;
        totalChars += val.length;
        allText += " " + val;
    });
    if (emptyCount === activeTextareas.length) {
        alert("Por favor, responde al menos una pregunta del examen actual antes de calificar.");
        return;
    }
    
    DOM.gradingModal.classList.remove('hidden');
    DOM.gradingLoading.classList.remove('hidden');
    DOM.gradingResults.classList.add('hidden');
    
    const activeProvider = localStorage.getItem('tpo_api_provider') || 'gemini';
    let activeModel = localStorage.getItem('tpo_api_model_active') || 'gemini-1.5-flash-latest';
    
    // Migrate old model names automatically
    if (activeModel === 'gemini-1.5-flash') activeModel = 'gemini-1.5-flash-latest';
    if (activeModel === 'gemini-1.5-pro') activeModel = 'gemini-1.5-pro-latest';
    
    let keys = [];
    const savedKeys = localStorage.getItem('tpo_api_keys_' + activeProvider);
    if (savedKeys) {
        keys = JSON.parse(savedKeys);
    } else {
        keys = DEFAULT_KEYS[activeProvider] || [];
    }
    const activeKeys = keys.filter(k => k && k.trim().length > 0);
    
    const exhaustedKeys = JSON.parse(localStorage.getItem('tpo_exhausted_keys') || '{}');
    const nonExhaustedKeysCount = activeKeys.filter((k, idx) => exhaustedKeys[`${activeProvider}_${idx}`] !== true).length;
    
    if (activeKeys.length === 0 || nonExhaustedKeysCount === 0) {
        const loadingText = DOM.gradingLoading.querySelector('p');
        if (loadingText) loadingText.textContent = "Calculando calificación heurística...";
        
        setTimeout(() => {
            let scores = [0, 0, 0, 0, 0];
            
            const kw1 = ['tradicional', 'ágil', 'agil', 'característica', 'estructura', 'mecanicista', 'orgánica', 'simple', 'funcional', 'divisional', 'híbrida'];
            let match1 = kw1.filter(w => allText.includes(w)).length;
            scores[0] = Math.min(5, Math.ceil(match1 * 0.8) + (totalChars > 500 ? 1 : 0));
            
            const kw2 = ['similitud', 'diferencia', 'jerarquía', 'jerarquia', 'autoridad', 'flujo', 'información', 'vertical', 'horizontal', 'centraliza', 'descentraliza'];
            let match2 = kw2.filter(w => allText.includes(w)).length;
            scores[1] = Math.min(5, Math.ceil(match2 * 0.8) + (totalChars > 800 ? 1 : 0));
            
            const kw3 = ['ejemplo', 'spotify', 'uber', 'apple', 'google', 'rappi', 'bcp', 'interbank', 'danper', 'toyota', 'empresa', 'actual'];
            let match3 = kw3.filter(w => allText.includes(w)).length;
            scores[2] = Math.min(3, Math.ceil(match3 * 0.6) + (totalChars > 1000 ? 1 : 0));
            
            const kw4 = ['cuadro', 'esquema', 'tabla', 'comparación', 'ventaja', 'desventaja', '-', '*', '|'];
            let match4 = kw4.filter(w => allText.includes(w)).length;
            scores[3] = Math.min(3, Math.ceil(match4 * 0.6));
            
            const kw5 = ['mintzberg', 'bauman', 'galbraith', 'sesión', 'sesion', 'teoría', 'costos', 'transacción', 'alineamiento', 'vuca'];
            let match5 = kw5.filter(w => allText.includes(w)).length;
            scores[4] = Math.min(4, Math.ceil(match5 * 0.7));
            
            if (totalChars > 3000 && scores.reduce((a,b)=>a+b) < 18) scores[4] = Math.min(4, scores[4] + 1);
            
            // Si no hay coincidencias clave y el texto es muy corto o parece texto sin sentido, se puntúa con 0.
            const totalMatches = match1 + match2 + match3 + match4 + match5;
            if (totalMatches === 0) {
                scores = [0, 0, 0, 0, 0];
            }
            
            const total = scores.reduce((a, b) => a + b, 0);
            
            DOM.gradingScoreText.textContent = `${total}/20`;
            DOM.gradingScorePath.style.strokeDasharray = `${(total/20)*100}, 100`;
            
            DOM.gradingScorePath.classList.remove('excellent', 'good', 'bad');
            if (total >= 16) DOM.gradingScorePath.classList.add('excellent');
            else if (total >= 11) DOM.gradingScorePath.classList.add('good');
            else DOM.gradingScorePath.classList.add('bad');
            
            DOM.gradingBreakdown.innerHTML = `
                <li><strong>Criterio 1 (Estructuras):</strong> ${scores[0]}/5 pts - <span style="opacity:0.7">${scores[0]>=4?'Excelente.':'Falta profundidad.'}</span></li>
                <li><strong>Criterio 2 (Comparativas):</strong> ${scores[1]}/5 pts - <span style="opacity:0.7">${scores[1]>=4?'Buen análisis.':'Detalla más el flujo.'}</span></li>
                <li><strong>Criterio 3 (Ejemplos):</strong> ${scores[2]}/3 pts - <span style="opacity:0.7">${scores[2]>=2?'Casos correctos.':'Faltan ejemplos.'}</span></li>
                <li><strong>Criterio 4 (Esquemas):</strong> ${scores[3]}/3 pts - <span style="opacity:0.7">${scores[3]>=2?'Claro.':'Añade tablas/listas.'}</span></li>
                <li><strong>Criterio 5 (Bibliografía):</strong> ${scores[4]}/4 pts - <span style="opacity:0.7">${scores[4]>=3?'Buenas referencias (Mintzberg/Galbraith).':'Cita autores.'}</span></li>
            `;
            
            if (DOM.gradingModalNote) {
                DOM.gradingModalNote.innerHTML = `<i class="fa-solid fa-info-circle"></i> Calificación Heurística (Falta configurar IA en pestañas).`;
            }
            
            DOM.gradingLoading.classList.add('hidden');
            DOM.gradingResults.classList.remove('hidden');
        }, 2000);
    } else {
        try {
            const questionsToGrade = [];
            activeTextareas.forEach(ta => {
                const qId = ta.id;
                const qLabel = ta.parentElement.querySelector('label').textContent;
                const userAns = ta.value.trim();
                const idealAns = perfectAnswers[qId] || "No disponible";
                
                questionsToGrade.push({
                    id: qId,
                    label: qLabel,
                    userAnswer: userAns,
                    idealAnswer: idealAns
                });
            });
            
            const systemPrompt = `Eres un docente de la Universidad Pacífico calificador experto de exámenes prácticos sobre Diseño y Teoría Organizacional del curso "Teoría y Procesos Organizacionales" (TPO).
Tu objetivo es evaluar y calificar las respuestas escritas de los estudiantes basándote en el solucionario ideal (Respuestas Ideales) provisto para cada pregunta, empleando una rúbrica justa de 0 a 20 puntos totales para todo el examen en conjunto.

Instrucciones de Calificación:
1. Sé justo, constructivo y riguroso.
2. Si la respuesta está vacía, es extremadamente corta (menos de una frase) o es texto sin sentido (tonterías, letras al azar, incoherencias), asígnale estrictamente 0% y 0 puntos.
3. Si la respuesta no tiene NINGUNA relación con la pregunta o la teoría de TPO, asígnale 0%. No regales puntos por compasión.
4. Si el estudiante responde con sus propias palabras demostrando que comprende el concepto teórico y los puntos clave de la respuesta ideal, califícalo muy alto (85%-100%).
5. Si la respuesta ideal contiene conceptos teóricos clave (ej. Mintzberg, Galbraith), el estudiante debe mencionarlos o describirlos adecuadamente.

Debes devolver obligatoriamente tu evaluación en formato JSON estricto con el siguiente esquema:
{
  "totalScore": 17.5,
  "scores": {
    "pract-e1-q1": 90,
    "pract-e1-q2": 80
  },
  "feedbacks": {
    "pract-e1-q1": "Excelente explicación de la estructura híbrida, aunque faltó profundizar en la disonancia de incentivos.",
    "pract-e1-q2": "Buen cuadro comparativo. Logras diferenciar con éxito los flujos de autoridad."
  },
  "criteriaBreakdown": [
    "<strong>Criterio 1 (Estructuras):</strong> 4.5/5 pts - Excelente descripción de estructuras.",
    "<strong>Criterio 2 (Comparativas):</strong> 4.0/5 pts - Buen análisis comparativo de jerarquía y flujos.",
    "<strong>Criterio 3 (Ejemplos):</strong> 2.5/3 pts - Ejemplos muy bien enmarcados.",
    "<strong>Criterio 4 (Esquemas):</strong> 3.0/3 pts - Presentación excelente y ordenada.",
    "<strong>Criterio 5 (Bibliografía):</strong> 3.5/4 pts - Mencionas a los autores clave."
  ]
}

Asegúrate de que:
- La clave 'scores' tenga de hijos los IDs exactos de las preguntas que se te pasan.
- Cada valor de 'scores' sea un número entero del 0 al 100 indicando el porcentaje de acierto.
- La suma de los puntos de los 5 criterios en 'criteriaBreakdown' sume exactamente el valor de 'totalScore' (que es sobre 20).
- Devuelvas únicamente el objeto JSON, sin envoltorios markdown, código markdown ni texto adicional.`;

            const userPrompt = `Por favor, califica mis respuestas para el Examen Práctico actual.
Aquí tienes las preguntas junto con mi respuesta y la respuesta ideal esperada:

${questionsToGrade.map((q, idx) => `
--- PREGUNTA #${idx + 1} (${q.id}) ---
Pregunta: ${q.label}
Mi Respuesta: "${q.userAnswer}"
Respuesta Ideal: "${q.idealAnswer}"
`).join('\n')}

Por favor evalúa detalladamente, calcula la nota total sobre 20 y provee el JSON de respuesta.`;

            const messages = [
                { role: "system", content: systemPrompt },
                { role: "user", content: userPrompt }
            ];
            
            const result = await callAIViaRotation(messages, activeProvider, activeModel);
            
            const total = Math.round(result.totalScore || 0);
            
            DOM.gradingScoreText.textContent = `${total}/20`;
            DOM.gradingScorePath.style.strokeDasharray = `${(total/20)*100}, 100`;
            
            DOM.gradingScorePath.classList.remove('excellent', 'good', 'bad');
            if (total >= 16) DOM.gradingScorePath.classList.add('excellent');
            else if (total >= 11) DOM.gradingScorePath.classList.add('good');
            else DOM.gradingScorePath.classList.add('bad');
            
            DOM.gradingBreakdown.innerHTML = result.criteriaBreakdown.map(crit => `<li>${crit}</li>`).join('');
            
            if (DOM.gradingModalNote) {
                DOM.gradingModalNote.innerHTML = `<i class="fa-solid fa-circle-check" style="color: var(--success);"></i> Calificado exitosamente con IA (<b>${activeProvider.toUpperCase()} - ${activeModel}</b>).`;
            }
            
            questionsToGrade.forEach(q => {
                const ta = document.getElementById(q.id);
                if (ta) {
                    const score = result.scores[q.id] || 0;
                    const fback = result.feedbacks[q.id] || "";
                    
                    const prevFb = ta.parentElement.querySelector('.ai-feedback-badge');
                    if (prevFb) prevFb.remove();
                    
                    const badge = document.createElement('div');
                    badge.className = 'ai-feedback-badge';
                    badge.style.marginTop = '0.5rem';
                    badge.style.padding = '0.75rem';
                    badge.style.borderRadius = 'var(--radius-sm)';
                    badge.style.fontSize = '0.85rem';
                    badge.style.borderLeft = '3px solid';
                    badge.style.transition = 'all 0.3s ease';
                    
                    if (score >= 80) {
                        badge.style.background = 'var(--success-bg)';
                        badge.style.borderLeftColor = 'var(--success)';
                        badge.style.color = 'var(--success)';
                        badge.innerHTML = `<strong>Calificación IA: Excelente (${score}%)</strong><br>${fback}`;
                    } else if (score >= 50) {
                        badge.style.background = 'rgba(245, 158, 11, 0.1)';
                        badge.style.borderLeftColor = 'var(--warning)';
                        badge.style.color = 'var(--warning)';
                        badge.innerHTML = `<strong>Calificación IA: Aceptable (${score}%)</strong><br>${fback}`;
                    } else {
                        badge.style.background = 'var(--danger-bg)';
                        badge.style.borderLeftColor = 'var(--danger)';
                        badge.style.color = 'var(--danger)';
                        badge.innerHTML = `<strong>Calificación IA: Requiere repasar (${score}%)</strong><br>${fback}`;
                    }
                    
                    ta.parentElement.appendChild(badge);
                }
            });
            
            DOM.gradingLoading.classList.add('hidden');
            DOM.gradingResults.classList.remove('hidden');
            
        } catch (err) {
            console.error(err);
            alert(err.message || "Ocurrió un error inesperado al procesar la calificación por IA.");
            DOM.gradingModal.classList.add('hidden');
        }
    }
}

// --- Respuestas Ideales 20/20 ---
function loadPerfectAnswers() {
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

// --- AI Modal Control Functions ---
function openAiConfigModal() {
    const savedProvider = localStorage.getItem('tpo_api_provider') || 'gemini';
    const providerSelect = document.getElementById('ai-provider-select');
    if (providerSelect) {
        providerSelect.value = savedProvider;
    }
    
    renderModelOptions(savedProvider);
    renderKeysInputs(savedProvider);
    
    DOM.aiModal.classList.remove('hidden');
}

function closeAiConfigModal() {
    DOM.aiModal.classList.add('hidden');
}

function renderModelOptions(provider) {
    const select = document.getElementById('ai-model-select');
    if (!select) return;
    select.innerHTML = '';
    const models = PROVIDER_MODELS[provider] || [];
    models.forEach(model => {
        const opt = document.createElement('option');
        opt.value = model.value;
        opt.textContent = model.text;
        select.appendChild(opt);
    });
    
    const savedModel = localStorage.getItem('tpo_api_model_' + provider);
    if (savedModel) {
        select.value = savedModel;
    }
}

function renderKeysInputs(provider) {
    const container = document.getElementById('api-keys-container');
    if (!container) return;
    container.innerHTML = '';
    
    let keys = [];
    const savedKeys = localStorage.getItem('tpo_api_keys_' + provider);
    if (savedKeys) {
        keys = JSON.parse(savedKeys);
    } else {
        keys = DEFAULT_KEYS[provider] || [];
    }
    
    const exhaustedKeys = JSON.parse(localStorage.getItem('tpo_exhausted_keys') || '{}');
    
    keys.forEach((key, index) => {
        const isExhausted = exhaustedKeys[`${provider}_${index}`] === true;
        const row = document.createElement('div');
        row.className = 'api-key-row';
        row.style.display = 'flex';
        row.style.alignItems = 'center';
        row.style.gap = '0.5rem';
        row.style.width = '100%';
        
        row.innerHTML = `
            <span style="font-size: 0.85rem; color: var(--text-muted); min-width: 120px; display: flex; align-items: center; gap: 0.3rem;">
                Llave ${provider.toUpperCase()} #${index + 1}:
            </span>
            <input type="password" class="exam-textarea api-key-input" data-provider="${provider}" data-index="${index}" value="${key}" placeholder="Ingresa tu llave para ${provider}..." style="min-height: 40px; padding: 0.5rem 1rem; flex-grow: 1;">
            ${isExhausted ? `
                <span class="badge badge-exhausted" style="font-size: 0.75rem; color: var(--danger); background: var(--danger-bg); padding: 0.25rem 0.5rem; border-radius: var(--radius-sm); border: 1px solid var(--danger); white-space: nowrap; display: flex; align-items: center; gap: 0.2rem;">
                    <i class="fa-solid fa-circle-exclamation"></i> Agotada
                </span>
            ` : `
                <span class="badge badge-active" style="font-size: 0.75rem; color: var(--success); background: var(--success-bg); padding: 0.25rem 0.5rem; border-radius: var(--radius-sm); border: 1px solid var(--success); white-space: nowrap; display: flex; align-items: center; gap: 0.2rem;">
                    <i class="fa-solid fa-circle-check"></i> Activa
                </span>
            `}
        `;
        
        container.appendChild(row);
    });
}

function resetExhaustedKeys() {
    const providerSelect = document.getElementById('ai-provider-select');
    if (!providerSelect) return;
    const activeProvider = providerSelect.value;
    
    const exhaustedKeys = JSON.parse(localStorage.getItem('tpo_exhausted_keys') || '{}');
    
    Object.keys(exhaustedKeys).forEach(key => {
        if (key.startsWith(activeProvider + '_')) {
            exhaustedKeys[key] = false;
        }
    });
    
    localStorage.setItem('tpo_exhausted_keys', JSON.stringify(exhaustedKeys));
    renderKeysInputs(activeProvider);
    alert(`¡Inventario de llaves para ${activeProvider.toUpperCase()} restablecido a ACTIVAS con éxito!`);
}

function saveAiConfig() {
    const providerSelect = document.getElementById('ai-provider-select');
    const modelSelect = document.getElementById('ai-model-select');
    if (!providerSelect || !modelSelect) return;
    
    const activeProvider = providerSelect.value;
    const activeModel = modelSelect.value;
    
    localStorage.setItem('tpo_api_provider', activeProvider);
    localStorage.setItem('tpo_api_model_' + activeProvider, activeModel);
    localStorage.setItem('tpo_api_model_active', activeModel);
    
    const inputs = document.querySelectorAll('.api-key-input');
    const keys = [];
    inputs.forEach(input => {
        keys.push(input.value.trim());
    });
    
    localStorage.setItem('tpo_api_keys_' + activeProvider, JSON.stringify(keys));
    
    alert("¡Configuración de IA guardada con éxito!");
    closeAiConfigModal();
}
