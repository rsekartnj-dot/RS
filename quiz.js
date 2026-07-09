// quiz.js - Boss Battle Quiz Engine

class BossQuiz {
    constructor() {
        this.questionsPool = [
            {
                q: "In a galvanic (voltaic) cell, which electrode is the site of oxidation?",
                options: ["Anode", "Cathode", "Salt Bridge", "Voltmeter"],
                correct: 0,
                hint: "Remember: AN OX and RED CAT (Anode = Oxidation, Cathode = Reduction)."
            },
            {
                q: "What is the standard cell potential (E°cell) of a Zinc-Copper galvanic cell? (E° Zn²⁺/Zn = -0.76 V, E° Cu²⁺/Cu = +0.34 V)",
                options: ["-0.42 V", "+0.42 V", "-1.10 V", "+1.10 V"],
                correct: 3,
                hint: "Use the formula: E°cell = E°cathode - E°anode. The copper electrode is the cathode."
            },
            {
                q: "Which direction do electrons flow in an operating electrochemical cell?",
                options: [
                    "From the cathode to the anode through the salt bridge",
                    "From the anode to the cathode through the external wire",
                    "From high reduction potential to low reduction potential through the electrolyte",
                    "Through the salt bridge to complete the charge balance"
                ],
                correct: 1,
                hint: "Electrons are generated at the anode by oxidation and travel through the circuit wire to the cathode where reduction takes place."
            },
            {
                q: "According to Faraday's Law, what happens to the mass of metal plated if you double the current and half the plating time?",
                options: ["It is doubled", "It is halved", "It remains unchanged", "It increases four-fold"],
                correct: 2,
                hint: "Faraday's formula is m = (I * t * M) / (z * F). Doubling I (current) and halving t (time) results in 2 * 0.5 = 1, keeping the yield constant."
            },
            {
                q: "What is the oxidation state of Manganese (Mn) in the permanganate ion (MnO₄⁻)?",
                options: ["+2", "+4", "+5", "+7"],
                correct: 3,
                hint: "Oxygen has an oxidation state of -2. The net charge of the ion is -1. So, Mn + 4(-2) = -1."
            },
            {
                q: "What is the primary function of a salt bridge in a galvanic cell?",
                options: [
                    "To allow electrons to flow directly between electrolytes",
                    "To maintain electrical neutrality by permitting ion migration",
                    "To supply metal atoms to the electrode surfaces",
                    "To measure standard cell potentials automatically"
                ],
                correct: 1,
                hint: "As oxidation and reduction occur, charges accumulate in both solutions. The salt bridge allows anions and cations to diffuse and neutralize this charge buildup."
            },
            {
                q: "If a redox reaction has a negative standard cell potential (E°cell < 0), what can be concluded?",
                options: [
                    "The reaction is spontaneous under standard conditions",
                    "The reaction is at chemical equilibrium",
                    "The reaction is non-spontaneous in the forward direction",
                    "The cell operates as a galvanic generator"
                ],
                correct: 2,
                hint: "Spontaneous reactions have positive voltages. Negative voltages require an external voltage supply (electrolytic cells) to force the reaction forward."
            }
        ];

        this.bossHp = 100;
        this.playerHp = 100;
        this.activeQuestions = [];
        this.currentQIdx = 0;
        
        this.timer = 45;
        this.timerInterval = null;
        this.isAnswering = false;

        this.init();
    }

    init() {
        // Event listener hooks
        const btnNext = document.getElementById('btn-next-question');
        if (btnNext) {
            btnNext.addEventListener('click', () => this.nextQuestion());
        }
    }

    initBattle() {
        this.bossHp = 100;
        this.playerHp = 100;
        this.currentQIdx = 0;
        this.isAnswering = false;

        // Shuffle and choose 5 random questions
        const shuffled = [...this.questionsPool].sort(() => 0.5 - Math.random());
        this.activeQuestions = shuffled.slice(0, 5);

        // Reset UI bars
        this.updateHealthBars();
        
        const btnNext = document.getElementById('btn-next-question');
        if (btnNext) btnNext.style.display = 'none';

        this.loadQuestion();
    }

    updateHealthBars() {
        const bBar = document.getElementById('boss-health-fill');
        const bText = document.getElementById('boss-health-text');
        const pBar = document.getElementById('player-shield-fill');
        const pText = document.getElementById('player-shield-text');

        if (bBar) bBar.style.width = `${this.bossHp}%`;
        if (bText) bText.textContent = `${this.bossHp} / 100 HP`;

        if (pBar) {
            pBar.style.width = `${this.playerHp}%`;
            // Change color depending on health
            if (this.playerHp < 35) {
                pBar.style.background = 'var(--accent-error)';
            } else {
                pBar.style.background = 'linear-gradient(90deg, var(--accent-cyan), var(--accent-green))';
            }
        }
        if (pText) pText.textContent = `${this.playerHp}% Charged`;
    }

    loadQuestion() {
        if (this.currentQIdx >= this.activeQuestions.length) {
            this.handleVictory();
            return;
        }

        const qNumber = document.getElementById('quiz-question-number');
        const qText = document.getElementById('quiz-question-text');
        const optionsContainer = document.getElementById('quiz-options-container');

        if (qNumber) qNumber.textContent = `Phase ${this.currentQIdx + 1} of ${this.activeQuestions.length}`;

        const question = this.activeQuestions[this.currentQIdx];
        if (qText) qText.textContent = question.q;

        if (optionsContainer) {
            optionsContainer.innerHTML = '';
            question.options.forEach((opt, idx) => {
                const btn = document.createElement('button');
                btn.className = 'answer-option';
                btn.textContent = opt;
                btn.addEventListener('click', () => this.handleAnswerSelect(idx));
                optionsContainer.appendChild(btn);
            });
        }

        // Reset and start countdown timer
        this.isAnswering = false;
        this.startTimer();
    }

    startTimer() {
        clearInterval(this.timerInterval);
        this.timer = 45;
        const timerText = document.getElementById('arena-timer-readout');
        if (timerText) timerText.textContent = `Time left: ${this.timer}s`;

        this.timerInterval = setInterval(() => {
            this.timer--;
            if (timerText) timerText.textContent = `Time left: ${this.timer}s`;
            
            if (this.timer <= 0) {
                clearInterval(this.timerInterval);
                this.handleTimeout();
            }
        }, 1000);
    }

    handleAnswerSelect(selectedIdx) {
        if (this.isAnswering) return;
        this.isAnswering = true;
        clearInterval(this.timerInterval);

        const question = this.activeQuestions[this.currentQIdx];
        const options = document.querySelectorAll('.answer-option');
        
        // Disable click on all options
        options.forEach(btn => btn.style.cursor = 'default');

        if (selectedIdx === question.correct) {
            // Correct Answer! Attack boss
            options[selectedIdx].classList.add('correct');
            this.bossHp = Math.max(0, this.bossHp - 20); // 5 questions = 20 HP each
            
            this.animateBossDamage();
        } else {
            // Wrong Answer! Shield absorbs shock
            options[selectedIdx].classList.add('incorrect');
            options[question.correct].classList.add('correct'); // Highlight correct

            this.playerHp = Math.max(0, this.playerHp - 25); // 4 mistakes = dead
            this.animatePlayerDamage();
        }

        this.updateHealthBars();

        // Show Next Button
        const btnNext = document.getElementById('btn-next-question');
        if (btnNext) btnNext.style.display = 'block';

        // Check early termination conditions
        if (this.playerHp <= 0) {
            setTimeout(() => this.handleDefeat(), 1500);
        } else if (this.bossHp <= 0) {
            setTimeout(() => this.handleVictory(), 1500);
        }
    }

    handleTimeout() {
        if (this.isAnswering) return;
        this.isAnswering = true;

        const question = this.activeQuestions[this.currentQIdx];
        const options = document.querySelectorAll('.answer-option');
        
        // Show correct answer and hit player
        options.forEach(btn => btn.style.cursor = 'default');
        options[question.correct].classList.add('correct');

        this.playerHp = Math.max(0, this.playerHp - 25);
        this.updateHealthBars();
        this.animatePlayerDamage();

        const btnNext = document.getElementById('btn-next-question');
        if (btnNext) btnNext.style.display = 'block';

        if (this.playerHp <= 0) {
            setTimeout(() => this.handleDefeat(), 1500);
        }
    }

    nextQuestion() {
        this.currentQIdx++;
        const btnNext = document.getElementById('btn-next-question');
        if (btnNext) btnNext.style.display = 'none';

        this.loadQuestion();
    }

    animateBossDamage() {
        const sprite = document.getElementById('boss-sprite');
        const aura = document.getElementById('boss-aura');

        if (sprite) {
            sprite.classList.add('damaged');
            setTimeout(() => sprite.classList.remove('damaged'), 400);
        }

        if (aura) {
            aura.classList.add('active');
            setTimeout(() => aura.classList.remove('active'), 1000);
        }
    }

    animatePlayerDamage() {
        const pContainer = document.querySelector('.player-battle-status');
        if (pContainer) {
            pContainer.animate([
                { transform: 'translateX(0px)' },
                { transform: 'translateX(-10px)' },
                { transform: 'translateX(10px)' },
                { transform: 'translateX(-6px)' },
                { transform: 'translateX(6px)' },
                { transform: 'translateX(0px)' }
            ], {
                duration: 400
            });
        }
    }

    handleVictory() {
        clearInterval(this.timerInterval);
        this.showResultModal(true);
    }

    handleDefeat() {
        clearInterval(this.timerInterval);
        this.showResultModal(false);
    }

    showResultModal(isVictory) {
        const modal = document.getElementById('quiz-result-modal');
        const title = document.getElementById('quiz-result-title');
        const icon = document.getElementById('quiz-result-icon');
        const summary = document.getElementById('quiz-result-summary');
        const achBadge = document.getElementById('quiz-achievement-unlocked');

        if (modal) {
            if (isVictory) {
                title.textContent = 'Victory!';
                title.style.color = 'var(--accent-green)';
                icon.textContent = '🏆';
                summary.textContent = 'You successfully depleted the Resistance Boss shields and restored voltage flow to the academy Grid!';
                
                // Add XP
                window.app.addXp(100);
                window.app.incrementActivityCount();
                
                // Achievement unlock
                window.app.unlockAchievement('boss_slayer');
                if (achBadge) {
                    document.getElementById('unlocked-achievement-name').textContent = 'Ohmic Exorcist';
                    achBadge.style.display = 'block';
                }
            } else {
                title.textContent = 'Defeat!';
                title.style.color = 'var(--accent-error)';
                icon.textContent = '💀';
                summary.textContent = 'Your battery shield was completely drained by the Boss resistance load. Level up your skills and try again!';
                if (achBadge) achBadge.style.display = 'none';
            }

            modal.classList.add('active');
        }
    }

    closeResultModal() {
        const modal = document.getElementById('quiz-result-modal');
        if (modal) modal.classList.remove('active');
        window.app.switchTab('dashboard');
    }

    forfeitBattle() {
        if (confirm("Are you sure you want to forfeit this battle? Your current progress will be lost.")) {
            clearInterval(this.timerInterval);
            window.app.switchTab('dashboard');
        }
    }
}

// Bind
window.quiz = new BossQuiz();
