// app.js - Core Platform Controller and State Management

class PlatformManager {
    constructor() {
        this.state = {
            xp: 0,
            level: 1,
            completedActivities: 0,
            achievements: [],
            streak: 1,
            activeTab: 'dashboard'
        };

        this.achievementsDb = [
            { id: 'first_circuit', name: 'First Circuit', desc: 'Connected wires in the Galvanic Lab.', icon: '🔌', color: 'rgba(59, 130, 246, 0.15)', textCol: '#60a5fa' },
            { id: 'salt_bridge', name: 'Bridging the Gap', desc: 'Inserted a salt bridge into the Galvanic Cell.', icon: '🌉', color: 'rgba(16, 185, 129, 0.15)', textCol: '#34d399' },
            { id: 'volt_virtuoso', name: 'Volt Virtuoso', desc: 'Generated a cell potential of 1.10V or higher.', icon: '⚡', color: 'rgba(0, 242, 254, 0.15)', textCol: '#00f2fe' },
            { id: 'redox_master', name: 'Redox Champion', desc: 'Successfully balanced a level 3 redox equation.', icon: '🧩', color: 'rgba(168, 85, 247, 0.15)', textCol: '#c084fc' },
            { id: 'faraday_gold', name: 'Golden Alchemist', desc: 'Deposited more than 0.500g of pure Gold in the Plating Sim.', icon: '👑', color: 'rgba(234, 179, 8, 0.15)', textCol: '#f59e0b' },
            { id: 'boss_slayer', name: 'Ohmic Exorcist', desc: 'Defeated the Ohmic Overlord in the Boss Quiz.', icon: '💀', color: 'rgba(239, 68, 68, 0.15)', textCol: '#f87171' }
        ];

        this.init();
    }

    init() {
        this.loadProgress();
        this.setupNavigation();
        this.renderAchievements();
        this.updateUiWidgets();
        
        // Listen to custom events or window load triggers
        window.addEventListener('load', () => {
            this.switchTab(this.state.activeTab);
        });
    }

    // Load progress from localStorage
    loadProgress() {
        const saved = localStorage.getItem('voltlab_progress');
        if (saved) {
            try {
                const parsed = JSON.parse(saved);
                this.state = { ...this.state, ...parsed };
            } catch (e) {
                console.error("Failed to parse saved progress", e);
            }
        }
    }

    // Save progress to localStorage
    saveProgress() {
        localStorage.setItem('voltlab_progress', JSON.stringify(this.state));
    }

    // Navigation setup
    setupNavigation() {
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const targetTab = btn.getAttribute('data-tab');
                this.switchTab(targetTab);
            });
        });
    }

    switchTab(tabId) {
        this.state.activeTab = tabId;
        this.saveProgress();

        // Update Nav Menu UI
        document.querySelectorAll('.nav-btn').forEach(btn => {
            if (btn.getAttribute('data-tab') === tabId) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });

        // Update Contents Visibility
        document.querySelectorAll('.tab-content').forEach(section => {
            if (section.id === `tab-${tabId}`) {
                section.classList.add('active');
            } else {
                section.classList.remove('active');
            }
        });

        // Update Top Title Bar
        const titles = {
            'dashboard': 'Academy Dashboard',
            'galvanic': 'Galvanic Cell Builder Lab',
            'redox': 'Redox Balancing Puzzle Room',
            'electrolysis': 'Faraday\'s Plating Simulator',
            'quiz': 'Ohmic Overlord Boss Arena'
        };
        const titleEl = document.getElementById('screen-title');
        if (titleEl) {
            titleEl.textContent = titles[tabId] || 'Academy Module';
        }

        // Module-specific initializers when switching tabs
        if (tabId === 'galvanic' && window.galvanic) {
            window.galvanic.resetAnimation();
        } else if (tabId === 'redox' && window.redox) {
            window.redox.initLevelMenu();
        } else if (tabId === 'electrolysis' && window.electrolysis) {
            window.electrolysis.initSliders();
        } else if (tabId === 'quiz' && window.quiz) {
            window.quiz.initBattle();
        }
    }

    // XP and Levels System
    addXp(amount) {
        this.state.xp += amount;
        let xpNeeded = this.getXpNeededForLevel(this.state.level);
        
        let leveledUp = false;
        while (this.state.xp >= xpNeeded) {
            this.state.xp -= xpNeeded;
            this.state.level++;
            xpNeeded = this.getXpNeededForLevel(this.state.level);
            leveledUp = true;
        }

        if (leveledUp) {
            this.showLevelUpModal();
        }

        this.updateUiWidgets();
        this.saveProgress();
    }

    getXpNeededForLevel(lvl) {
        return lvl * 100;
    }

    incrementActivityCount() {
        this.state.completedActivities++;
        this.updateUiWidgets();
        this.saveProgress();
    }

    // Achievements unlocking
    unlockAchievement(id) {
        if (this.state.achievements.includes(id)) return;
        
        this.state.achievements.push(id);
        const ach = this.achievementsDb.find(a => a.id === id);
        if (ach) {
            this.showToast(ach);
            this.renderAchievements();
            this.updateUiWidgets();
            this.saveProgress();
        }
    }

    // Toast triggers
    showToast(ach) {
        const toast = document.getElementById('achievement-toast');
        const body = document.getElementById('achievement-toast-body');
        if (toast && body) {
            body.innerHTML = `<strong>${ach.name}</strong><br>${ach.desc}`;
            toast.classList.add('active');
            setTimeout(() => {
                toast.classList.remove('active');
            }, 4000);
        }
    }

    showLevelUpModal() {
        const modal = document.createElement('div');
        modal.className = 'modal active';
        modal.innerHTML = `
            <div class="modal-content text-center">
                <div class="modal-header justify-center">
                    <h3>⚡ LEVEL UP! ⚡</h3>
                </div>
                <div class="modal-body">
                    <div class="large-icon">🌟</div>
                    <p>Congratulations! You reached level <strong style="color: var(--accent-cyan)">${this.state.level}</strong>!</p>
                    <p style="margin-top: 10px; font-size: 13px; color: var(--text-secondary);">Your mastery over electrochemical potential is growing stronger.</p>
                </div>
                <div class="modal-footer justify-center">
                    <button class="btn btn-primary" id="btn-close-lvlup">Continue Explorer</button>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
        document.getElementById('btn-close-lvlup').addEventListener('click', () => {
            modal.classList.remove('active');
            setTimeout(() => modal.remove(), 300);
        });
    }

    // Render achievements to dashboard panel
    renderAchievements() {
        const container = document.getElementById('achievements-container');
        if (!container) return;

        container.innerHTML = '';
        this.achievementsDb.forEach(ach => {
            const isUnlocked = this.state.achievements.includes(ach.id);
            const item = document.createElement('div');
            item.className = `achievement-item ${isUnlocked ? 'unlocked' : 'locked'}`;
            
            item.innerHTML = `
                <div class="achievement-icon" style="background: ${isUnlocked ? ach.color : 'rgba(255,255,255,0.02)'}; color: ${isUnlocked ? ach.textCol : 'var(--text-muted)'}">
                    ${isUnlocked ? ach.icon : '🔒'}
                </div>
                <div class="achievement-details">
                    <h5 style="color: ${isUnlocked ? 'var(--text-primary)' : 'var(--text-muted)'}">${ach.name}</h5>
                    <p>${ach.desc}</p>
                </div>
            `;
            container.appendChild(item);
        });
    }

    // Global widget statistics updates
    updateUiWidgets() {
        // Levels and XP displays
        const lvlEl = document.getElementById('user-level');
        const xpEl = document.getElementById('user-xp');
        const maxEl = document.getElementById('level-max-xp');
        const xpFill = document.getElementById('xp-fill');

        if (lvlEl) lvlEl.textContent = this.state.level;
        if (xpEl) xpEl.textContent = this.state.xp;
        
        const xpNeeded = this.getXpNeededForLevel(this.state.level);
        if (maxEl) maxEl.textContent = xpNeeded;
        
        if (xpFill) {
            const percent = (this.state.xp / xpNeeded) * 100;
            xpFill.style.width = `${percent}%`;
        }

        // Stats dashboard screen readouts
        const statsXp = document.getElementById('stats-total-xp');
        const statsActivities = document.getElementById('stats-completed-activities');
        const statsAchievements = document.getElementById('stats-unlocked-achievements');
        const streakDays = document.getElementById('streak-days');

        // Total cumulative XP calculation
        let cumXp = 0;
        for (let i = 1; i < this.state.level; i++) {
            cumXp += this.getXpNeededForLevel(i);
        }
        cumXp += this.state.xp;

        if (statsXp) statsXp.textContent = cumXp;
        if (statsActivities) statsActivities.textContent = this.state.completedActivities;
        if (statsAchievements) statsAchievements.textContent = `${this.state.achievements.length} / ${this.achievementsDb.length}`;
        if (streakDays) streakDays.textContent = this.state.streak;

        // Sync avatar rank titles based on level
        const titleEl = document.querySelector('.user-title');
        if (titleEl) {
            if (this.state.level < 3) titleEl.textContent = 'Novice Ion';
            else if (this.state.level < 6) titleEl.textContent = 'Valence Apprentice';
            else if (this.state.level < 10) titleEl.textContent = 'Redox Conductor';
            else titleEl.textContent = 'Faraday Overlord';
        }
    }
}

// Global reference
window.app = new PlatformManager();
