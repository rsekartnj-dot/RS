// galvanic.js - Galvanic Cell Simulation Controller

class GalvanicLab {
    constructor() {
        this.halfCells = {
            'Zn': { name: 'Zinc', symbol: 'Zn', e0: -0.763, charge: 2, color: '#A0AEC0', label: 'Zn(s) → Zn²⁺(aq) + 2e⁻', redLabel: 'Zn²⁺(aq) + 2e⁻ → Zn(s)', solName: 'ZnSO₄' },
            'Fe': { name: 'Iron', symbol: 'Fe', e0: -0.440, charge: 2, color: '#718096', label: 'Fe(s) → Fe²⁺(aq) + 2e⁻', redLabel: 'Fe²⁺(aq) + 2e⁻ → Fe(s)', solName: 'FeSO₄' },
            'Cu': { name: 'Copper', symbol: 'Cu', e0: 0.342, charge: 2, color: '#B87333', label: 'Cu(s) → Cu²⁺(aq) + 2e⁻', redLabel: 'Cu²⁺(aq) + 2e⁻ → Cu(s)', solName: 'CuSO₄' },
            'Ag': { name: 'Silver', symbol: 'Ag', e0: 0.799, charge: 1, color: '#E2E8F0', label: 'Ag(s) → Ag⁺(aq) + e⁻', redLabel: 'Ag⁺(aq) + e⁻ → Ag(s)', solName: 'AgNO₃' }
        };

        this.animationTimer = null;
        this.particleIntervals = [];
        this.isPlatingActive = false;
        
        this.init();
    }

    init() {
        this.setupEventHandlers();
        this.calculatePotential();
    }

    setupEventHandlers() {
        const anodeSel = document.getElementById('anode-select');
        const cathodeSel = document.getElementById('cathode-select');
        const saltToggle = document.getElementById('saltbridge-toggle');
        const wireToggle = document.getElementById('wire-toggle');

        if (anodeSel) anodeSel.addEventListener('change', () => this.calculatePotential());
        if (cathodeSel) cathodeSel.addEventListener('change', () => this.calculatePotential());
        if (saltToggle) saltToggle.addEventListener('change', () => this.calculatePotential());
        if (wireToggle) wireToggle.addEventListener('change', () => this.calculatePotential());
    }

    calculatePotential() {
        // Stop current animation loop
        this.resetAnimation();

        const anodeKey = document.getElementById('anode-select').value;
        const cathodeKey = document.getElementById('cathode-select').value;
        const saltChecked = document.getElementById('saltbridge-toggle').checked;
        const wireChecked = document.getElementById('wire-toggle').checked;

        const anode = this.halfCells[anodeKey];
        const cathode = this.halfCells[cathodeKey];

        // E_cell = E_cathode - E_anode
        const rawEcell = cathode.e0 - anode.e0;
        const isSpontaneous = rawEcell > 0;
        
        let displayVoltage = 0.00;
        let isCurrentFlowing = false;

        // Visual and state toggle values
        const saltBridgeEl = document.getElementById('salt-bridge-group');
        const circuitWireEl = document.getElementById('circuit-wire');
        
        if (saltBridgeEl) saltBridgeEl.style.opacity = saltChecked ? '1' : '0.1';
        if (circuitWireEl) circuitWireEl.style.opacity = wireChecked ? '1' : '0.1';

        // Check if circuit is complete
        if (saltChecked && wireChecked) {
            displayVoltage = rawEcell;
            if (isSpontaneous) {
                isCurrentFlowing = true;
            }
        }

        // Voltmeter readouts updates
        const voltText = document.getElementById('voltmeter-readout');
        const svgVolts = document.getElementById('svg-volts');
        const cellNotationText = document.getElementById('cell-notation');
        const spontaneousBadge = document.getElementById('spontaneous-badge');
        const flowStatus = document.getElementById('flow-status-text');

        // Formats cell potential
        const formattedV = displayVoltage.toFixed(2);
        if (voltText) voltText.textContent = `${formattedV} V`;
        if (svgVolts) svgVolts.textContent = `${formattedV}V`;

        // Update needle rotation angle
        const needle = document.getElementById('voltmeter-needle');
        if (needle) {
            // needle range: -45 deg to 45 deg, where 0 is 0V and +2.0V maps to 45 deg.
            const angle = Math.max(-50, Math.min(50, (displayVoltage / 2.0) * 45));
            needle.setAttribute('transform', `rotate(${angle})`);
        }

        // Cell Notation builder
        const notation = `${anode.symbol} | ${anode.symbol}<sup>${anode.charge > 1 ? anode.charge : ''}+</sup> || ${cathode.symbol}<sup>${cathode.charge > 1 ? cathode.charge : ''}+</sup> | ${cathode.symbol}`;
        if (cellNotationText) cellNotationText.innerHTML = notation;

        // Spontaneous indicator badge
        if (spontaneousBadge) {
            if (rawEcell > 0) {
                spontaneousBadge.textContent = 'Yes';
                spontaneousBadge.className = 'badge badge-success';
            } else if (rawEcell === 0) {
                spontaneousBadge.textContent = 'At Equilibrium';
                spontaneousBadge.className = 'badge badge-medium';
            } else {
                spontaneousBadge.textContent = 'No';
                spontaneousBadge.className = 'badge badge-error';
            }
        }

        // Half reactions text updates
        const oxEq = document.getElementById('oxidation-equation');
        const redEq = document.getElementById('reduction-equation');
        if (oxEq) oxEq.textContent = anode.label;
        if (redEq) redEq.textContent = cathode.redLabel;

        // Setup materials aesthetics (Colors / Plating overlays)
        this.updateElectrodeAesthetics(anode, cathode);

        // Manage flow status log text and animations
        if (!wireChecked && !saltChecked) {
            flowStatus.textContent = 'Circuit broken. Connect wires and insert salt bridge.';
            flowStatus.className = 'flow-status-text text-muted';
        } else if (!wireChecked) {
            flowStatus.textContent = 'Wires disconnected. Voltmeter reads 0.00V.';
            flowStatus.className = 'flow-status-text text-muted';
        } else if (!saltChecked) {
            flowStatus.textContent = 'Salt bridge missing. Circuit incomplete.';
            flowStatus.className = 'flow-status-text text-muted';
        } else if (!isSpontaneous) {
            flowStatus.textContent = 'Electrochemical mismatch: Non-spontaneous reaction.';
            flowStatus.className = 'flow-status-text badge-error';
        } else {
            flowStatus.textContent = `Current flowing! E°cell = ${formattedV}V`;
            flowStatus.className = 'flow-status-text badge-success';
            
            // Start animations!
            this.startSimulationAnimations(anode, cathode);
            
            // Check achievement unlocks
            window.app.unlockAchievement('first_circuit');
            window.app.unlockAchievement('salt_bridge');
            if (displayVoltage >= 1.10) {
                window.app.unlockAchievement('volt_virtuoso');
            }
        }
    }

    updateElectrodeAesthetics(anode, cathode) {
        const leftElectrode = document.getElementById('anode-electrode-svg');
        const rightElectrode = document.getElementById('cathode-electrode-svg');
        const anodeSolFluid = document.getElementById('anode-solution-fluid');
        const cathodeSolFluid = document.getElementById('cathode-solution-fluid');
        
        const leftNameLabel = document.getElementById('anode-label');
        const rightNameLabel = document.getElementById('cathode-label');
        const leftSolLabel = document.getElementById('anode-sol-label');
        const rightSolLabel = document.getElementById('cathode-sol-label');

        // Set electrode SVG fill styles
        if (leftElectrode) leftElectrode.style.fill = anode.color;
        if (rightElectrode) rightElectrode.style.fill = cathode.color;

        // Set labels
        if (leftNameLabel) leftNameLabel.textContent = `ANODE (-): ${anode.symbol}`;
        if (rightNameLabel) rightNameLabel.textContent = `CATHODE (+): ${cathode.symbol}`;
        if (leftSolLabel) leftSolLabel.textContent = `${anode.solName} Electrolyte`;
        if (rightSolLabel) rightSolLabel.textContent = `${cathode.solName} Electrolyte`;

        // Set electrolytes solutions gradients
        const grads = {
            'Zn': 'url(#znSolGrad)',
            'Fe': 'url(#feSolGrad)',
            'Cu': 'url(#cuSolGrad)',
            'Ag': 'url(#agSolGrad)'
        };
        if (anodeSolFluid) anodeSolFluid.setAttribute('fill', grads[anode.symbol]);
        if (cathodeSolFluid) cathodeSolFluid.setAttribute('fill', grads[cathode.symbol]);

        // Clear plating overlay
        const plating = document.getElementById('cathode-plating-svg');
        if (plating) {
            plating.setAttribute('fill', 'none');
            plating.style.opacity = '0';
        }
    }

    startSimulationAnimations(anode, cathode) {
        const electronsGroup = document.getElementById('electrons-container');
        const anodeIonsGroup = document.getElementById('anode-ions-group');
        const cathodeIonsGroup = document.getElementById('cathode-ions-group');
        const saltBridgeIonsGroup = document.getElementById('saltbridge-ions-group');

        // Reset overlays
        electronsGroup.innerHTML = '';
        anodeIonsGroup.innerHTML = '';
        cathodeIonsGroup.innerHTML = '';
        saltBridgeIonsGroup.innerHTML = '';

        // Electrons flow from Anode (left beaker, 230,150) along wire (230->60->570->150) to Cathode (right beaker)
        // Let's spawn electrons periodically
        const electronInterval = setInterval(() => {
            this.spawnElectron(electronsGroup);
        }, 600);
        this.particleIntervals.push(electronInterval);

        // Anode ions (Metal atoms dissolve into solution)
        const anodeIonInterval = setInterval(() => {
            this.spawnAnodeIon(anodeIonsGroup, anode.symbol);
        }, 1200);
        this.particleIntervals.push(anodeIonInterval);

        // Cathode ions (Solution ions deposit onto Cathode)
        const cathodeIonInterval = setInterval(() => {
            this.spawnCathodeIon(cathodeIonsGroup, cathode.symbol);
        }, 1000);
        this.particleIntervals.push(cathodeIonInterval);

        // Salt Bridge ions migration
        // Anions (NO3-) migrate to Anode (Left) beaker
        // Cations (K+) migrate to Cathode (Right) beaker
        const saltBridgeInterval = setInterval(() => {
            this.spawnSaltBridgeIons(saltBridgeIonsGroup);
        }, 1500);
        this.particleIntervals.push(saltBridgeInterval);

        // Cathode plating overlay growth
        const plating = document.getElementById('cathode-plating-svg');
        if (plating) {
            plating.setAttribute('fill', cathode.color);
            plating.style.opacity = '0.3';
            // Trigger slow pulse thickening animation
            plating.animate([
                { width: '30px', x: '85px' },
                { width: '38px', x: '81px' }
            ], {
                duration: 8000,
                fill: 'forwards'
            });
        }

        // Anode electrode dissolution (shrinking width)
        const anodeElectrode = document.getElementById('anode-electrode-svg');
        if (anodeElectrode) {
            anodeElectrode.animate([
                { width: '30px', x: '85px' },
                { width: '22px', x: '89px' }
            ], {
                duration: 8000,
                fill: 'forwards'
            });
        }
    }

    spawnElectron(container) {
        const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        circle.setAttribute('r', '4');
        circle.setAttribute('class', 'electron-dot');
        container.appendChild(circle);

        // Coordinate transitions along the path
        // Segment 1: Up from left electrode (230, 150) to (230, 60)
        // Segment 2: Left to right (230, 60) to (570, 60)
        // Segment 3: Down to right electrode (570, 60) to (570, 150)
        
        let startTime = null;
        const duration = 2500; // ms

        const animate = (timestamp) => {
            if (!startTime) startTime = timestamp;
            const elapsed = timestamp - startTime;
            const progress = elapsed / duration;

            if (progress < 1.0) {
                let x = 230;
                let y = 150;

                if (progress < 0.25) {
                    // Segment 1: up
                    const p = progress / 0.25;
                    y = 150 - (150 - 60) * p;
                } else if (progress < 0.75) {
                    // Segment 2: horizontal
                    const p = (progress - 0.25) / 0.50;
                    y = 60;
                    x = 230 + (570 - 230) * p;
                } else {
                    // Segment 3: down
                    const p = (progress - 0.75) / 0.25;
                    x = 570;
                    y = 60 + (150 - 60) * p;
                }

                circle.setAttribute('cx', x);
                circle.setAttribute('cy', y);
                requestAnimationFrame(animate);
            } else {
                circle.remove();
            }
        };

        requestAnimationFrame(animate);
    }

    spawnAnodeIon(container, symbol) {
        // Anode ions exit electrode (x = 85 to 115, y = 50 to 130) and move into solution
        const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
        text.textContent = `${symbol}²⁺`;
        text.setAttribute('font-size', '10');
        text.setAttribute('font-weight', 'bold');
        text.setAttribute('fill', '#FF8E53');
        text.setAttribute('x', '100');
        text.setAttribute('y', '80');
        text.style.transition = 'all 2s ease-out';
        text.style.opacity = '1';
        container.appendChild(text);

        // Random dispersion target coordinates
        const targetX = 30 + Math.random() * 140;
        const targetY = 120 + Math.random() * 70;

        setTimeout(() => {
            text.setAttribute('x', targetX.toString());
            text.setAttribute('y', targetY.toString());
            text.style.opacity = '0.2';
        }, 50);

        setTimeout(() => text.remove(), 2100);
    }

    spawnCathodeIon(container, symbol) {
        // Cathode ions float in solution (x = 20 to 180, y = 100 to 200) and move towards electrode (x=100)
        const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
        const ionCharge = symbol === 'Ag' ? '+' : '²⁺';
        text.textContent = `${symbol}${ionCharge}`;
        text.setAttribute('font-size', '10');
        text.setAttribute('font-weight', 'bold');
        text.setAttribute('fill', '#00F2FE');
        
        const startX = 20 + Math.random() * 160;
        const startY = 100 + Math.random() * 80;
        text.setAttribute('x', startX.toString());
        text.setAttribute('y', startY.toString());
        text.style.transition = 'all 2s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
        text.style.opacity = '0.8';
        container.appendChild(text);

        // Move to cathode surface (around x=100, y=50 to 130)
        const targetX = startX < 100 ? 82 : 118;
        const targetY = 60 + Math.random() * 80;

        setTimeout(() => {
            text.setAttribute('x', targetX.toString());
            text.setAttribute('y', targetY.toString());
        }, 50);

        setTimeout(() => {
            text.style.opacity = '0';
        }, 1700);

        setTimeout(() => text.remove(), 2100);
    }

    spawnSaltBridgeIons(container) {
        // Path details: Tube arches from Anode Beaker (x=270, y=240) to Cathode Beaker (x=530, y=240)
        // Midpoint coordinates: (270, 140) -> arch (400, 120) -> (530, 140)
        
        // Spawn K+ going to Cathode (Right)
        const kIon = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        kIon.setAttribute('r', '3');
        kIon.setAttribute('fill', '#00f2fe'); // Cation
        container.appendChild(kIon);

        // Spawn NO3- going to Anode (Left)
        const no3Ion = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        no3Ion.setAttribute('r', '3');
        no3Ion.setAttribute('fill', '#ff8e53'); // Anion
        container.appendChild(no3Ion);

        const duration = 3000;
        let start = null;

        const animate = (timestamp) => {
            if (!start) start = timestamp;
            const elapsed = timestamp - start;
            const progress = elapsed / duration;

            if (progress < 1) {
                // Potassium (K+) starts at middle (400) and goes right to (530)
                const kp = progress; // 0 to 1
                const kx = 400 + (530 - 400) * kp;
                const ky = 120 + 120 * (kp * kp); // Arc drop
                kIon.setAttribute('cx', kx);
                kIon.setAttribute('cy', Math.min(240, ky));

                // Nitrate (NO3-) starts at middle (400) and goes left to (270)
                const nx = 400 - (400 - 270) * kp;
                const ny = 120 + 120 * (kp * kp);
                no3Ion.setAttribute('cx', nx);
                no3Ion.setAttribute('cy', Math.min(240, ny));

                requestAnimationFrame(animate);
            } else {
                kIon.remove();
                no3Ion.remove();
            }
        };

        requestAnimationFrame(animate);
    }

    resetAnimation() {
        this.particleIntervals.forEach(interval => clearInterval(interval));
        this.particleIntervals = [];

        // Clear custom running animations on elements
        const leftElectrode = document.getElementById('anode-electrode-svg');
        const rightElectrode = document.getElementById('cathode-electrode-svg');
        const plating = document.getElementById('cathode-plating-svg');
        
        if (leftElectrode) {
            leftElectrode.getAnimations().forEach(a => a.cancel());
            leftElectrode.setAttribute('width', '30');
            leftElectrode.setAttribute('x', '85');
        }
        if (rightElectrode) {
            rightElectrode.getAnimations().forEach(a => a.cancel());
        }
        if (plating) {
            plating.getAnimations().forEach(a => a.cancel());
            plating.setAttribute('width', '34');
            plating.setAttribute('x', '83');
        }
    }
}

// Instantiate and bind
window.galvanic = new GalvanicLab();
