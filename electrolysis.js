// electrolysis.js - Faraday's law electrolyzer simulator

class ElectrolysisSim {
    constructor() {
        this.metals = {
            'Ag': { symbol: 'Ag', name: 'Silver', mass: 107.87, z: 1, coat: 'url(#coatAg)' },
            'Cu': { symbol: 'Cu', name: 'Copper', mass: 63.55, z: 2, coat: 'url(#coatCu)' },
            'Au': { symbol: 'Au', name: 'Gold', mass: 196.97, z: 3, coat: 'url(#coatAu)' },
            'Ni': { symbol: 'Ni', name: 'Nickel', mass: 58.69, z: 2, coat: 'url(#coatNi)' }
        };

        this.F = 96485; // Faraday's constant C/mol
        this.simInterval = null;
        this.particleSpawnInterval = null;
        this.isPlating = false;
        
        this.init();
    }

    init() {
        this.setupEventHandlers();
        this.updateMathReadouts();
    }

    setupEventHandlers() {
        const metalSel = document.getElementById('electrolyte-select');
        const iSlider = document.getElementById('current-slider');
        const tSlider = document.getElementById('time-slider');
        const btnRun = document.getElementById('btn-run-plating');
        const btnReset = document.getElementById('btn-reset-plating');

        if (metalSel) metalSel.addEventListener('change', () => this.updateMathReadouts());
        
        if (iSlider) {
            iSlider.addEventListener('input', (e) => {
                document.getElementById('current-slider-val').textContent = `${e.target.value} A`;
                this.updateMathReadouts();
            });
        }

        if (tSlider) {
            tSlider.addEventListener('input', (e) => {
                document.getElementById('time-slider-val').textContent = `${e.target.value} min`;
                this.updateMathReadouts();
            });
        }

        if (btnRun) btnRun.addEventListener('click', () => this.togglePlating());
        if (btnReset) btnReset.addEventListener('click', () => this.resetSimulation());
    }

    initSliders() {
        this.resetSimulation();
        this.updateMathReadouts();
    }

    updateMathReadouts() {
        if (this.isPlating) return; // Lock changes during simulation

        const metalKey = document.getElementById('electrolyte-select').value;
        const current = parseFloat(document.getElementById('current-slider').value);
        const timeMin = parseInt(document.getElementById('time-slider').value);

        const metal = this.metals[metalKey];
        const timeSecs = timeMin * 60;

        // Q = I * t
        const Q = current * timeSecs;
        
        // Moles of e- = Q / F
        const molesE = Q / this.F;

        // Mass = (Q * M) / (z * F)
        const mass = (Q * metal.mass) / (metal.z * this.F);

        // Update readouts
        const zEl = document.getElementById('faraday-electrons-z');
        const qEl = document.getElementById('faraday-charge-q');
        const molEl = document.getElementById('faraday-moles-e');
        const massEl = document.getElementById('faraday-mass');

        if (zEl) zEl.innerHTML = `${metal.z} e⁻ per metal atom`;
        if (qEl) qEl.textContent = `${Q.toFixed(0)} C`;
        if (molEl) molEl.textContent = `${molesE.toFixed(4)} mol`;
        if (massEl) massEl.textContent = `${mass.toFixed(3)} g`;

        // Update inert voltage reading
        const vDisplay = document.getElementById('electrolysis-voltage-display');
        if (vDisplay) {
            // High current = higher driving voltage (Ohmic drop simulation)
            const voltVal = 1.2 + (current * 0.45);
            vDisplay.textContent = `${voltVal.toFixed(2)} V`;
        }
    }

    togglePlating() {
        if (this.isPlating) {
            this.stopPlating(false);
            return;
        }

        this.startPlating();
    }

    startPlating() {
        const btnRun = document.getElementById('btn-run-plating');
        const metalSel = document.getElementById('electrolyte-select');
        const iSlider = document.getElementById('current-slider');
        const tSlider = document.getElementById('time-slider');

        if (btnRun) btnRun.textContent = 'Pause Sim ⏸';
        
        // Disable slider adjustments
        if (metalSel) metalSel.disabled = true;
        if (iSlider) iSlider.disabled = true;
        if (tSlider) tSlider.disabled = true;

        this.isPlating = true;
        document.getElementById('plating-status').textContent = 'Plating...';
        document.getElementById('pulse-indicator').classList.add('active');

        const metalKey = metalSel.value;
        const metal = this.metals[metalKey];
        const current = parseFloat(iSlider.value);
        const totalTimeMin = parseInt(tSlider.value);

        // Accelerated sim speeds: 1 minute = 100 milliseconds real time
        let elapsedMin = 0;
        const speedFactor = 100; // ms per min
        const massReadout = document.getElementById('faraday-mass');

        // Apply metal styling to overlays
        this.applyPlatingCoats(metal.coat);

        // Spawn bubbles from counter electrode (Anode)
        const particlesGroup = document.getElementById('electrolysis-particles-group');
        this.particleSpawnInterval = setInterval(() => {
            this.spawnAnodeGasBubbles(particlesGroup);
            this.spawnCathodeMetalIons(particlesGroup, metal);
        }, 120 / (current * 0.5)); // bubble rate driven by current

        this.simInterval = setInterval(() => {
            elapsedMin += 1;
            
            if (elapsedMin <= totalTimeMin) {
                // Calculate current mass
                const timeSecs = elapsedMin * 60;
                const Q = current * timeSecs;
                const mass = (Q * metal.mass) / (metal.z * this.F);

                if (massReadout) massReadout.textContent = `${mass.toFixed(3)} g`;

                // Plating animation growth rate (opacity and stroke)
                const percent = elapsedMin / totalTimeMin;
                this.updatePlatingGrowth(percent, current);
                
                // Clock update log
                document.getElementById('plating-status').textContent = `Plating... (${elapsedMin}/${totalTimeMin}m)`;
            } else {
                this.stopPlating(true);
            }
        }, speedFactor);
    }

    applyPlatingCoats(coatGradient) {
        const handleCoat = document.getElementById('key-handle-coat');
        const shaftCoat = document.getElementById('key-shaft-coat');
        const teethCoat = document.getElementById('key-teeth-coat');

        if (handleCoat) {
            handleCoat.setAttribute('stroke', coatGradient);
            handleCoat.style.opacity = '0';
        }
        if (shaftCoat) {
            shaftCoat.setAttribute('fill', coatGradient);
            shaftCoat.style.opacity = '0';
        }
        if (teethCoat) {
            teethCoat.setAttribute('fill', coatGradient);
            teethCoat.style.opacity = '0';
        }
    }

    updatePlatingGrowth(percent, current) {
        const handleCoat = document.getElementById('key-handle-coat');
        const shaftCoat = document.getElementById('key-shaft-coat');
        const teethCoat = document.getElementById('key-teeth-coat');

        // Opacity ramps up to 0.95
        const op = percent * 0.95;
        // Stroke thickness increases from 3 to 3 + current/1.5
        const strokeW = 3 + (percent * (current / 1.2));

        if (handleCoat) {
            handleCoat.style.opacity = op;
            handleCoat.setAttribute('stroke-width', strokeW);
        }
        if (shaftCoat) {
            shaftCoat.style.opacity = op;
        }
        if (teethCoat) {
            teethCoat.style.opacity = op;
        }
    }

    spawnAnodeGasBubbles(container) {
        // Oxygen bubbles evolve on Anode plat (x = 80 to 120, y = 30 to 150)
        // Bubble moves up and drifts left
        const bubble = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        const radius = 1 + Math.random() * 4;
        bubble.setAttribute('r', radius.toString());
        bubble.setAttribute('class', 'gas-bubble');
        
        const startX = 210 + Math.random() * 40; // 130 beaker offset + 80 anode offset
        const startY = 170 + Math.random() * 140; // 160 offset + counter depth
        bubble.setAttribute('cx', startX.toString());
        bubble.setAttribute('cy', startY.toString());

        // Set drift variable
        const drift = -15 - Math.random() * 25;
        bubble.style.setProperty('--drift', `${drift}px`);

        container.appendChild(bubble);

        // Delete when animation finishes
        setTimeout(() => bubble.remove(), 2000);
    }

    spawnCathodeMetalIons(container, metal) {
        // Ions move from counter electrode (left) to plater key (right)
        // Key lies around x = 550, y = 200
        const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
        text.textContent = `${metal.symbol}${metal.z === 1 ? '+' : metal.z === 2 ? '²+' : '³+'}`;
        text.setAttribute('font-size', '8');
        text.setAttribute('font-weight', 'bold');
        text.setAttribute('fill', '#00f2fe');
        
        const startX = 250 + Math.random() * 100;
        const startY = 170 + Math.random() * 140;
        text.setAttribute('x', startX.toString());
        text.setAttribute('y', startY.toString());
        text.style.transition = 'all 1.6s ease-in-out';
        text.style.opacity = '0.9';
        container.appendChild(text);

        // Target key
        const targetX = 540 + Math.random() * 20;
        const targetY = 180 + Math.random() * 110;

        setTimeout(() => {
            text.setAttribute('x', targetX.toString());
            text.setAttribute('y', targetY.toString());
            text.style.opacity = '0.1';
        }, 50);

        setTimeout(() => text.remove(), 1700);
    }

    stopPlating(completed = false) {
        clearInterval(this.simInterval);
        clearInterval(this.particleSpawnInterval);
        this.isPlating = false;

        const btnRun = document.getElementById('btn-run-plating');
        const metalSel = document.getElementById('electrolyte-select');
        const iSlider = document.getElementById('current-slider');
        const tSlider = document.getElementById('time-slider');

        if (btnRun) btnRun.textContent = 'Start Electroplating ⚡';
        
        // Re-enable elements
        if (metalSel) metalSel.disabled = false;
        if (iSlider) iSlider.disabled = false;
        if (tSlider) tSlider.disabled = false;

        document.getElementById('pulse-indicator').classList.remove('active');

        if (completed) {
            document.getElementById('plating-status').textContent = 'Completed';
            
            // Calculate final mass yield
            const current = parseFloat(iSlider.value);
            const timeSecs = parseInt(tSlider.value) * 60;
            const metal = this.metals[metalSel.value];
            const finalMass = (current * timeSecs * metal.mass) / (metal.z * this.F);

            // Grant rewards
            window.app.addXp(35);
            window.app.incrementActivityCount();
            window.app.unlockAchievement('faraday_gold'); // checks specific rule

            // Custom checks for Gold medal
            if (metal.symbol === 'Au' && finalMass >= 0.50) {
                window.app.unlockAchievement('faraday_gold');
            }
            
            alert(`Simulation completed! Successfully electroplated the iron key with ${finalMass.toFixed(3)}g of ${metal.name}. You earned +35 XP!`);
        } else {
            document.getElementById('plating-status').textContent = 'Paused';
        }
    }

    resetSimulation() {
        this.stopPlating(false);
        
        // Reset readouts
        document.getElementById('plating-status').textContent = 'Idle';
        
        const handleCoat = document.getElementById('key-handle-coat');
        const shaftCoat = document.getElementById('key-shaft-coat');
        const teethCoat = document.getElementById('key-teeth-coat');

        if (handleCoat) {
            handleCoat.style.opacity = '0';
            handleCoat.setAttribute('stroke-width', '3');
        }
        if (shaftCoat) shaftCoat.style.opacity = '0';
        if (teethCoat) teethCoat.style.opacity = '0';

        const particlesGroup = document.getElementById('electrolysis-particles-group');
        if (particlesGroup) particlesGroup.innerHTML = '';

        this.updateMathReadouts();
    }
}

// Bind
window.electrolysis = new ElectrolysisSim();
