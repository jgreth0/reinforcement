// UI Management Module

class UIManager {
    constructor() {
        this.elements = {};
        this.isReinforcementActive = false;
        this.initializeElements();
        this.bindEvents();
    }

    initializeElements() {
        // Control elements
        this.elements.scheduleRadios = document.querySelectorAll('input[name="schedule"]');
        this.elements.rateSlider = document.getElementById('rate-slider');
        this.elements.rateValue = document.getElementById('rate-value');
        this.elements.resetBtn = document.getElementById('reset-btn');
        this.elements.responseBtn = document.getElementById('response-btn');

        // Display elements
        this.elements.responseCount = document.getElementById('response-count');
        this.elements.reinforcementCount = document.getElementById('reinforcement-count');
        this.elements.currentStatus = document.getElementById('current-status');
        this.elements.timeElapsed = document.getElementById('time-elapsed');
        this.elements.fireworksArea = document.getElementById('fireworks-area');
    }

    bindEvents() {
        // Schedule selection
        this.elements.scheduleRadios.forEach(radio => {
            radio.addEventListener('change', () => {
                if (this.onScheduleChange) {
                    this.onScheduleChange(radio.value);
                }
            });
        });

        // Rate slider
        this.elements.rateSlider.addEventListener('input', () => {
            const value = this.elements.rateSlider.value;
            this.elements.rateValue.textContent = value;
            if (this.onRateChange) {
                this.onRateChange(parseInt(value));
            }
        });

        // Response button
        this.elements.responseBtn.addEventListener('click', () => {
            if (!this.isReinforcementActive && this.onResponse) {
                this.onResponse();
            }
        });

        // Reset button
        this.elements.resetBtn.addEventListener('click', () => {
            if (this.onReset) {
                this.onReset();
            }
        });
    }

    updateStats(stats) {
        this.elements.responseCount.textContent = stats.responses;
        this.elements.reinforcementCount.textContent = stats.reinforcements;
        this.elements.currentStatus.textContent = stats.status;
        this.elements.timeElapsed.textContent = `${stats.elapsedTime}s`;
    }

    async playFireworksAnimation() {
        if (this.isReinforcementActive) return;
        
        this.isReinforcementActive = true;
        this.elements.responseBtn.disabled = true;
        
        // Clear any existing fireworks
        this.elements.fireworksArea.innerHTML = '';
        
        // Create multiple fireworks
        const colors = ['#ff6b6b', '#4ecdc4', '#45b7d1', '#f9ca24', '#f0932b', '#eb4d4b', '#6c5ce7', '#a29bfe'];
        const numFireworks = 8;
        
        for (let i = 0; i < numFireworks; i++) {
            setTimeout(() => {
                this.createFirework(colors[i % colors.length]);
            }, i * 200);
        }
        
        // Re-enable button after 3 seconds
        setTimeout(() => {
            this.isReinforcementActive = false;
            this.elements.responseBtn.disabled = false;
            this.elements.fireworksArea.innerHTML = '';
        }, 3000);
    }

    createFirework(color) {
        const container = this.elements.fireworksArea;
        const rect = container.getBoundingClientRect();
        
        // Random position within the container
        const x = Math.random() * rect.width;
        const y = Math.random() * rect.height;
        
        // Create multiple particles for each firework
        const numParticles = 12;
        
        for (let i = 0; i < numParticles; i++) {
            const particle = document.createElement('div');
            particle.className = 'firework';
            particle.style.backgroundColor = color;
            particle.style.left = x + 'px';
            particle.style.top = y + 'px';
            
            // Random direction for particle spread
            const angle = (i / numParticles) * 2 * Math.PI;
            const distance = 30 + Math.random() * 40;
            const finalX = x + Math.cos(angle) * distance;
            const finalY = y + Math.sin(angle) * distance;
            
            // Set CSS custom properties for animation
            particle.style.setProperty('--final-x', finalX + 'px');
            particle.style.setProperty('--final-y', finalY + 'px');
            
            container.appendChild(particle);
            
            // Remove particle after animation
            setTimeout(() => {
                if (particle.parentNode) {
                    particle.parentNode.removeChild(particle);
                }
            }, 3000);
        }
    }

    getSelectedSchedule() {
        const selected = document.querySelector('input[name="schedule"]:checked');
        return selected ? selected.value : 'FR';
    }

    getSelectedRate() {
        return parseInt(this.elements.rateSlider.value);
    }

    resetDisplay() {
        this.elements.responseCount.textContent = '0';
        this.elements.reinforcementCount.textContent = '0';
        this.elements.currentStatus.textContent = 'Ready';
        this.elements.timeElapsed.textContent = '0s';
        this.elements.fireworksArea.innerHTML = '';
        this.isReinforcementActive = false;
        this.elements.responseBtn.disabled = false;
    }

    // Event handler setters
    setOnScheduleChange(callback) {
        this.onScheduleChange = callback;
    }

    setOnRateChange(callback) {
        this.onRateChange = callback;
    }

    setOnResponse(callback) {
        this.onResponse = callback;
    }

    setOnReset(callback) {
        this.onReset = callback;
    }
}