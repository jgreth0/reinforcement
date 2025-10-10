// Copyright 2025 John Greth <https://github.com/jgreth0>
//
// Licensed under the Apache License, Version 2.0 (the "License");
// you may not use this file except in compliance with the License.
// You may obtain a copy of the License at
//
//     http://www.apache.org/licenses/LICENSE-2.0
//
// Unless required by applicable law or agreed to in writing, software
// distributed under the License is distributed on an "AS IS" BASIS,
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
// See the License for the specific language governing permissions and
// limitations under the License.

// UI Management Module

// Configuration Constants
const UI_CONSTANTS = {
    REINFORCEMENT_ANIMATION_DURATION: 500, // milliseconds (0.5 seconds)
    RESPONSE_PAUSE_DURATION: 1000 // milliseconds (2 seconds) - pause after every response
};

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
        this.elements.rateUnits = document.getElementById('rate-units');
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
                this.updateRateUnits(radio.value);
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
            if (!this.isReinforcementActive && !this.elements.responseBtn.disabled && this.onResponse) {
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
        const delayBetweenFireworks = 50; // milliseconds between each firework

        for (let i = 0; i < numFireworks; i++) {
            setTimeout(() => {
                this.createFirework(colors[i % colors.length]);
            }, i * delayBetweenFireworks);
        }

        // Calculate total duration: time for last firework to appear + animation duration
        const totalDuration = (numFireworks - 1) * delayBetweenFireworks + UI_CONSTANTS.REINFORCEMENT_ANIMATION_DURATION;

        // Re-enable button after animation duration
        setTimeout(() => {
            this.isReinforcementActive = false;
            this.elements.responseBtn.disabled = false;
            this.elements.fireworksArea.innerHTML = '';
        }, totalDuration);
    }

    createFirework(color) {
        const container = this.elements.fireworksArea;
        const containerRect = container.getBoundingClientRect();

        // Random position within the container (with some padding)
        const centerX = 50 + Math.random() * (containerRect.width - 100);
        const centerY = 50 + Math.random() * (containerRect.height - 100);

        // Create multiple particles for each firework
        const numParticles = 15;

        for (let i = 0; i < numParticles; i++) {
            const particle = document.createElement('div');
            particle.className = 'firework';
            particle.style.backgroundColor = color;
            particle.style.boxShadow = `0 0 6px ${color}`;

            // Random direction for particle spread
            const angle = (i / numParticles) * 2 * Math.PI + (Math.random() - 0.5) * 0.5;
            const distance = 25 + Math.random() * 35;
            const finalX = centerX + Math.cos(angle) * distance;
            const finalY = centerY + Math.sin(angle) * distance;

            // Position particles at center initially
            particle.style.left = centerX + 'px';
            particle.style.top = centerY + 'px';

            container.appendChild(particle);

            // Animate particle to final position
            setTimeout(() => {
                particle.style.transition = `all ${UI_CONSTANTS.REINFORCEMENT_ANIMATION_DURATION * 0.8}ms ease-out`;
                particle.style.left = finalX + 'px';
                particle.style.top = finalY + 'px';
            }, 10);

            // Remove particle after animation
            setTimeout(() => {
                if (particle.parentNode) {
                    particle.parentNode.removeChild(particle);
                }
            }, UI_CONSTANTS.REINFORCEMENT_ANIMATION_DURATION);
        }
    }

    getSelectedSchedule() {
        const selected = document.querySelector('input[name="schedule"]:checked');
        return selected ? selected.value : 'FR';
    }

    getSelectedRate() {
        return parseInt(this.elements.rateSlider.value);
    }

    updateRateUnits(scheduleType) {
        // Check if we're in mystery mode by looking for mystery-specific elements
        const isMysteryMode = document.querySelector('.timer-display') !== null;
        const isRevealed = document.querySelector('.mystery-revealed') !== null;

        if (!isMysteryMode || isRevealed) {
            // Normal mode or mystery mode after reveal
            if (scheduleType === 'FR' || scheduleType === 'VR') {
                this.elements.rateUnits.textContent = 'responses';
            } else if (scheduleType === 'FI' || scheduleType === 'VI') {
                this.elements.rateUnits.textContent = 'seconds';
            }
        } else {
            // Mystery mode before reveal - keep units hidden
            this.elements.rateUnits.textContent = '?'; // Default text that will be hidden
        }

        // Update body class for dynamic styling
        document.body.className = document.body.className.replace(/schedule-\w+/g, '');
        document.body.classList.add(`schedule-${scheduleType}`);
    }

    pauseAfterResponse() {
        this.elements.responseBtn.disabled = true;
        setTimeout(() => {
            if (!this.isReinforcementActive) {
                this.elements.responseBtn.disabled = false;
            }
        }, UI_CONSTANTS.RESPONSE_PAUSE_DURATION);
    }

    resetDisplay() {
        this.elements.responseCount.textContent = '0';
        this.elements.reinforcementCount.textContent = '0';
        this.elements.currentStatus.textContent = 'Ready';
        this.elements.timeElapsed.textContent = '0s';
        this.elements.fireworksArea.innerHTML = '';
        this.isReinforcementActive = false;
        this.elements.responseBtn.disabled = false;

        // Reset units to default
        const selectedSchedule = this.getSelectedSchedule();
        this.updateRateUnits(selectedSchedule);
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