// SADARI.js

/* --- SCROLL PROGRESS BAR --- */
window.onscroll = function() { updateProgressBar(); };

function updateProgressBar() {
    let winScroll = document.body.scrollTop || document.documentElement.scrollTop;
    let height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    let scrolled = (winScroll / height) * 100;
    document.getElementById("myBar").style.width = scrolled + "%";
}

/* --- INTERSECTION OBSERVER UNTUK ANIMASI FADE-IN --- */
const faders = document.querySelectorAll('.fade-in');
const appearOptions = {
    threshold: 0.15,
    rootMargin: "0px 0px -50px 0px"
};

const appearOnScroll = new IntersectionObserver(function(entries, appearOnScroll) {
    entries.forEach(entry => {
        if (!entry.isIntersecting) {
            return;
        } else {
            entry.target.classList.add('visible');
            appearOnScroll.unobserve(entry.target);
        }
    });
}, appearOptions);

faders.forEach(fader => {
    appearOnScroll.observe(fader);
});

/* --- INTERACTIVE STEPS LOGIC --- */
let currentStep = 1;
const totalSteps = 6;

function showStep(stepIndex) {
    currentStep = stepIndex;
    
    // Update Konten
    document.querySelectorAll('.step-content').forEach(el => el.classList.remove('active'));
    document.getElementById(`step-${currentStep}`).classList.add('active');

    // Update Nav Buttons
    document.querySelectorAll('.step-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.step-btn')[currentStep - 1].classList.add('active');

    // Update Control Buttons state
    document.getElementById('btn-prev').disabled = currentStep === 1;
    document.getElementById('btn-next').disabled = currentStep === totalSteps;
}

function changeStep(direction) {
    let newStep = currentStep + direction;
    if (newStep >= 1 && newStep <= totalSteps) {
        showStep(newStep);
    }
}

/* --- MINI QUIZ LOGIC --- */
const quizData = [
    {
        question: "Kapan waktu terbaik melakukan SADARI?",
        options: ["Saat sedang haid deras", "Hari ke-7 sampai ke-10 setelah haid", "Kapan saja bebas setiap hari", "Hanya setahun sekali"],
        correct: 1
    },
    {
        question: "Jika benjolan kanker ditemukan saat ukurannya masih sangat kecil (< 1 cm), peluang sembuhnya adalah...",
        options: ["Hanya 10%", "Sekitar 50%", "Tidak bisa sembuh", "Hampir 100%"],
        correct: 3
    },
    {
        question: "SADARI merupakan singkatan dari?",
        options: ["Sadar Diri Sendiri", "Sakit Dada Kiri", "Periksa Payudara Sendiri", "Sadar Payudara Hari Ini"],
        correct: 2
    }
];

let currentQuestionIndex = 0;
let score = 0;

function loadQuiz() {
    const q = quizData[currentQuestionIndex];
    document.getElementById('question-text').innerText = `Pertanyaan ${currentQuestionIndex + 1}: ${q.question}`;
    
    const optionsContainer = document.getElementById('quiz-options');
    optionsContainer.innerHTML = '';
    
    q.options.forEach((opt, index) => {
        const btn = document.createElement('button');
        btn.className = 'opt-btn';
        btn.innerText = opt;
        btn.onclick = () => checkAnswer(index, btn);
        optionsContainer.appendChild(btn);
    });
}

function checkAnswer(selectedIndex, btnElement) {
    const correctIndex = quizData[currentQuestionIndex].correct;
    const allButtons = document.querySelectorAll('.opt-btn');
    
    allButtons.forEach(btn => btn.disabled = true);
    
    if (selectedIndex === correctIndex) {
        btnElement.classList.add('correct');
        score++;
    } else {
        btnElement.classList.add('wrong');
        allButtons[correctIndex].classList.add('correct'); // Tunjukkan jawaban benar
    }
    
    setTimeout(() => {
        currentQuestionIndex++;
        if (currentQuestionIndex < quizData.length) {
            loadQuiz();
        } else {
            document.getElementById('quiz-box').classList.add('hidden');
            const resultBox = document.getElementById('quiz-result');
            resultBox.classList.remove('hidden');
            document.getElementById('result-score').innerText = score;
            
            const emoji = document.getElementById('result-emoji');
            const title = document.getElementById('result-title');
            
            if(score === quizData.length) {
                emoji.innerText = '🌟'; title.innerText = 'Sempurna! Kamu hebat!';
            } else if (score > 0) {
                emoji.innerText = '👍'; title.innerText = 'Bagus! Tapi masih bisa lebih baik.';
            } else {
                emoji.innerText = '😅'; title.innerText = 'Wah, coba baca materi lagi yuk!';
            }
        }
    }, 1500);
}

function resetQuiz() {
    currentQuestionIndex = 0;
    score = 0;
    document.getElementById('quiz-result').classList.add('hidden');
    document.getElementById('quiz-box').classList.remove('hidden');
    loadQuiz();
}

// Initialize everything on load
document.addEventListener("DOMContentLoaded", () => {
    loadQuiz();
});