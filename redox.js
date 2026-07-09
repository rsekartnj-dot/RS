// redox.js - Redox balancing game controller

class RedoxPuzzle {
    constructor() {
        this.levels = [
            {
                id: 1,
                name: 'Level 1: Silver & Copper',
                media: 'Acidic Solution',
                points: 30,
                hintTitle: 'Balancing Simple Redox',
                hintText: `
                    <h4>Key Steps:</h4>
                    <ol>
                        <li>Determine oxidation states: <strong>Cu(s)</strong> is 0, <strong>Ag⁺</strong> is +1. <strong>Cu²⁺</strong> is +2, <strong>Ag(s)</strong> is 0.</li>
                        <li>Write half-reactions:
                            <ul>
                                <li>Oxidation: Cu → Cu²⁺ + 2e⁻</li>
                                <li>Reduction: Ag⁺ + e⁻ → Ag</li>
                            </ul>
                        </li>
                        <li>Equalize electron exchange: Multiply the silver half-reaction by 2 to balance electrons.</li>
                        <li>Combine: <strong>1 Cu + 2 Ag⁺ → 1 Cu²⁺ + 2 Ag</strong>.</li>
                    </ol>
                `,
                terms: [
                    { type: 'coeff', value: 1, index: 0 },
                    { type: 'chem', text: 'Cu(s)' },
                    { type: 'plus', text: '+' },
                    { type: 'coeff', value: 1, index: 1 },
                    { type: 'chem', text: 'Ag⁺(aq)' },
                    { type: 'arrow', text: '→' },
                    { type: 'coeff', value: 1, index: 2 },
                    { type: 'chem', text: 'Cu²⁺(aq)' },
                    { type: 'plus', text: '+' },
                    { type: 'coeff', value: 1, index: 3 },
                    { type: 'chem', text: 'Ag(s)' }
                ],
                targetCoeffs: [1, 2, 1, 2],
                // Math solver definitions
                calcBalance: (coeffs) => {
                    const [A, B, C, D] = coeffs;
                    return {
                        reactants: {
                            charge: B,
                            atoms: { 'Cu': A, 'Ag': B }
                        },
                        products: {
                            charge: C * 2,
                            atoms: { 'Cu': C, 'Ag': D }
                        }
                    };
                }
            },
            {
                id: 2,
                name: 'Level 2: Iron & Permanganate',
                media: 'Acidic Solution',
                points: 40,
                hintTitle: 'Balancing in Acidic Media',
                hintText: `
                    <h4>Acidic Redox Method:</h4>
                    <ol>
                        <li>Identify oxidation states: Fe²⁺ (+2) → Fe³⁺ (+3) and Mn (+7 in MnO₄⁻) → Mn²⁺ (+2).</li>
                        <li>Balance electrons: Fe loses 1e⁻, Mn gains 5e⁻. Multiply Iron terms by <strong>5</strong>.</li>
                        <li>Balance Oxygen: Add <strong>4 H₂O</strong> to products.</li>
                        <li>Balance Hydrogen: Add <strong>8 H⁺</strong> to reactants.</li>
                        <li>Final balanced equation: <strong>5 Fe²⁺ + 1 MnO₄⁻ + 8 H⁺ → 5 Fe³⁺ + 1 Mn²⁺ + 4 H₂O</strong>.</li>
                    </ol>
                `,
                terms: [
                    { type: 'coeff', value: 1, index: 0 },
                    { type: 'chem', text: 'Fe²⁺(aq)' },
                    { type: 'plus', text: '+' },
                    { type: 'coeff', value: 1, index: 1 },
                    { type: 'chem', text: 'MnO₄⁻(aq)' },
                    { type: 'plus', text: '+' },
                    { type: 'coeff', value: 1, index: 2 },
                    { type: 'chem', text: 'H⁺(aq)' },
                    { type: 'arrow', text: '→' },
                    { type: 'coeff', value: 1, index: 3 },
                    { type: 'chem', text: 'Fe³⁺(aq)' },
                    { type: 'plus', text: '+' },
                    { type: 'coeff', value: 1, index: 4 },
                    { type: 'chem', text: 'Mn²⁺(aq)' },
                    { type: 'plus', text: '+' },
                    { type: 'coeff', value: 1, index: 5 },
                    { type: 'chem', text: 'H₂O(l)' }
                ],
                targetCoeffs: [5, 1, 8, 5, 1, 4],
                calcBalance: (coeffs) => {
                    const [A, B, C, D, E, F] = coeffs;
                    return {
                        reactants: {
                            charge: (A * 2) - B + C,
                            atoms: { 'Fe': A, 'Mn': B, 'O': B * 4, 'H': C }
                        },
                        products: {
                            charge: (D * 3) + (E * 2),
                            atoms: { 'Fe': D, 'Mn': E, 'O': D * 0 + E * 0 + F, 'H': F * 2 }
                        }
                    };
                }
            },
            {
                id: 3,
                name: 'Level 3: Chromium & Hypochlorite',
                media: 'Basic Solution',
                points: 50,
                hintTitle: 'Balancing in Basic Media',
                hintText: `
                    <h4>Basic Redox Method:</h4>
                    <ol>
                        <li>Determine oxidation states: Cr (+3 in Cr(OH)₃) → Cr (+6 in CrO₄²⁻), Cl (+1 in ClO⁻) → Cl (-1).</li>
                        <li>Write half-reactions (balanced for charge/atoms in base):
                            <ul>
                                <li>Oxidation: Cr(OH)₃ + 5 OH⁻ → CrO₄²⁻ + 4 H₂O + 3e⁻</li>
                                <li>Reduction: ClO⁻ + H₂O + 2e⁻ → Cl⁻ + 2 OH⁻</li>
                            </ul>
                        </li>
                        <li>Equalize electrons: LCM is 6. Multiply oxidation by <strong>2</strong>, reduction by <strong>3</strong>.</li>
                        <li>Combine and simplify OH⁻/H₂O terms: <strong>2 Cr(OH)₃ + 3 ClO⁻ + 4 OH⁻ → 2 CrO₄²⁻ + 3 Cl⁻ + 5 H₂O</strong>.</li>
                    </ol>
                `,
                terms: [
                    { type: 'coeff', value: 1, index: 0 },
                    { type: 'chem', text: 'Cr(OH)₃(s)' },
                    { type: 'plus', text: '+' },
                    { type: 'coeff', value: 1, index: 1 },
                    { type: 'chem', text: 'ClO⁻(aq)' },
                    { type: 'plus', text: '+' },
                    { type: 'coeff', value: 1, index: 2 },
                    { type: 'chem', text: 'OH⁻(aq)' },
                    { type: 'arrow', text: '→' },
                    { type: 'coeff', value: 1, index: 3 },
                    { type: 'chem', text: 'CrO₄²⁻(aq)' },
                    { type: 'plus', text: '+' },
                    { type: 'coeff', value: 1, index: 4 },
                    { type: 'chem', text: 'Cl⁻(aq)' },
                    { type: 'plus', text: '+' },
                    { type: 'coeff', value: 1, index: 5 },
                    { type: 'chem', text: 'H₂O(l)' }
                ],
                targetCoeffs: [2, 3, 4, 2, 3, 5],
                calcBalance: (coeffs) => {
                    const [A, B, C, D, E, F] = coeffs;
                    return {
                        reactants: {
                            charge: -B - C,
                            atoms: { 'Cr': A, 'Cl': B, 'O': (A * 3) + B + C, 'H': (A * 3) + C }
                        },
                        products: {
                            charge: (D * -2) - E,
                            atoms: { 'Cr': D, 'Cl': E, 'O': (D * 4) + F, 'H': F * 2 }
                        }
                    };
                }
            }
        ];

        this.currentLevelIdx = 0;
        this.userCoeffs = [];
        this.completedLevels = [];
        
        this.init();
    }

    init() {
        this.setupGeneralEvents();
    }

    setupGeneralEvents() {
        const btnHint = document.getElementById('btn-show-hint');
        const btnCheck = document.getElementById('btn-check-balance');
        const btnReset = document.getElementById('btn-reset-puzzle');

        if (btnHint) btnHint.addEventListener('click', () => this.showHintModal());
        if (btnCheck) btnCheck.addEventListener('click', () => this.checkSolution());
        if (btnReset) btnReset.addEventListener('click', () => this.resetPuzzle());
    }

    initLevelMenu() {
        const levelsContainer = document.getElementById('redox-levels-list');
        if (!levelsContainer) return;

        levelsContainer.innerHTML = '';
        this.levels.forEach((lvl, idx) => {
            const btn = document.createElement('button');
            const isCompleted = this.completedLevels.includes(lvl.id);
            btn.className = `level-btn ${idx === this.currentLevelIdx ? 'active' : ''} ${isCompleted ? 'completed' : ''}`;
            btn.innerHTML = `
                <span>${lvl.name}</span>
                <span>+${lvl.points} XP</span>
            `;
            btn.addEventListener('click', () => this.selectLevel(idx));
            levelsContainer.appendChild(btn);
        });

        this.loadLevel(this.currentLevelIdx);
    }

    selectLevel(index) {
        this.currentLevelIdx = index;
        this.initLevelMenu();
    }

    loadLevel(idx) {
        const lvl = this.levels[idx];
        if (!lvl) return;

        // Reset coefficients array
        const coeffCount = lvl.terms.filter(t => t.type === 'coeff').length;
        this.userCoeffs = Array(coeffCount).fill(1);

        // Update Level Labels
        const titleEl = document.getElementById('level-title');
        const hintEl = document.getElementById('level-hint');
        const condEl = document.getElementById('media-condition-badge');
        const pointsEl = document.getElementById('level-points-value');

        if (titleEl) titleEl.textContent = lvl.name;
        if (hintEl) hintEl.textContent = `Balance this chemical equation taking place in ${lvl.media.toLowerCase()}.`;
        if (condEl) {
            condEl.textContent = lvl.media;
            condEl.className = `badge ${lvl.media.includes('Acidic') ? 'badge-medium' : 'badge-success'}`;
        }
        if (pointsEl) pointsEl.textContent = `XP Reward: +${lvl.points} XP`;

        this.renderEquation();
        this.updateCounts();
    }

    renderEquation() {
        const container = document.getElementById('equation-interactive-container');
        if (!container) return;

        container.innerHTML = '';
        const lvl = this.levels[this.currentLevelIdx];
        
        lvl.terms.forEach(term => {
            if (term.type === 'coeff') {
                const selDiv = document.createElement('div');
                selDiv.className = 'coefficient-selector';
                
                const upBtn = document.createElement('button');
                upBtn.className = 'coeff-btn';
                upBtn.innerHTML = '▲';
                upBtn.onclick = () => this.incrementCoeff(term.index, 1);

                const valSpan = document.createElement('span');
                valSpan.className = 'coeff-value';
                valSpan.id = `coeff-${term.index}`;
                valSpan.textContent = this.userCoeffs[term.index];

                const dnBtn = document.createElement('button');
                dnBtn.className = 'coeff-btn';
                dnBtn.innerHTML = '▼';
                dnBtn.onclick = () => this.incrementCoeff(term.index, -1);

                selDiv.appendChild(upBtn);
                selDiv.appendChild(valSpan);
                selDiv.appendChild(dnBtn);
                container.appendChild(selDiv);
            } else if (term.type === 'chem') {
                const span = document.createElement('span');
                span.className = 'chemical-term';
                span.innerHTML = term.text;
                container.appendChild(span);
            } else if (term.type === 'arrow') {
                const span = document.createElement('span');
                span.className = 'arrow-term';
                span.textContent = term.text;
                container.appendChild(span);
            } else {
                const span = document.createElement('span');
                span.textContent = term.text;
                container.appendChild(span);
            }
        });
    }

    incrementCoeff(index, change) {
        const newVal = this.userCoeffs[index] + change;
        if (newVal >= 1 && newVal <= 30) {
            this.userCoeffs[index] = newVal;
            const el = document.getElementById(`coeff-${index}`);
            if (el) el.textContent = newVal;
            this.updateCounts();
        }
    }

    updateCounts() {
        const lvl = this.levels[this.currentLevelIdx];
        const state = lvl.calcBalance(this.userCoeffs);

        // Update charges
        const reactChgEl = document.getElementById('reactants-charge');
        const prodChgEl = document.getElementById('products-charge');

        if (reactChgEl) {
            const rxChg = state.reactants.charge;
            reactChgEl.textContent = rxChg > 0 ? `+${rxChg}` : rxChg;
            reactChgEl.className = `badge ${rxChg === state.products.charge ? 'badge-success' : 'badge-error'}`;
        }
        if (prodChgEl) {
            const prChg = state.products.charge;
            prodChgEl.textContent = prChg > 0 ? `+${prChg}` : prChg;
            prodChgEl.className = `badge ${prChg === state.reactants.charge ? 'badge-success' : 'badge-error'}`;
        }

        // Render atoms count lists
        const reactAtomsList = document.getElementById('reactants-atoms');
        const prodAtomsList = document.getElementById('products-atoms');

        if (reactAtomsList) reactAtomsList.innerHTML = '';
        if (prodAtomsList) prodAtomsList.innerHTML = '';

        const allElements = Object.keys({ ...state.reactants.atoms, ...state.products.atoms });
        let isBalanced = true;

        allElements.forEach(elName => {
            const rCount = state.reactants.atoms[elName] || 0;
            const pCount = state.products.atoms[elName] || 0;
            const match = rCount === pCount;
            if (!match) isBalanced = false;

            // Reactant item
            if (reactAtomsList) {
                const li = document.createElement('li');
                li.innerHTML = `
                    <span>Element ${elName}:</span>
                    <span class="atom-val ${match ? 'balanced' : 'unbalanced'}">${rCount}</span>
                `;
                reactAtomsList.appendChild(li);
            }

            // Product item
            if (prodAtomsList) {
                const li = document.createElement('li');
                li.innerHTML = `
                    <span>Element ${elName}:</span>
                    <span class="atom-val ${match ? 'balanced' : 'unbalanced'}">${pCount}</span>
                `;
                prodAtomsList.appendChild(li);
            }
        });

        // Balance check for charges
        if (state.reactants.charge !== state.products.charge) {
            isBalanced = false;
        }

        // Update Scale graphic and feedback
        const beam = document.getElementById('scale-beam-rot');
        const feedback = document.getElementById('balance-status-feedback');

        if (beam) {
            if (isBalanced) {
                beam.style.transform = 'rotate(0deg)';
            } else {
                // Tilted angle depending on charge difference
                const diff = state.reactants.charge - state.products.charge;
                const angle = Math.max(-25, Math.min(25, diff * 5));
                beam.style.transform = `rotate(${angle}deg)`;
            }
        }

        if (feedback) {
            if (isBalanced) {
                feedback.textContent = 'Balanced!';
                feedback.style.color = 'var(--accent-green)';
            } else {
                feedback.textContent = 'Unbalanced';
                feedback.style.color = 'var(--text-muted)';
            }
        }
    }

    checkSolution() {
        const lvl = this.levels[this.currentLevelIdx];
        const state = lvl.calcBalance(this.userCoeffs);
        
        // Solution is valid if all target matches target Coefficients OR balances mathematically
        const atomsBalanced = Object.keys({ ...state.reactants.atoms, ...state.products.atoms }).every(elName => {
            return (state.reactants.atoms[elName] || 0) === (state.products.atoms[elName] || 0);
        });
        const chargesBalanced = state.reactants.charge === state.products.charge;

        if (atomsBalanced && chargesBalanced) {
            // Success modal
            this.showSuccessModal(lvl);
        } else {
            // Failure notification alert
            alert("Equation is not fully balanced yet! Double-check the element counts and net charges on both sides.");
        }
    }

    showSuccessModal(lvl) {
        const wasCompleted = this.completedLevels.includes(lvl.id);
        
        if (!wasCompleted) {
            this.completedLevels.push(lvl.id);
            window.app.addXp(lvl.points);
            window.app.incrementActivityCount();
            
            // Check achievement unlocks
            window.app.unlockAchievement('redox_apprentice');
            if (lvl.id === 3) {
                window.app.unlockAchievement('redox_master');
            }
        }

        this.initLevelMenu();

        const modal = document.createElement('div');
        modal.className = 'modal active';
        modal.innerHTML = `
            <div class="modal-content text-center">
                <div class="modal-header justify-center">
                    <h3>🏆 LEVEL COMPLETED! 🏆</h3>
                </div>
                <div class="modal-body">
                    <div class="large-icon">🎉</div>
                    <p>Excellent balancing skill! You successfully balanced the equation:</p>
                    <p style="margin: 15px 0; font-family: var(--font-mono); font-size: 15px; color: var(--accent-purple);">
                        ${this.getFinalEquationString()}
                    </p>
                    <div class="xp-award-box">
                        <span class="xp-plus">+${wasCompleted ? 0 : lvl.points} XP</span>
                    </div>
                </div>
                <div class="modal-footer justify-center">
                    <button class="btn btn-primary" id="btn-close-success">Next Challenge</button>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
        document.getElementById('btn-close-success').addEventListener('click', () => {
            modal.classList.remove('active');
            setTimeout(() => {
                modal.remove();
                // Auto load next level if available
                if (this.currentLevelIdx < this.levels.length - 1) {
                    this.selectLevel(this.currentLevelIdx + 1);
                }
            }, 300);
        });
    }

    getFinalEquationString() {
        const lvl = this.levels[this.currentLevelIdx];
        let str = '';
        lvl.terms.forEach(t => {
            if (t.type === 'coeff') {
                const val = this.userCoeffs[t.index];
                str += val > 1 ? ` <strong>${val}</strong> ` : ' ';
            } else {
                str += t.text;
            }
        });
        return str;
    }

    resetPuzzle() {
        this.loadLevel(this.currentLevelIdx);
    }

    // Hint Modals
    showHintModal() {
        const modal = document.getElementById('hint-modal');
        const mTitle = document.getElementById('hint-modal-title');
        const mBody = document.getElementById('hint-modal-body');
        const lvl = this.levels[this.currentLevelIdx];

        if (modal && mTitle && mBody && lvl) {
            mTitle.textContent = `Guide: ${lvl.hintTitle}`;
            mBody.innerHTML = lvl.hintText;
            modal.classList.add('active');
        }
    }

    closeHintModal() {
        const modal = document.getElementById('hint-modal');
        if (modal) modal.classList.remove('active');
    }
}

// Bind
window.redox = new RedoxPuzzle();
