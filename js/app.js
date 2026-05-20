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
        DOM.completedCount.textContent = AppState.completedExams.size;
    }
}

function saveProgress(examId) {
    if (!examId || examId >= 800) return; // Don't save practice/reinforcement exams in completed list
    AppState.completedExams.add(examId);
    localStorage.setItem('tpo_completed_exams', JSON.stringify(Array.from(AppState.completedExams)));
    DOM.completedCount.textContent = AppState.completedExams.size;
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
    }
    
    window.scrollTo(0, 0);
}

// --- PATH PROGRESS & LOCK CONTROLLER ---
function updatePathProgress() {
    // Sequential unlock logic based on previous completed exams
    DOM.pathNodes.forEach(node => {
        const nodeId = parseInt(node.getAttribute('data-node'));
        node.classList.remove('active', 'locked', 'completed');
        
        if (nodeId === 1) {
            node.classList.add('active');
            return;
        }
        
        // Node is unlocked if previous node has at least one completed exam
        const prevNodeExams = NodeExamsMapping[nodeId - 1] || [];
        const isPrevCompleted = prevNodeExams.some(examId => AppState.completedExams.has(examId));
        
        const currentNodeExams = NodeExamsMapping[nodeId] || [];
        const isCurrentCompleted = currentNodeExams.every(examId => AppState.completedExams.has(examId));
        
        if (isCurrentCompleted) {
            node.classList.add('completed');
        } else if (isPrevCompleted || localStorage.getItem('tpo_emergency_unlocked') === 'true') {
            node.classList.add('active');
        } else {
            node.classList.add('locked');
        }
    });
}

// --- EXPRESS STUDY MODAL DIGESTS ---
const NodeDigests = {
    1: `
        <div class="express-digest-section">
            <h3><i class="fa-solid fa-sitemap"></i> Esqueleto Organizacional</h3>
            <p>La estructura es el esqueleto de la organización. Según <b>Chandler (1962)</b>: <i>"La estructura sigue a la estrategia"</i>. Si la estrategia cambia y la estructura no se adapta, la organización entra en crisis.</p>
            
            <h4>3 Propósitos Esenciales (Daft, 2010):</h4>
            <ul>
                <li><b>Asignar responsabilidades:</b> Define quién hace qué y las relaciones de reporte.</li>
                <li><b>Coordinar esfuerzos:</b> Sincroniza las unidades de trabajo hacia objetivos comunes.</li>
                <li><b>Integrar el aprendizaje:</b> Facilita el flujo de información horizontal y el conocimiento.</li>
            </ul>
            
            <h4>Las 4 Estructuras Básicas (Cuadro Comparativo):</h4>
            <div class="digest-table-wrapper">
                <table class="digest-table">
                    <thead>
                        <tr><th>Estructura</th><th>Condición Ideal</th><th>Mayor Riesgo</th><th>Ejemplo</th></tr>
                    </thead>
                    <tbody>
                        <tr><td><b>Funcional</b></td><td>Estable, 1 producto</td><td>Silos funcionales</td><td>Gloria S.A.</td></tr>
                        <tr><td><b>Divisional</b></td><td>Diversificación alta</td><td>Duplicación de costos</td><td>Alicorp / BCP</td></tr>
                        <tr><td><b>Matricial</b></td><td>Proyectos complejos</td><td>Conflicto de autoridad</td><td>P&G / Backus</td></tr>
                        <tr><td><b>En Red</b></td><td>Entornos dinámicos</td><td>Pérdida de control</td><td>Rappi Perú</td></tr>
                    </tbody>
                </table>
            </div>
            
            <h4>Mecanismos de Coordinación (Mintzberg, 1979):</h4>
            <ol>
                <li><b>Ajuste mutuo:</b> Comunicación informal directa (ej. startup de 5 programadores).</li>
                <li><b>Supervisión directa:</b> Un jefe da órdenes y controla resultados de forma directa.</li>
                <li><b>Normalización de procesos:</b> Procedimientos escritos, manuales y reglas (ej. McDonald's).</li>
                <li><b>Normalización de resultados:</b> Metas cuantitativas y outputs esperados (ej. gerentes divisionales con ROI).</li>
                <li><b>Normalización de habilidades:</b> Capacitación profesional común previa (ej. médicos en quirófano).</li>
            </ol>
        </div>
    `,
    2: `
        <div class="express-digest-section">
            <h3><i class="fa-solid fa-sliders"></i> Dimensiones del Diseño Organizacional</h3>
            <p>Las dimensiones describen las características internas de la estructura, dividiéndose en:</p>
            <ul>
                <li><b>Diferenciación Vertical:</b> Cantidad de niveles jerárquicos de autoridad (estructuras altas vs. planas).</li>
                <li><b>Diferenciación Horizontal:</b> Nivel de especialización y subdivisión del trabajo en departamentos.</li>
                <li><b>Dispersión Física:</b> Nivel de descentralización geográfica de las oficinas y fábricas de la empresa.</li>
                <li><b>Formalización:</b> Nivel de documentación escrita de procesos, manuales de funciones y reglas.</li>
                <li><b>Centralización:</b> Concentración del poder de decisión en el ápice estratégico.</li>
            </ul>
            
            <h3><i class="fa-solid fa-scale-balanced"></i> Teoría de la Contingencia (Lawrence & Lorsch, 1967)</h3>
            <p>Establece que <i>"no existe una estructura óptima universal; la estructura adecuada depende de contingencias"</i>:</p>
            
            <h4>1. Entorno y Turbulencia (Burns & Stalker, 1961):</h4>
            <ul>
                <li><b>Entorno Estable:</b> Estructura <b>Mecanicista</b> (alta especialización, alta formalización, centralizada, jerárquica).</li>
                <li><b>Entorno Turbulento / VUCA:</b> Estructura <b>Orgánica</b> (equipos autónomos, descentralización, baja formalización, ajuste mutuo).</li>
            </ul>
            
            <h4>2. Tecnología de Producción (Woodward, 1965):</h4>
            <ul>
                <li><b>Producción Unitaria / Pequeños Lotes:</b> Estructura orgánica flexible.</li>
                <li><b>Producción Masiva / Grandes Lotes:</b> Estructura mecanicista altamente formalizada.</li>
                <li><b>Proceso Continuo (ej. refinería):</b> Estructura orgánica con alta automatización.</li>
            </ul>
            
            <h4>3. Tamaño de la Organización:</h4>
            <p>A mayor tamaño, mayor es la necesidad de especialización y formalización, requiriendo descentralización operativa para evitar la parálisis del ápice.</p>
        </div>
    `,
    3: `
        <div class="express-digest-section">
            <h3><i class="fa-solid fa-star"></i> Modelo Estrella de Jay Galbraith</h3>
            <p>El diseño organizacional es exitoso solo cuando existe un <b>alineamiento armonioso</b> entre 5 dimensiones de diseño estratégico. La disonancia entre estas sabotea la estrategia de la empresa.</p>
            
            <div class="galbraith-star-digest">
                <div class="star-point">
                    <strong>1. Estrategia:</strong>
                    <p>La visión global, metas del negocio y ventajas competitivas del portafolio (costos, diferenciación).</p>
                </div>
                <div class="star-point">
                    <strong>2. Estructura:</strong>
                    <p>Ubicación del poder de decisión, criterios de departamentalización y jerarquías formales.</p>
                </div>
                <div class="star-point">
                    <strong>3. Procesos y Flujos:</strong>
                    <p>Sistemas verticales (presupuesto, planes) y mecanismos laterales horizontales (comités, redes de TI).</p>
                </div>
                <div class="star-point">
                    <strong>4. Sistemas de Recompensas:</strong>
                    <p>Incentivos, OKRs, bonificaciones y métricas que motivan a los empleados hacia las metas de la estrategia.</p>
                </div>
                <div class="star-point">
                    <strong>5. Prácticas de Personal:</strong>
                    <p>Procesos de selección, desarrollo, capacitación y cultura del talento humano idóneo.</p>
                </div>
            </div>
            
            <blockquote>
                <i class="fa-solid fa-triangle-exclamation" style="color:var(--warning);"></i> <b>Ejemplo de Disonancia:</b> Implementar equipos ágiles (Estructura) pero medir el desempeño individual de forma vertical y aislada por silos tradicionales (Recompensas).
            </blockquote>
        </div>
    `,
    4: `
        <div class="express-digest-section">
            <h3><i class="fa-solid fa-cubes"></i> Las 5 Partes de la Organización (Mintzberg, 1979)</h3>
            <p>Mintzberg establece que toda organización compleja consta de cinco componentes clave:</p>
            <ul>
                <li><b>Ápice Estratégico:</b> Alta dirección que diseña el rumbo a largo plazo y supervisa globalmente.</li>
                <li><b>Línea Media:</b> Gerentes medios que enlazan el ápice con el núcleo de operaciones mediante cadena jerárquica.</li>
                <li><b>Núcleo de Operaciones:</b> Empleados básicos que producen los servicios/bienes primarios.</li>
                <li><b>Tecnoestructura:</b> Analistas que estandarizan el trabajo (diseñan manuales, procesos y presupuestos).</li>
                <li><b>Staff de Apoyo:</b> Unidades que brindan soporte indirecto fuera de la corriente principal (legal, limpieza, TI).</li>
            </ul>
            
            <h3>Las 5 Configuraciones Estructurales Clásicas:</h3>
            <div class="digest-table-wrapper">
                <table class="digest-table">
                    <thead>
                        <tr><th>Estructura</th><th>Parte Dominante</th><th>Mecanismo Clave</th><th>Lógica</th></tr>
                    </thead>
                    <tbody>
                        <tr><td><b>Estructura Simple</b></td><td>Ápice Estratégico</td><td>Supervisión Directa</td><td>Flexible, informal, centralizado</td></tr>
                        <tr><td><b>Burocracia Mecánica</b></td><td>Tecnoestructura</td><td>Normalización de Procesos</td><td>Eficiente, repetitivo, rígido</td></tr>
                        <tr><td><b>Burocracia Profesional</b></td><td>Núcleo Operativo</td><td>Normalización de Habilidades</td><td>Alta autonomía, saber calificado</td></tr>
                        <tr><td><b>Forma Divisional</b></td><td>Línea Media</td><td>Normalización de Resultados</td><td>Autonomía por negocio descentralizado</td></tr>
                        <tr><td><b>Adhocracia</b></td><td>Staff de Apoyo / Núcleo</td><td>Ajuste Mutuo</td><td>Proyectos innovadores dinámicos</td></tr>
                    </tbody>
                </table>
            </div>
        </div>
    `,
    5: `
        <div class="express-digest-section">
            <h3><i class="fa-solid fa-water"></i> Modernidad Líquida (Zygmunt Bauman)</h3>
            <p>La sociedad de consumo y los mercados son cambiantes, volátiles e inciertos ("líquidos"), en contraste con la estabilidad "sólida" tradicional. Las empresas requieren una extrema flexibilidad y adaptabilidad.</p>
            
            <h3><i class="fa-solid fa-bolt"></i> Estructuras Ágiles (Modelo Spotify)</h3>
            <p>Spotify reemplazó las jerarquías con unidades altamente dinámicas y autónomas:</p>
            <ul>
                <li><b>Squads:</b> Células pequeñas (6-10 personas) autónomas e interdisciplinarias con responsabilidad completa de un producto.</li>
                <li><b>Tribus:</b> Agrupación física y conceptual de squads alineados bajo una misma cadena de valor de negocio.</li>
                <li><b>Chapters:</b> Familias de especialidad (ej. desarrolladores Android de la tribu) guiados por un Chapter Lead para mantener la calidad y el estándar.</li>
                <li><b>Guilds:</b> Comunidades voluntarias de interés mutuo que cruzan toda la compañía para compartir conocimiento.</li>
            </ul>
            
            <h3><i class="fa-solid fa-network-wired"></i> Economía de Plataformas (Gig Economy)</h3>
            <p>Empresas como <b>Rappi, Uber y Airbnb</b> operan como <b>organizaciones en red digitales</b>. No poseen activos físicos (camiones, hoteles) ni planillas gigantes. Su coordinación se basa en la <b>estandarización algorítmica</b> (un algoritmo asigna y califica tareas en tiempo real) y el control por reputación digital.</p>
        </div>
    `,
    6: `
        <div class="express-digest-section">
            <h3><i class="fa-solid fa-briefcase"></i> Consecuencias del Diseño Organizacional (Sesión 14)</h3>
            <p>El diseño de una estructura influye directamente en la conducta, motivación y salud de los trabajadores:</p>
            <ul>
                <li><b>Exceso de Formalización:</b> Restringe la autonomía, produciendo insatisfacción laboral y riesgos psicosociales (burnout, estrés continuo y alienación).</li>
                <li><b>Centralización Extrema:</b> Genera lentitud de respuesta al cliente y desmotivación en mandos inferiores.</li>
                <li><b>Tramo de Control Estrecho:</b> Aumenta los costos y fomenta la microgestión asfixiante sobre los subordinados.</li>
            </ul>
            
            <h3>Análisis Teórico de Casos Empresariales Peruanos:</h3>
            <ul>
                <li><b>Interbank:</b> Estructura híbrida/ambidiestra. Coexistencia de operaciones mecanicistas tradicionales reguladas y squads autónomos para innovación digital. Desafío: disonancia de incentivos compartidos.</li>
                <li><b>Agroexportadora Danper:</b> Transición de Estructura Simple (fundador como cuello de botella) a Estructura Funcional formalizada para estandarizar procesos y lograr exportación masiva.</li>
                <li><b>Grupo Gloria:</b> Conglomerado diversificado con Estructura Divisional por Producto. Descentraliza el P&L a gerencias regionales (Bolivia, Puerto Rico) evitando la interferencia de la casa matriz en Lima.</li>
            </ul>
        </div>
    `
};

function openExpressStudy(nodeId) {
    // Check if locked
    const node = [...DOM.pathNodes].find(n => parseInt(n.getAttribute('data-node')) === nodeId);
    if (node && node.classList.contains('locked')) {
        if (confirm("Este tema está bloqueado conceptualmente según tu progreso. ¿Deseas aplicar el ACCESO DE EMERGENCIA para habilitar todos los temas rápidamente para tu examen de mañana?")) {
            localStorage.setItem('tpo_emergency_unlocked', 'true');
            updatePathProgress();
        } else {
            return;
        }
    }
    
    AppState.activeNodeId = nodeId;
    DOM.expressNodeTag.textContent = `Tema ${nodeId}`;
    DOM.expressNodeTitle.textContent = NodeTitles[nodeId] ? NodeTitles[nodeId].replace(/^\d+\.\s*/, '') : '';
    DOM.expressNodeDigest.innerHTML = NodeDigests[nodeId] || "<p>Resumen express en desarrollo para esta sesión.</p>";
    DOM.expressModal.classList.remove('hidden');
}

function startNodePractice(nodeId, studyMode) {
    DOM.expressModal.classList.add('hidden');
    
    // Gather all questions for this node
    const examIds = NodeExamsMapping[nodeId] || [];
    let questions = [];
    
    examIds.forEach(id => {
        const exam = AppState.exams.find(e => e.id === id);
        if (exam && exam.questions) {
            questions = questions.concat(exam.questions);
        }
    });
    
    if (questions.length === 0) {
        alert("Asegúrate de que los archivos de examen estén cargados en el servidor local.");
        return;
    }
    
    // Shuffle and pick 15 questions
    const shuffled = [...questions].sort(() => Math.random() - 0.5);
    const selectedQuestions = shuffled.slice(0, 15);
    
    // Shuffle options for selected questions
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
        id: 800 + nodeId, // Custom temporary ID for node practice
        title: `${studyMode === 'practice' ? 'Práctica Express' : 'Cuestionario'} - ${NodeTitles[nodeId].replace(/^\d+\.\s*/, '')}`,
        session: `Nodo ${nodeId}`,
        questions: processedQuestions
    };
    
    AppState.currentQuestionIndex = 0;
    AppState.userAnswers = new Array(processedQuestions.length).fill(null);
    AppState.timeLeft = 20 * 60; // 20 minutes for practice
    AppState.studyMode = studyMode;
    
    // Toggle active toggle buttons in exam view
    setExamStudyMode(studyMode);
    
    // Show exam
    DOM.currentExamTitle.textContent = AppState.currentExamData.title;
    switchView('exam-view');
    renderQuestion();
    startTimer();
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

    DOM.pathNodes.forEach(node => {
        node.addEventListener('click', () => {
            const nodeId = parseInt(node.getAttribute('data-node'));
            openExpressStudy(nodeId);
        });
    });

    DOM.expressModalClose.addEventListener('click', () => {
        DOM.expressModal.classList.add('hidden');
    });

    DOM.btnModalPractice.addEventListener('click', () => {
        startNodePractice(AppState.activeNodeId, 'practice');
    });

    DOM.btnModalTest.addEventListener('click', () => {
        startNodePractice(AppState.activeNodeId, 'exam');
    });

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
