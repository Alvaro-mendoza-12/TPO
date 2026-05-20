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
            `
            <div class="express-digest-section animate-fade-in">
                <h3><i class="fa-solid fa-sitemap" style="color:var(--accent-primary);"></i> La Estructura como Esqueleto</h3>
                <p>La <b>estructura organizacional</b> no es solo un organigrama colgado. Richard Daft (2010) la define como el <b>sistema formal</b> de tareas, relaciones de reporte de autoridad y coordinación que diseña la dirección.</p>
                <div class="slide-visual-box text-center">
                    <p style="font-size: 1.1rem; font-style: italic; color: var(--accent-primary); font-weight: 700; margin: 0;">
                        "La estructura es el esqueleto que sostiene viva a la organización."
                    </p>
                </div>
                <h4>3 Propósitos Esenciales (Daft):</h4>
                <ul>
                    <li><b>Asignar responsabilidades:</b> Quién hace qué, evitando vacíos de poder o duplicaciones.</li>
                    <li><b>Coordinar esfuerzos:</b> Sincronizar las áreas hacia objetivos comunes.</li>
                    <li><b>Integrar el aprendizaje:</b> Facilitar el flujo horizontal de conocimiento para innovar.</li>
                </ul>
            </div>
            `,
            `
            <div class="express-digest-section animate-fade-in">
                <h3><i class="fa-solid fa-route" style="color:var(--purple);"></i> La Regla de Alfred Chandler (1962)</h3>
                <p>El célebre historiador industrial Alfred Chandler formuló una de las máximas más importantes del diseño organizacional:</p>
                <div class="slide-visual-box" style="border-left: 5px solid var(--purple); background: var(--purple-light); padding: 1rem; border-radius: var(--radius-md);">
                    <h5 style="margin:0 0 0.5rem 0; color:var(--purple); font-weight:800; font-size:1.1rem;">"La estructura sigue a la estrategia"</h5>
                    <p style="margin:0; font-size:0.9rem; color:var(--text-secondary);">Si la estrategia cambia y la estructura no se adapta rápidamente, la organización entra en una ineludible crisis operativa y fracasa.</p>
                </div>
                <h4 style="margin-top: 1rem;"><i class="fa-solid fa-building" style="color: var(--accent-primary);"></i> Ejemplo en el Perú:</h4>
                <p>Cuando el <b>BCP</b> implementó una estrategia enfocada en la <i>diferenciación digital</i>, tuvo que reestructurar sus áreas funcionales tradicionales en squads de producto para poder innovar ágilmente.</p>
            </div>
            `
        ],
        audioText: "La estructura organizacional según Daft es el sistema formal de tareas y coordinación que sostiene a la empresa. Recuerda la regla fundamental de Alfred Chandler de 1962: La estructura sigue a la estrategia. Si la estrategia comercial cambia y la estructura interna no se adapta, la organización entra en crisis.",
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
            `
            <div class="express-digest-section animate-fade-in">
                <h3><i class="fa-solid fa-diagram-project" style="color:var(--accent-primary);"></i> El Organigrama y su Revelación</h3>
                <p>El organigrama es el <b>mapa formal</b> de la estructura organizacional. Muestra gráficamente unidades, niveles de autoridad y canales oficiales de comunicación.</p>
                <div class="slide-visual-box">
                    <h5 style="margin-bottom:0.5rem; color:var(--accent-primary);"><i class="fa-solid fa-eye"></i> Lo que revela a primera vista:</h5>
                    <ul style="margin: 0; padding-left: 1.25rem; font-size: 0.85rem;">
                        <li><b>Jerarquía:</b> Los niveles verticales de autoridad.</li>
                        <li><b>Departamentalización:</b> Criterios de agrupación (funciones, productos, clientes).</li>
                        <li><b>Tramo de Control:</b> Cuántos empleados supervisa directamente cada jefe (estrecho vs. amplio).</li>
                        <li><b>Centralización:</b> Dónde reside el poder de toma de decisiones.</li>
                    </ul>
                </div>
            </div>
            `,
            `
            <div class="express-digest-section animate-fade-in">
                <h3><i class="fa-solid fa-triangle-exclamation" style="color:var(--warning);"></i> Lo que NO Captura</h3>
                <p>El organigrama es una radiografía muy valiosa, pero tiene una limitación fundamental: <b>no captura la organización informal</b> ni los flujos reales de comunicación y poder informal entre colaboradores.</p>
                <div class="slide-visual-box text-center" style="background: var(--accent-light);">
                    <p style="margin:0; font-size: 0.9rem; font-weight:700; color: var(--text-primary);">
                        ¡Recuerda! Es solo la estructura formal de reportes, no la realidad total de las interacciones.
                    </p>
                </div>
            </div>
            `
        ],
        audioText: "El organigrama es la representación visual formal de la estructura de la empresa. Revela la jerarquía, departamentalización y el tramo de control de la organización. Sin embargo, no captura la comunicación informal ni las relaciones dinámicas invisibles entre los empleados.",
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
            `
            <div class="express-digest-section animate-fade-in">
                <h3><i class="fa-solid fa-arrows-spin" style="color:var(--purple);"></i> Los Mecanismos de Henry Mintzberg</h3>
                <p>Mintzberg (1979) afirma que coordinar es el problema central del diseño organizativo. Desarrolló 5 mecanismos fundamentales:</p>
                <ol style="font-size:0.9rem; line-height:1.6;">
                    <li><b>Ajuste Mutuo:</b> Comunicación informal directa (ej. startup de programadores).</li>
                    <li><b>Supervisión Directa:</b> Un jefe da órdenes directas y controla (ej. capataz de obra).</li>
                    <li><b>Normalización de Procesos:</b> Procedimientos escritos estándar (ej. recetas en McDonald's).</li>
                    <li><b>Normalización de Resultados:</b> Metas claras sobre qué entregar, sin importar el cómo (ej. gerentes con metas de venta).</li>
                    <li><b>Normalización de Habilidades:</b> Saberes previos certificados (ej. médicos en una cirugía quirúrgica).</li>
                </ol>
            </div>
            `
        ],
        audioText: "Según Henry Mintzberg, la coordinación es fundamental para evitar silos organizacionales. Los cinco mecanismos son ajuste mutuo por comunicación informal, supervisión directa por mandos, y las normalizaciones de procesos, resultados y habilidades profesionales previas.",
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
            `
            <div class="express-digest-section animate-fade-in">
                <h3><i class="fa-solid fa-network-wired" style="color:var(--accent-primary);"></i> Formas de Departamentalización</h3>
                <p>Daft clasifica las estructuras según cómo agrupan a sus miembros:</p>
                <div class="digest-table-wrapper" style="font-size: 0.8rem; margin:1rem 0;">
                    <table class="digest-table" style="width:100%;">
                        <thead>
                            <tr><th>Estructura</th><th>Condición Ideal</th><th>Ejemplo</th></tr>
                        </thead>
                        <tbody>
                            <tr><td><b>Funcional</b></td><td>1 solo producto, estable</td><td>Gloria S.A.</td></tr>
                            <tr><td><b>Divisional</b></td><td>Alta variedad de productos o clientes</td><td>Alicorp / BCP</td></tr>
                            <tr><td><b>Matricial</b></td><td>Proyectos complejos, doble reporte</td><td>Backus / IBM</td></tr>
                            <tr><td><b>En Red</b></td><td>Servicios digitales, outsourcing</td><td>Rappi Perú</td></tr>
                        </tbody>
                    </table>
                </div>
            </div>
            `
        ],
        audioText: "Las cuatro estructuras tradicionales son la funcional, que agrupa por especialidades como finanzas o ventas; la divisional, que agrupa por productos o clientes; la matricial, que maneja reporte dual; y la estructura en red, para firmas altamente distribuidas como Rappi.",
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
            `
            <div class="express-digest-section animate-fade-in">
                <h3><i class="fa-solid fa-sliders" style="color:var(--purple);"></i> Dimensiones del Diseño Organizacional</h3>
                <p>Las dimensiones describen la anatomía interna de cualquier estructura. Son 3 las variables clave:</p>
                <ul>
                    <li><b>Diferenciación Vertical:</b> Cantidad de niveles jerárquicos de autoridad (organizaciones altas vs. planas).</li>
                    <li><b>Diferenciación Horizontal:</b> Nivel de especialización y división de puestos en áreas diferentes.</li>
                    <li><b>Dispersión Física:</b> Nivel de descentralización geográfica de fábricas, oficinas y activos.</li>
                </ul>
            </div>
            `,
            `
            <div class="express-digest-section animate-fade-in">
                <h3><i class="fa-solid fa-lock" style="color:var(--accent-primary);"></i> Formalización y Centralización</h3>
                <p>Son los dos mecanismos de control más extendidos en la teoría:</p>
                <ul>
                    <li><b>Formalización:</b> El grado en que las tareas están documentadas por escrito (manuales, reglamentos, códigos).</li>
                    <li><b>Centralización:</b> Grado en que la toma de decisiones se concentra exclusivamente en la cúpula del ápice estratégico.</li>
                </ul>
            </div>
            `
        ],
        audioText: "Las dimensiones definen el diseño de la estructura. La diferenciación vertical mide los niveles jerárquicos. La diferenciación horizontal mide la división del trabajo. La formalización es la cantidad de manuales escritos, y la centralización indica si las decisiones las toma el ápice o se delegan.",
        game: {
            type: "fill",
            instruction: "Completa la relación de las diferenciaciones en la organización:",
            sentence: "La diferenciación _BLANK_ mide los niveles jerárquicos de autoridad, mientras la diferenciación _BLANK_ mide la especialización.",
            options: ["horizontal", "vertical"],
            correct: ["vertical", "horizontal"]
        }
    },
    "2.2": {
        id: "2.2",
        title: "Orgánica vs. Mecanicista",
        module: 2,
        pdfSource: "07-SesiÃ³n 09-TPO.pdf",
        keywords: ["mecanicista", "orgánica", "burns", "stalker", "vuca", "turbulento", "estable"],
        slides: [
            `
            <div class="express-digest-section animate-fade-in">
                <h3><i class="fa-solid fa-scale-balanced" style="color:var(--accent-primary);"></i> El Modelo de Burns & Stalker (1961)</h3>
                <p>Burns y Stalker demostraron que la estructura de una empresa debe responder a la estabilidad de su entorno:</p>
                <div class="slide-grid-2" style="font-size:0.8rem;">
                    <div class="slide-visual-box" style="border-top:4px solid var(--accent-primary); margin:0;">
                        <h5 style="color:var(--accent-primary); margin-bottom:0.25rem;">Mecanicista</h5>
                        <p style="margin:0; color:var(--text-secondary);">Para entornos estables. Rígida, alta formalización, muy centralizada, control estricto.</p>
                    </div>
                    <div class="slide-visual-box" style="border-top:4px solid var(--success); margin:0;">
                        <h5 style="color:var(--success); margin-bottom:0.25rem;">Orgánica</h5>
                        <p style="margin:0; color:var(--text-secondary);">Para entornos turbulentos / VUCA. Flexible, baja formalización, descentralizada, ajuste mutuo.</p>
                    </div>
                </div>
            </div>
            `
        ],
        audioText: "Burns y Stalker identificaron que en entornos estables funciona una estructura mecanicista, con alta centralización y manuales rígidos. Pero en entornos inciertos y turbulentos, se requiere una estructura orgánica, flexible y altamente descentralizada basada en ajuste mutuo.",
        game: {
            type: "sort",
            instruction: "Clasifica los atributos estructurales en Mecanicista u Orgánica:",
            columns: ["Mecanicista", "Orgánica"],
            items: [
                { name: "Alta Formalización y Reglas Escritas", category: "Mecanicista" },
                { name: "Equipos de Trabajo Autónomos y Colaboración", category: "Orgánica" },
                { name: "Poder de Decisión Concentrado en el Ápice", category: "Mecanicista" },
                { name: "Comunicación Horizontal y Ajuste Mutuo", category: "Orgánica" }
            ]
        }
    },
    "2.3": {
        id: "2.3",
        title: "Contingencia y Tamaño",
        module: 2,
        pdfSource: "07-SesiÃ³n 09-TPO.pdf",
        keywords: ["woodward", "tecnología", "masiva", "lotes", "proceso continuo", "tamaño"],
        slides: [
            `
            <div class="express-digest-section animate-fade-in">
                <h3><i class="fa-solid fa-industry" style="color:var(--purple);"></i> Tecnología de Woodward (1965)</h3>
                <p>Joan Woodward estudió cómo la tecnología industrial impacta el diseño estructural de la organización:</p>
                <ul>
                    <li><b>Producción Unitaria / Lotes Pequeños:</b> Hecho a medida. Requiere estructura <b>orgánica</b> adaptable.</li>
                    <li><b>Producción Masiva / Lotes Grandes:</b> Líneas de montaje estándar. Requiere estructura <b>mecanicista</b> muy formalizada (ej. autos).</li>
                    <li><b>Proceso Continuo:</b> Altamente automatizada (ej. refinería). Requiere estructura <b>orgánica</b> ágil con supervisión técnica.</li>
                </ul>
            </div>
            `
        ],
        audioText: "Joan Woodward descubrió que la tecnología empleada determina la estructura. Las empresas de producción masiva necesitan controles rígidos y mecanicistas, mientras que las firmas de lotes pequeños o de procesos altamente automatizados operan mejor de forma orgánica.",
        game: {
            type: "match",
            instruction: "Relaciona la tecnología industrial con la estructura contingente recomendada:",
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
            `
            <div class="express-digest-section animate-fade-in">
                <h3><i class="fa-solid fa-star" style="color:var(--warning);"></i> Modelo Estrella de Jay Galbraith</h3>
                <p>El diseño de una organización es exitoso únicamente cuando existe un <b>alineamiento armonioso</b> entre 5 vértices de diseño estratégico:</p>
                <div class="slide-visual-box" style="font-size:0.85rem; padding:0.75rem;">
                    <ul style="margin:0; padding-left:1.25rem;">
                        <li><b>Estrategia:</b> Visión, metas comerciales y ventajas competitivas.</li>
                        <li><b>Estructura:</b> Ubicación del poder de decisión y departamentalización.</li>
                        <li><b>Procesos:</b> Canales de información y mecanismos de flujo horizontal.</li>
                        <li><b>Recompensas:</b> Incentivos, OKRs y motivadores económicos/sociales.</li>
                        <li><b>Personal:</b> Selección, cultura y desarrollo de talento.</li>
                    </ul>
                </div>
            </div>
            `
        ],
        audioText: "El Modelo Estrella de Jay Galbraith enseña que el diseño exitoso requiere el alineamiento armonioso de cinco vértices estratégicos: Estrategia, Estructura, Procesos, Recompensas y Personal. Si uno falla, sabotea los objetivos de toda la empresa.",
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
            `
            <div class="express-digest-section animate-fade-in">
                <h3><i class="fa-solid fa-link-slash" style="color:var(--danger);"></i> La Disonancia de Diseño</h3>
                <p>La disonancia ocurre cuando los componentes de la Estrella se contradicen entre sí. Esto sabotea silenciosamente la estrategia comercial de la empresa.</p>
                <div class="slide-visual-box" style="border-left: 5px solid var(--danger); background: var(--danger-bg); padding:1rem;">
                    <h5 style="color:var(--danger); margin:0 0 0.5rem 0;">Ejemplo Crítico de Disonancia:</h5>
                    <p style="margin:0; font-size:0.9rem;">Exigir que las áreas operen en equipos ágiles multidisciplinarios (Estructura) pero recompensar a los empleados únicamente por su desempeño individual y aislado por silos (Recompensas).</p>
                </div>
            </div>
            `
        ],
        audioText: "La disonancia de diseño ocurre cuando los vértices se contradicen. Por ejemplo, si se exige agilidad y trabajo en equipo pero el sistema de incentivos evalúa de forma individual y por silos tradicionales, se genera una incoherencia destructiva.",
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
            `
            <div class="express-digest-section animate-fade-in">
                <h3><i class="fa-solid fa-cubes" style="color:var(--purple);"></i> Los 5 Componentes Clave (1979)</h3>
                <p>Henry Mintzberg establece que toda organización compleja consta de cinco componentes clave:</p>
                <ul>
                    <li><b>Ápice Estratégico:</b> Alta dirección, CEO y Directorio encargados de la visión global.</li>
                    <li><b>Línea Media:</b> Gerentes de enlace entre el ápice y las operaciones.</li>
                    <li><b>Núcleo de Operaciones:</b> Empleados que ejecutan el trabajo básico de producción.</li>
                    <li><b>Tecnoestructura:</b> Analistas que diseñan reglas y estandarizan procesos.</li>
                    <li><b>Staff de Apoyo:</b> Soporte indirecto a las actividades de la empresa (TI, legal, limpieza).</li>
                </ul>
            </div>
            `
        ],
        audioText: "Mintzberg determinó que las organizaciones complejas tienen cinco partes esenciales: el ápice estratégico o alta dirección; la línea media o gerencias medias; el núcleo operativo; la tecnoestructura que define procesos; y el staff que brinda soporte indirecto.",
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
        title: "Configuración Simple y Mecánica",
        module: 4,
        pdfSource: "09-Sesion11-TPO.pdf",
        keywords: ["simple", "maquinal", "mecánica", "burocracia", "ápice", "tecnoestructura"],
        slides: [
            `
            <div class="express-digest-section animate-fade-in">
                <h3><i class="fa-solid fa-cube" style="color:var(--accent-primary);"></i> Las Dos Primeras Configuraciones</h3>
                <p>Mintzberg agrupó las organizaciones según qué parte predomina y qué mecanismo coordina:</p>
                <ul>
                    <li><b>Estructura Simple:</b> Predomina el <b>Ápice Estratégico</b>. Coordinación por <b>Supervisión Directa</b>. Flexible, centralizada en el dueño (ej. pequeña tienda o startup recién nacida).</li>
                    <li><b>Burocracia Maquinal o Mecánica:</b> Predomina la <b>Tecnoestructura</b>. Coordinación por <b>Normalización de Procesos</b>. Rígida, eficiente, altamente regulada (ej. SUNAT, líneas aéreas).</li>
                </ul>
            </div>
            `
        ],
        audioText: "La estructura simple está centralizada en el dueño, gobernada por supervisión directa y el ápice estratégico. En contraste, la burocracia maquinal es rígida, eficiente y gobernada por manuales de procesos diseñados por la tecnoestructura.",
        game: {
            type: "match",
            instruction: "Relaciona la configuración estructural con su elemento dominante clave:",
            pairs: [
                { left: "Estructura Simple", right: "Ápice Estratégico dominando vía Supervisión Directa" },
                { left: "Burocracia Mecánica", right: "Tecnoestructura estandarizando los Procesos de trabajo" }
            ]
        }
    },
    "4.3": {
        id: "4.3",
        title: "Profesional, Divisional y Adhocracia",
        module: 4,
        pdfSource: "09-Sesion11-TPO.pdf",
        keywords: ["burocracia profesional", "divisional", "adhocracia", "núcleo", "línea media", "staff", "habilidades"],
        slides: [
            `
            <div class="express-digest-section animate-fade-in">
                <h3><i class="fa-solid fa-folder-open" style="color:var(--purple);"></i> Configuraciones Especializadas</h3>
                <p>Las últimas tres estructuras son más complejas y descentralizadas:</p>
                <ul>
                    <li><b>Burocracia Profesional:</b> Predomina el <b>Núcleo de Operaciones</b>. Coordinación por <b>Normalización de Habilidades</b>. Profesionales calificados y autónomos (ej. hospitales, universidades).</li>
                    <li><b>Forma Divisional:</b> Predomina la <b>Línea Media</b>. Coordinación por <b>Normalización de Resultados</b>. Unidades independientes con reporte de metas a la matriz (ej. Alicorp, BCP).</li>
                    <li><b>Adhocracia:</b> Predomina el <b>Staff de Apoyo y Núcleo</b>. Coordinación por <b>Ajuste Mutuo</b>. Innovadora y flexible (ej. consultorías creativas, NASA).</li>
                </ul>
            </div>
            `
        ],
        audioText: "La burocracia profesional empodera al núcleo de operarios autónomos como médicos o docentes. La forma divisional descentraliza el poder en la línea media fijando metas de resultados, y la adhocracia fomenta proyectos innovadores gobernados por ajuste mutuo.",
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
        pdfSource: "SesiÃ³n 12-.pdf",
        keywords: ["bauman", "líquido", "líquida", "modernidad", "sólida", "flexibilidad"],
        slides: [
            `
            <div class="express-digest-section animate-fade-in">
                <h3><i class="fa-solid fa-water" style="color:var(--accent-primary);"></i> Modernidad Líquida (Zygmunt Bauman)</h3>
                <p>Zygmunt Bauman define nuestra era como una <b>"modernidad líquida"</b>: los mercados, tecnologías y preferencias son volátiles, cambiantes e inestables, disolviendo las certezas sólidas de antaño.</p>
                <div class="slide-visual-box" style="border-left: 5px solid var(--accent-primary); background: var(--accent-light);">
                    <p style="margin:0; font-size:0.9rem; color:var(--text-secondary);">Las organizaciones "sólidas" (burocracias rígidas tradicionales) tienden a fracturarse ante el oleaje del mercado. Las organizaciones "líquidas" deben ser flexibles, mutables y adaptables.</p>
                </div>
            </div>
            `
        ],
        audioText: "Zygmunt Bauman acuñó el concepto de Modernidad Líquida para referirse a la inestabilidad de los mercados. Ante este dinamismo, las burocracias sólidas y rígidas tradicionales se rompen, y se requiere que las empresas sean adaptables y líquidas.",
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
        title: "Modelo Spotify",
        module: 5,
        pdfSource: "SesiÃ³n 12-.pdf",
        keywords: ["spotify", "squads", "tribus", "chapters", "guilds", "ágil"],
        slides: [
            `
            <div class="express-digest-section animate-fade-in">
                <h3><i class="fa-solid fa-bolt" style="color:var(--success);"></i> El Modelo Spotify en Detalle</h3>
                <p>Spotify reemplazó los silos tradicionales de reporte con una red de equipos autónomos altamente adaptables:</p>
                <ul>
                    <li><b>Squads:</b> Células pequeñas multidisciplinarias (6-10 personas) responsables totales de un producto digital.</li>
                    <li><b>Tribus:</b> Agrupación física y conceptual de squads alineados bajo un mismo flujo de negocio.</li>
                    <li><b>Chapters:</b> Familias de misma especialidad (ej. desarrolladores front-end de la tribu) liderados por un chapter lead.</li>
                    <li><b>Guilds:</b> Comunidades voluntarias de interés mutuo en toda la compañía.</li>
                </ul>
            </div>
            `
        ],
        audioText: "El Modelo Spotify es la respuesta ágil de una empresa líquida. Se organiza en squads de responsabilidad completa de producto, agrupaciones llamadas tribus, chapters de la misma disciplina y guilds voluntarios para intercambiar saberes.",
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
        title: "Economía de Plataformas",
        module: 5,
        pdfSource: "SesiÃ³n 12-.pdf",
        keywords: ["plataformas", "gig", "rappi", "uber", "algorítmica", "reputación", "red"],
        slides: [
            `
            <div class="express-digest-section animate-fade-in">
                <h3><i class="fa-solid fa-mobile-screen" style="color:var(--accent-primary);"></i> Plataformas de la Gig Economy</h3>
                <p>Empresas como <b>Uber, Rappi y Airbnb</b> operan como <b>organizaciones en red puramente digitales</b>. No poseen activos físicos (camiones, hoteles) ni planillas tradicionales gigantes.</p>
                <div class="slide-visual-box">
                    <h5 style="margin-bottom:0.5rem; color:var(--purple);"><i class="fa-solid fa-gears"></i> Dos pilares de control:</h5>
                    <ul style="margin: 0; padding-left: 1.25rem; font-size: 0.85rem;">
                        <li><b>Estandarización Algorítmica:</b> Un algoritmo asigna y califica tareas en tiempo real.</li>
                        <li><b>Control por Reputación Digital:</b> Los clientes y las estrellas califican al prestador, manteniendo el control de calidad sin supervisores tradicionales.</li>
                    </ul>
                </div>
            </div>
            `
        ],
        audioText: "Las plataformas de la Gig Economy como Uber y Rappi son redes digitales sin activos físicos tradicionales. Coordinan a miles de agentes independientes mediante la estandarización algorítmica y controlan la calidad a través de la reputación digital.",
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
        title: "Consecuencias del Diseño",
        module: 6,
        pdfSource: "11-SesiÃ³n 14-TPO.pdf",
        keywords: ["consecuencias", "formalización", "estrés", "burnout", "alienación", "tramo", "patologías"],
        slides: [
            `
            <div class="express-digest-section animate-fade-in">
                <h3><i class="fa-solid fa-heart-pulse" style="color:var(--danger);"></i> Impacto en las Personas</h3>
                <p>El diseño de una estructura influye directamente en la salud y el comportamiento laboral. La mala estructuración genera patologías organizacionales:</p>
                <ul>
                    <li><b>Exceso de Formalización:</b> Asfixia la iniciativa del trabajador, causando <b>alienación laboral</b> y apatía ante el cliente.</li>
                    <li><b>Centralización Extrema:</b> Produce una desesperante lentitud en la atención y desmotiva a los mandos inferiores.</li>
                    <li><b>Tramo de Control Estrecho:</b> Aumenta drásticamente los costos e incentiva la <b>microgestión asfixiante</b> de los jefes sobre sus subordinados.</li>
                </ul>
            </div>
            `
        ],
        audioText: "El mal diseño estructural tiene graves consecuencias psicosociales. El exceso de normas y tramos de control estrechos ahogan la autonomía e iniciativa del empleado, provocando desmotivación profunda, estrés continuo y burnout.",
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
        title: "Casos Reales Peruanos",
        module: 6,
        pdfSource: "11-SesiÃ³n 14-TPO.pdf",
        keywords: ["gloria", "interbank", "danper", "casos", "peruano", "peruanos"],
        slides: [
            `
            <div class="express-digest-section animate-fade-in">
                <h3><i class="fa-solid fa-briefcase" style="color:var(--accent-primary);"></i> Análisis Teórico de Casos Locales</h3>
                <p>Apliquemos los modelos estudiados a grandes corporaciones del mercado nacional:</p>
                <ul>
                    <li><b>Agroexportadora Danper:</b> Transicionó de una <i>Estructura Simple</i> (el fundador centralizando todo) a una <i>Estructura Funcional</i> formalizada para estandarizar procesos y lograr exportación a gran escala.</li>
                    <li><b>Grupo Gloria:</b> Emplea una <i>Estructura Divisional por Producto</i>. Descentraliza las operaciones y el P&L a gerencias regionales de lácteos evitando interferencias.</li>
                    <li><b>Interbank:</b> Estructura <i>híbrida y ambidiestra</i>. Operación tradicional centralizada y squads ágiles para innovación digital.</li>
                </ul>
            </div>
            `
        ],
        audioText: "En el Perú, vemos la teoría aplicada. Danper pasó de una estructura simple y centralizada a una funcional formalizada. El Grupo Gloria opera con una estructura divisional descentralizando responsabilidades, e Interbank convive de forma ambidiestra.",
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
    subnode.slides.forEach(slideHtml => {
        AppState.subnodeStudyStages.push({
            type: 'slide',
            html: slideHtml,
            audioText: subnode.audioText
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
