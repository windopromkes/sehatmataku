/* --- STATE MANAGEMENT --- */
let state = {
    pxPerMm: 0,
    calibrated: false,
    scores: { acuity: '-', color: '-', asti: '-', cont: '-' },
    status: { acuity: 'empty', color: 'empty', asti: 'empty', cont: 'empty' }
};

// DATABASE SOAL ISHIHARA (LINK PERTAMA SUDAH DIPERBAIKI KE DIRECT IMAGE)
const ishiharaData = [
    { src: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/ef/Eight_Ishihara_charts_for_testing_colour_blindness%2C_Europe_Wellcome_L0059158.jpg/1280px-Eight_Ishihara_charts_for_testing_colour_blindness%2C_Europe_Wellcome_L0059158.jpg', ans: 74 },
    { src: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1f/Eight_Ishihara_charts_for_testing_colour_blindness%2C_Europe_Wellcome_L0059159.jpg/1280px-Eight_Ishihara_charts_for_testing_colour_blindness%2C_Europe_Wellcome_L0059159.jpg', ans: 2 },
    { src: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/98/Eight_Ishihara_charts_for_testing_colour_blindness%2C_Europe_Wellcome_L0059160.jpg/1280px-Eight_Ishihara_charts_for_testing_colour_blindness%2C_Europe_Wellcome_L0059160.jpg', ans: 42 },
    { src: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0e/Eight_Ishihara_charts_for_testing_colour_blindness%2C_Europe_Wellcome_L0059161.jpg/1280px-Eight_Ishihara_charts_for_testing_colour_blindness%2C_Europe_Wellcome_L0059161.jpg', ans: 3 },
    { src: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0d/Eight_Ishihara_charts_for_testing_colour_blindness%2C_Europe_Wellcome_L0059162.jpg/1280px-Eight_Ishihara_charts_for_testing_colour_blindness%2C_Europe_Wellcome_L0059162.jpg', ans: 45 },
    { src: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c3/Ishihara_11.PNG/1280px-Ishihara_11.PNG', ans: 6 },
    { src: 'https://upload.wikimedia.org/wikipedia/commons/e/e0/Ishihara_9.png', ans: 74 },
    { src: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e7/Eight_Ishihara_charts_for_testing_colour_blindness%2C_Europe_Wellcome_L0059157.jpg/1280px-Eight_Ishihara_charts_for_testing_colour_blindness%2C_Europe_Wellcome_L0059157.jpg', ans: 97 }
];

const snellenSizes = [30, 20, 15, 10, 7, 5, 3.5]; 
const snellenLabels = ["20/200", "20/100", "20/70", "20/50", "20/40", "20/30", "20/20"];

/* --- LANDING PAGE LOGIC --- */
function enterApp() {
    const nameInput = document.getElementById('user-name-input');
    const name = nameInput.value.trim() || "Teman";
    
    document.getElementById('passport-title').innerHTML = `<i class="fas fa-notes-medical" style="color: var(--accent-blue);"></i> Paspor Kesehatan ${name}`;
    document.getElementById('welcome-title').innerText = `Hai, ${name}`;

    const landing = document.getElementById('landing-overlay');
    
    // Mulai animasi judul saat tombol ditekan
    startTypewriter();

    landing.style.opacity = '0';
    setTimeout(() => {
        landing.style.display = 'none';
    }, 500);
}

/* --- NAVIGATION --- */
function navigate(id) {
    document.querySelectorAll('.section, .section-fullscreen').forEach(el => {
        el.classList.remove('active');
        if(el.classList.contains('section-fullscreen')) el.style.display = 'none';
    });
    
    const target = document.getElementById(id);
    if(target.classList.contains('section-fullscreen')) {
        target.style.display = 'flex';
        setTimeout(() => target.classList.add('active'), 10);
    } else {
        target.classList.add('active');
    }
    
    document.getElementById('nav-home').classList.remove('active-nav');
    document.getElementById('nav-edu').classList.remove('active-nav');

    if(id === 'home') document.getElementById('nav-home').classList.add('active-nav');
    if(id === 'education') document.getElementById('nav-edu').classList.add('active-nav');

    if(id === 'education') {
        // Trigger Typewriter Effect
        startTypewriter();
    }

    window.scrollTo(0, 0);
}

/* --- EDU TOGGLE --- */
function toggleEdu(card) {
    document.querySelectorAll('.edu-card').forEach(c => {
        if(c !== card) c.classList.remove('open');
    });
    card.classList.toggle('open');
}

function checkCalAndStart(test) {
    if(!state.calibrated) { alert("Lakukan kalibrasi layar dulu!"); navigate('calibration'); return; }
    startTest(test);
}

/* --- CALIBRATION LOGIC --- */
function runCalUpdate() {
    const val = document.getElementById('calSlider').value;
    document.getElementById('calBox').style.width = val + 'px';
}
function saveCalibration() {
    const val = document.getElementById('calSlider').value;
    state.pxPerMm = val / 85.6; 
    state.calibrated = true;
    document.getElementById('cal-status-display').innerText = "✅ Layar Terkalibrasi";
    document.getElementById('cal-status-display').classList.add('done');
    document.querySelectorAll('.card').forEach(el => el.classList.remove('locked'));
    
    // Ubah tombol jadi biasa setelah kalibrasi selesai
    const btnCal = document.getElementById('btn-cal-home');
    if(btnCal) btnCal.className = 'btn-secondary';
    
    navigate('home');
}

/* --- RESULT HANDLER --- */
function finishTest(type, val, title, desc, isGood) {
    state.scores[type] = val;
    state.status[type] = isGood ? 'good' : 'bad';
    document.getElementById(`val-${type}`).innerText = val;
    const statEl = document.getElementById(`stat-${type}`);
    statEl.innerText = isGood ? 'Normal' : 'Perlu Cek';
    statEl.className = `score-status ${isGood ? 'status-good' : 'status-bad'}`;

    const modal = document.getElementById('res-modal');
    const icon = document.getElementById('res-icon');
    icon.innerHTML = isGood ? '<i class="fas fa-check-circle" style="color:var(--success)"></i>' : '<i class="fas fa-exclamation-triangle" style="color:var(--danger)"></i>';
    document.getElementById('res-title').innerText = title;
    document.getElementById('res-val').innerText = val;
    document.getElementById('res-desc').innerText = desc;
    
    modal.style.display = 'flex';
    setTimeout(() => modal.classList.add('show'), 10);
}

function closeModal() {
    document.getElementById('res-modal').classList.remove('show');
    setTimeout(() => {
        document.getElementById('res-modal').style.display = 'none';
        navigate('home');
    }, 300);
}

/* --- TEST LOGIC --- */
let snellenIdx = 0;
let snellenRot = 0;

function startTest(test) {
    if(test === 'acuity') { snellenIdx = 0; nextSnellen(); }
    if(test === 'color') { ishiharaIdx = 0; ishiharaScore = 0; loadIshihara(); }
    if(test === 'contrast') { contScore = 0; hitContrast(); }
    navigate('test-' + test);
}

function nextSnellen() {
    if(snellenIdx >= snellenSizes.length) {
        finishTest('acuity', '20/20', 'Mata Elang!', 'Ketajaman visual Anda sempurna.', true);
        return;
    }
    const px = snellenSizes[snellenIdx] * state.pxPerMm;
    const el = document.getElementById('snellen-char');
    el.style.fontSize = px + 'px';
    const rots = [0, 90, 180, 270];
    snellenRot = rots[Math.floor(Math.random()*4)];
    el.style.transform = `rotate(${snellenRot}deg)`;
}

function handleSnellenInput(dir) {
    let correct = false;
    if (dir=='right' && snellenRot==0) correct=true;
    if (dir=='down' && snellenRot==90) correct=true;
    if (dir=='left' && snellenRot==180) correct=true;
    if (dir=='up' && snellenRot==270) correct=true;

    if(correct) {
        snellenIdx++;
        const el = document.getElementById('snellen-char');
        el.style.color = 'var(--success)';
        setTimeout(()=>{ el.style.color='black'; nextSnellen(); }, 200);
    } else {
        let result = snellenIdx === 0 ? '< 20/200' : snellenLabels[snellenIdx-1];
        let isGood = snellenIdx > 4;
        finishTest('acuity', result, 'Hasil Ketajaman', isGood ? 'Penglihatan masih dalam batas wajar.' : 'Disarankan pemeriksaan lanjut ke optik.', isGood);
    }
}

/* --- ISHIHARA LOGIC (DIPERBAIKI) --- */
let ishiharaIdx = 0;
let ishiharaScore = 0;

function loadIshihara() {
    document.getElementById('ishihara-progress').innerText = `Soal ${ishiharaIdx+1} dari ${ishiharaData.length}`;
    
    const img = document.getElementById('ishihara-img');
    const loader = document.getElementById('ishihara-loader');
    const input = document.getElementById('color-input');
    const btnNext = document.getElementById('btn-next-ishihara');
    const btnSkip = document.getElementById('btn-skip-ishihara');

    img.style.display = 'none';
    loader.style.display = 'block';
    
    input.value = '';
    input.disabled = true;
    input.style.backgroundColor = '#f0f0f0';
    btnNext.disabled = true;
    btnSkip.disabled = true;

    img.src = ishiharaData[ishiharaIdx].src;

    img.onload = function() {
        loader.style.display = 'none';
        img.style.display = 'block';
        
        input.disabled = false;
        input.style.backgroundColor = 'white';
        btnNext.disabled = false;
        btnSkip.disabled = false;
        input.focus();
    };

    img.onerror = function() {
        loader.style.display = 'none';
        console.log("Image failed to load:", ishiharaData[ishiharaIdx].src);
        // Jangan auto-skip agar user sadar ada error, tapi di kasus production bisa di-skip.
        // Disini kita skip saja agar tes berlanjut.
        skipIshihara(); 
    };
}

function nextIshihara() {
    const val = parseInt(document.getElementById('color-input').value);
    // Cek jawaban
    if(val === ishiharaData[ishiharaIdx].ans) {
        ishiharaScore++;
    }
    
    ishiharaIdx++;
    if(ishiharaIdx < ishiharaData.length) {
        loadIshihara();
    } else {
        finishIshiharaTest();
    }
}

function skipIshihara() {
    ishiharaIdx++;
    if(ishiharaIdx < ishiharaData.length) {
        loadIshihara();
    } else {
        finishIshiharaTest(); // Memanggil finish, BUKAN nextIshihara
    }
}

function finishIshiharaTest() {
    // Scoring Logic: Benar >= 6 dari 8 soal dianggap Normal
    let isGood = ishiharaScore >= 6; 
    finishTest(
        'color', 
        `${ishiharaScore}/${ishiharaData.length}`, 
        isGood ? 'Normal' : 'Indikasi Buta Warna', 
        isGood ? 'Penglihatan warna Anda normal.' : 'Terdapat kesalahan identifikasi warna.', 
        isGood
    );
}

/* --- CONTRAST LOGIC --- */
let contScore = 0;
function hitContrast() {
    if(document.getElementById('test-contrast').classList.contains('active')){
        contScore++;
        document.getElementById('cont-score-disp').innerText = contScore - 1; 
        const dot = document.getElementById('contrast-target');
        dot.style.left = Math.random() * 80 + '%';
        dot.style.top = Math.random() * 70 + '%';
        let op = 0.15 - (contScore * 0.01);
        if(op < 0.005) op = 0.005;
        dot.style.opacity = op;
    }
}
function finishContrast() {
    let score = contScore - 1;
    let isGood = score >= 5;
    finishTest('cont', score, 'Sensitivitas Kontras', isGood ? 'Mata Anda peka terhadap cahaya redup.' : 'Anda mungkin kesulitan melihat di malam hari.', isGood);
}

/* --- ANATOMY SCANNER LOGIC --- */
function updateScanner(e) {
    const box = document.getElementById('anatomy-scanner');
    const inside = document.getElementById('anatomy-in');
    const rect = box.getBoundingClientRect();
    
    let clientX = e.clientX;
    let clientY = e.clientY;
    
    if(e.touches && e.touches.length > 0) {
        clientX = e.touches[0].clientX;
        clientY = e.touches[0].clientY;
    }

    const x = clientX - rect.left;
    const y = clientY - rect.top;
    inside.style.clipPath = `circle(100px at ${x}px ${y}px)`;
}
function resetScanner() {
    document.getElementById('anatomy-in').style.clipPath = `circle(0px at 50% 50%)`;
}

/* --- RISK & BLUE LIGHT INTERACTIVE --- */
function calculateTotalRisk() {
    const p = parseFloat(document.getElementById('risk-pagi').value) || 0;
    const s = parseFloat(document.getElementById('risk-siang').value) || 0;
    const so = parseFloat(document.getElementById('risk-sore').value) || 0;
    const m = parseFloat(document.getElementById('risk-malam').value) || 0;
    
    const total = p + s + so + m;
    document.getElementById('risk-total-hours').innerText = total;
    
    updateRisk(total);
}

function updateRisk(val) {
    const emoji = document.getElementById('risk-emoji');
    const text = document.getElementById('risk-text');
    const barFill = document.getElementById('risk-bar-fill');
    
    let color = '#4ade80'; // Green
    let emo = '😎';
    let txt = 'Aman Terkendali';
    
    if(val > 2) { color = '#facc15'; emo = '😐'; txt = 'Hati-hati, Bro!'; } // Yellow
    if(val > 5) { color = '#fb923c'; emo = '😵‍💫'; txt = 'Waduh, Bahaya!'; } // Orange
    if(val > 8) { color = '#f87171'; emo = '💀'; txt = 'Mata Lelah Max!'; } // Red
    
    emoji.innerText = emo;
    text.innerText = txt;
    text.style.color = color;
    
    if(barFill) {
        let pct = (val / 12) * 100;
        if(pct > 100) pct = 100;
        barFill.style.width = pct + '%';
        barFill.style.background = color;
    }
}

let isGadgetOn = true;
function toggleBlueLight() {
    isGadgetOn = !isGadgetOn;
    const btn = document.getElementById('btn-bl-toggle');
    const knob = document.getElementById('bl-knob');
    const visual = document.getElementById('bl-visual');
    const overlay = document.getElementById('bl-overlay');
    const icon = document.getElementById('bl-icon');
    const status = document.getElementById('bl-status');
    const desc = document.getElementById('bl-desc');
    
    if(!isGadgetOn) {
        // Mode Istirahat (Melatonin Naik)
        btn.style.background = '#10b981'; // Green
        knob.style.left = '23px';
        visual.style.background = 'linear-gradient(to bottom, #312e81, #1e1b4b)'; // Dark sleep mode
        overlay.style.background = 'rgba(0,0,0,0.3)';
        icon.className = 'fas fa-moon';
        icon.style.color = '#fcd34d'; // Yellow moon
        status.innerText = '✅ Melatonin: NAIK';
        status.style.color = '#a7f3d0';
        desc.innerText = 'Tanpa cahaya biru, otak memproduksi melatonin. Tubuh siap untuk tidur nyenyak. 😴';
    } else {
        // Mode Gadget (Melatonin Turun)
        btn.style.background = '#ef4444'; // Red
        knob.style.left = '3px';
        visual.style.background = 'linear-gradient(to bottom, #3b82f6, #1e3a8a)'; // Bright blue
        overlay.style.background = 'rgba(0, 100, 255, 0.2)';
        icon.className = 'fas fa-brain';
        icon.style.color = '#ffffff';
        status.innerText = '⚠️ Melatonin: TERHAMBAT';
        status.style.color = '#fecaca';
        desc.innerText = 'Cahaya biru gadget menipu otak "mengira" masih siang. Hormon tidur jadi berhenti diproduksi! 😳';
    }
}

/* --- SIMULATION LAB LOGIC --- */
let simState = { dist: false, light: false };

function toggleSim(type) {
    const visual = document.getElementById('sim-visual');
    const feedback = document.getElementById('sim-feedback');
    
    if(type === 'dist') {
        simState.dist = !simState.dist;
        document.getElementById('btn-sim-dist').classList.toggle('active');
        visual.classList.toggle('dist-ok');
        
        const distLabel = document.getElementById('sim-dist-text');
        if(distLabel) distLabel.innerHTML = simState.dist ? '<i class="fas fa-check-circle"></i> 40 cm (Ideal)' : '<i class="fas fa-exclamation-circle"></i> 15 cm (Terlalu Dekat)';
    } else if(type === 'light') {
        simState.light = !simState.light;
        document.getElementById('btn-sim-light').classList.toggle('active');
        visual.classList.toggle('light-on');
        
        const lightLabel = document.getElementById('sim-light-text');
        if(lightLabel) lightLabel.innerHTML = simState.light ? '<i class="fas fa-lightbulb"></i> Lampu Nyala' : '<i class="fas fa-power-off"></i> Lampu Mati';
    }

    // Generate Feedback
    if(simState.dist && simState.light) {
        feedback.innerText = "Sempurna! Mata aman, belajar nyaman. Pertahankan! 🎉";
        feedback.style.background = "rgba(74, 222, 128, 0.2)";
    } else {
        feedback.innerText = "Ayo atur lagi! Pastikan jarak aman dan pencahayaan ruangan cukup terang.";
        feedback.style.background = "rgba(0,0,0,0.2)";
    }
}

runCalUpdate();

/* --- READING PROGRESS LOGIC --- */
window.addEventListener('scroll', () => {
    const eduSection = document.getElementById('education');
    const progressBar = document.getElementById('reading-bar');
    
    if (eduSection && eduSection.classList.contains('active')) {
        const scrollTop = document.documentElement.scrollTop || document.body.scrollTop;
        const scrollHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const scrollPercent = scrollHeight > 0 ? (scrollTop / scrollHeight) * 100 : 0;
        progressBar.style.width = scrollPercent + "%";
    } else {
        progressBar.style.width = "0%";
    }
});

/* --- GEN Z QUIZ LOGIC --- */
const quizQuestions = [
    { q: "Berapa jarak ideal mata ke layar HP biar ga cepet minus?", a: ["10 cm (Deket banget)", "40-50 cm (Jarak Aman)", "1 meter (Kejauhan)", "Nempel di muka"], correct: 1 },
    { q: "Apa nama aturan istirahat mata yang paling hits?", a: ["Rule 20-20-20", "Rule 50-50", "Rule Tidur Siang", "Rule Mobile Legends"], correct: 0 },
    { q: "Wortel itu sebenernya fungsinya buat apa sih?", a: ["Nyembuhin minus total", "Bikin mata bisa laser", "Jaga kesehatan saraf mata", "Gak ada gunanya"], correct: 2 },
    { q: "Kalo mata kelilipan, yang HARAM dilakuin apa?", a: ["Kedip-kedip", "Tetesin obat mata", "Dikucek pake tangan kotor", "Cuci muka"], correct: 2 },
    { q: "Cahaya biru (Blue Light) dari HP bisa bikin apa?", a: ["Susah tidur (Insomnia)", "Mata jadi biru", "Kulit jadi glowing", "Baterai awet"], correct: 0 }
];

let currentQuizIdx = 0;
let quizScore = 0;

function startQuiz() {
    currentQuizIdx = 0;
    quizScore = 0;
    document.getElementById('quiz-start-screen').style.display = 'none';
    document.getElementById('quiz-result-screen').style.display = 'none';
    document.getElementById('quiz-game-screen').style.display = 'block';
    loadQuizQuestion();
}

function loadQuizQuestion() {
    const q = quizQuestions[currentQuizIdx];
    document.getElementById('quiz-question-text').innerText = q.q;
    const optsDiv = document.getElementById('quiz-options');
    optsDiv.innerHTML = '';
    
    // Update progress bar
    const pct = ((currentQuizIdx) / quizQuestions.length) * 100;
    document.getElementById('quiz-progress-fill').style.width = pct + '%';

    q.a.forEach((opt, idx) => {
        const btn = document.createElement('button');
        btn.className = 'quiz-option-btn';
        btn.innerText = opt;
        btn.onclick = () => checkQuizAnswer(idx, btn);
        optsDiv.appendChild(btn);
    });
}

function checkQuizAnswer(selectedIdx, btnElement) {
    const q = quizQuestions[currentQuizIdx];
    const optsDiv = document.getElementById('quiz-options');
    const buttons = optsDiv.getElementsByTagName('button');
    
    // Disable all buttons
    for(let btn of buttons) btn.disabled = true;

    if(selectedIdx === q.correct) {
        btnElement.classList.add('correct');
        quizScore++;
    } else {
        btnElement.classList.add('wrong');
        // Highlight correct answer
        buttons[q.correct].classList.add('correct');
    }

    setTimeout(() => {
        currentQuizIdx++;
        if(currentQuizIdx < quizQuestions.length) {
            loadQuizQuestion();
        } else {
            showQuizResult();
        }
    }, 1000);
}

function showQuizResult() {
    document.getElementById('quiz-game-screen').style.display = 'none';
    const resScreen = document.getElementById('quiz-result-screen');
    resScreen.style.display = 'block';
    
    document.getElementById('quiz-final-score').innerText = quizScore;
    
    let title, desc, emoji;
    if(quizScore === 5) {
        emoji = "👑"; title = "THE REAL SEPUH!"; desc = "Gila sih, lo paham banget soal mata. Pertahankan!";
    } else if(quizScore >= 3) {
        emoji = "🔥"; title = "Not Bad Lah!"; desc = "Lumayan paham, tapi masih bisa ditingkatin lagi bro.";
    } else {
        emoji = "🗿"; title = "NT (Nice Try)"; desc = "Waduh, kayaknya lo harus baca ulang materi di atas deh.";
    }
    
    document.getElementById('quiz-score-emoji').innerText = emoji;
    document.getElementById('quiz-score-title').innerText = title;
    document.getElementById('quiz-score-desc').innerText = desc;

    // Show next button after quiz finished
    document.getElementById('btn-next-quiz').style.display = 'block';
}

/* --- PROGRESSIVE REVEAL LOGIC --- */
function revealNextStep(btn) {
    const currentStep = btn.closest('.edu-step');
    let nextStep = currentStep.nextElementSibling;
    
    // Find next valid step
    while (nextStep && !nextStep.classList.contains('edu-step')) {
        nextStep = nextStep.nextElementSibling;
    }

    if (nextStep) {
        // Add fade out animation
        btn.classList.add('btn-fade-out');
        
        // Wait for animation to finish before showing next step
        setTimeout(() => {
            btn.style.display = 'none'; 

            // Tampilkan Loading Indicator
            const loader = document.createElement('div');
            loader.className = 'step-loader';
            loader.innerHTML = '<div class="step-dot"></div><div class="step-dot"></div><div class="step-dot"></div>';
            btn.parentNode.insertBefore(loader, btn.nextSibling);
            
            // Tambah jeda (delay) sebelum materi berikutnya muncul
            setTimeout(() => {
                loader.remove(); // Hapus loader
                nextStep.classList.add('active-step');
                nextStep.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }, 800);
        }, 300);
    }
}

/* --- TYPEWRITER EFFECT --- */
let typeTimeout;
function startTypewriter() {
    const titleEl = document.getElementById('edu-main-title');
    if (!titleEl) return;
    
    // Reset & Setup
    clearTimeout(typeTimeout);
    const text = "Edukasi Kesehatan Mata untuk Remaja";
    titleEl.innerText = "";
    titleEl.classList.add('typewriter-cursor');
    
    let i = 0;
    function type() {
        if (i < text.length) {
            titleEl.innerText += text.charAt(i);
            i++;
            typeTimeout = setTimeout(type, 50); // Kecepatan mengetik
        } else {
            setTimeout(() => titleEl.classList.remove('typewriter-cursor'), 1500);
        }
    }
    type();
}

/* --- BANNER PARALLAX EFFECT --- */
document.addEventListener('mousemove', (e) => {
    const banner = document.querySelector('.edu-header-banner');
    // Only animate if banner is visible
    if (!banner || banner.offsetParent === null) return;

    const icons = banner.querySelectorAll('.banner-floating-icon');
    icons.forEach((icon, index) => {
        const speed = (index + 1) * 15;
        const x = (window.innerWidth - e.pageX * speed) / 100;
        const y = (window.innerHeight - e.pageY * speed) / 100;
        icon.style.transform = `translate(${x}px, ${y}px) rotate(${index % 2 === 0 ? -10 : 10}deg)`;
    });
});

/* --- HABIT CHECKLIST LOGIC --- */
function toggleHabit(el) {
    el.classList.toggle('active');
}

function checkHabits() {
    const activeCards = document.querySelectorAll('.habit-card.active');
    const count = activeCards.length;
    const total = document.querySelectorAll('.habit-card').length;
    
    const resBox = document.getElementById('habit-result');
    const title = document.getElementById('habit-result-title');
    const desc = document.getElementById('habit-result-desc');
    const meter = document.getElementById('habit-meter-fill');
    
    resBox.style.display = 'block';
    resBox.className = 'habit-result-box'; // reset class
    
    // Calculate percentage (inverse because selecting items is bad)
    // 0 selected = 100% healthy
    let healthPct = 100 - ((count / total) * 100);
    
    // Animate scroll
    resBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
    
    setTimeout(() => {
        meter.style.width = healthPct + '%';
        
        if(count <= 1) {
            resBox.classList.add('habit-result-good');
            meter.style.background = 'var(--success)';
            title.innerText = "👍 Kebiasaan Kamu Sehat!";
            desc.innerText = "Wah keren! Kamu sudah menjaga mata dengan baik. Pertahankan ya!";
        } else if(count <= 3) {
            resBox.classList.add('habit-result-warn');
            meter.style.background = 'var(--warning)';
            title.innerText = "⚠️ Hati-hati, Mulai Berisiko";
            desc.innerText = "Ada beberapa kebiasaan yang perlu dikurangi nih. Yuk mulai perbaiki dari sekarang.";
        } else {
            resBox.classList.add('habit-result-bad');
            meter.style.background = 'var(--danger)';
            title.innerText = "🚨 Mata Kamu Dalam Bahaya!";
            desc.innerText = "Waduh! Banyak banget kebiasaan buruknya. Mata kamu pasti capek banget. Harus berubah sekarang juga!";
        }

        // Show next button after checking habits
        document.getElementById('btn-next-habit').style.display = 'block';
    }, 100);
}

function toggleCommit(el) {
    el.classList.toggle('active');
    // Change icon if active
    const icon = el.querySelector('.commit-status i');
    if(el.classList.contains('active')) {
        icon.className = 'fas fa-check';
    } else {
        icon.className = 'fas fa-lock';
    }
}

function submitCommitment() {
    const activeCards = document.querySelectorAll('.commit-card.active');
    if(activeCards.length < 4) {
        alert("Yuk kunci semua janji komitmen dulu! 😉");
        return;
    }
    
    document.getElementById('btn-commit').style.display = 'none';
    const successMsg = document.getElementById('commit-success');
    successMsg.style.display = 'block';
    
    // Scroll to success message
    successMsg.scrollIntoView({ behavior: 'smooth', block: 'center' });

    // Show next button after commitment
    document.getElementById('btn-next-commit').style.display = 'block';
}

/* --- DARK MODE LOGIC --- */
function toggleDarkMode() {
    document.body.classList.toggle('dark-mode');
    const isDark = document.body.classList.contains('dark-mode');
    localStorage.setItem('darkMode', isDark);
    updateDarkModeIcon(isDark);
}

function updateDarkModeIcon(isDark) {
    const btn = document.getElementById('btn-dark-mode');
    if(btn) {
        btn.innerHTML = isDark ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
        btn.title = isDark ? "Mode Terang" : "Mode Gelap";
    }
}

if (localStorage.getItem('darkMode') === 'true') {
    document.body.classList.add('dark-mode');
}
window.addEventListener('load', () => updateDarkModeIcon(document.body.classList.contains('dark-mode')));