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

// Mystery Mode Application

class MysteryApp {
    constructor() {
        this.scheduleManager = new ScheduleManager();
        this.uiManager = new UIManager();
        this.graph = new ResponseGraph('response-graph');
        this.updateInterval = null;
        this.revealTimer = null;
        this.timeRemaining = 60;
        this.isRevealed = false;

        this.initialize();
    }

    initialize() {
        // Set up event handlers (but disable schedule/rate changes)
        this.uiManager.setOnResponse(() => this.handleResponse());
        this.uiManager.setOnReset(() => this.handleReset());

        // Disable schedule and rate change handlers in mystery mode
        this.disableControls();

        // Set a random schedule
        this.setRandomSchedule();

        // Start the reveal countdown
        this.startRevealTimer();

        // Start update loop
        this.startUpdateLoop();

        console.log('Mystery Reinforcement Schedules initialized');
    }

    disableControls() {
        // Disable radio buttons
        const radioButtons = document.querySelectorAll('input[name="schedule"]');
        radioButtons.forEach(radio => {
            radio.disabled = true;
        });

        // Slider is already disabled in HTML
    }

    enableControls() {
        // In mystery mode, controls remain disabled even after reveal
        // They only change on reset to new random values
        // This function is no longer called after reveal
    }

    setRandomSchedule() {
        const scheduleTypes = ['FR', 'VR', 'FI', 'VI'];
        const randomType = scheduleTypes[Math.floor(Math.random() * scheduleTypes.length)];

        // Set the radio button
        const radioButton = document.querySelector(`input[value="${randomType}"]`);
        if (radioButton) {
            radioButton.checked = true;
        }

        // Initialize schedule with rate 5
        this.scheduleManager.setSchedule(randomType, 5);
        this.graph.setScheduleType(randomType);
        this.uiManager.updateRateUnits(randomType);

        console.log(`Mystery schedule set to: ${randomType}-5`);
    }

    startRevealTimer() {
        const countdownElement = document.getElementById('countdown');
        const timerElement = document.getElementById('reveal-timer');

        this.revealTimer = setInterval(() => {
            this.timeRemaining--;
            countdownElement.textContent = this.timeRemaining;

            if (this.timeRemaining <= 0) {
                this.revealMystery();
                clearInterval(this.revealTimer);
            }
        }, 1000);
    }

    revealMystery() {
        this.isRevealed = true;

        // Update timer display
        const timerElement = document.getElementById('reveal-timer');
        timerElement.classList.add('timer-completed');
        timerElement.innerHTML = 'Schedule Revealed!';

        // Remove mystery overlays with animation - but NOT for status box
        const hiddenElements = document.querySelectorAll('.mystery-hidden:not(#status-section):not(#rate-units)');
        hiddenElements.forEach(element => {
            element.classList.add('mystery-revealed');
        });

        // Reveal rate units specifically
        const rateUnits = document.getElementById('rate-units');
        if (rateUnits) {
            rateUnits.classList.add('mystery-revealed');
        }

        // DO NOT enable controls - keep them locked in mystery mode
        // Status box remains hidden, controls remain disabled

        // Disable response button after reveal
        const responseBtn = document.getElementById('response-btn');
        if (responseBtn) {
            responseBtn.disabled = true;
        }

        // Stop the timer and schedule manager
        this.scheduleManager.isActive = false;

        // Stop the update loop to freeze time elapsed counter
        if (this.updateInterval) {
            clearInterval(this.updateInterval);
            this.updateInterval = null;
        }

        console.log('Mystery revealed! (Schedule type and rate only)');
    }

    handleScheduleChange(type) {
        // Never allow changes in mystery mode - only on reset
        return;
    }

    handleRateChange(rate) {
        // Never allow changes in mystery mode - only on reset
        return;
    }

    async handleResponse() {
        const shouldReinforce = this.scheduleManager.handleResponse();
        const elapsedTime = this.scheduleManager.getElapsedTime();

        // Add response to graph
        this.graph.addResponse(elapsedTime, this.scheduleManager.responseCount, shouldReinforce);

        if (shouldReinforce) {
            console.log('Reinforcement delivered!');
            await this.uiManager.playFireworksAnimation();
        } else {
            // Pause after every response, even non-reinforced ones
            this.uiManager.pauseAfterResponse();
        }

        this.updateDisplay();
        console.log(`Response recorded. Total: ${this.scheduleManager.responseCount}`);
    }

    handleReset() {
        this.scheduleManager.reset();
        this.uiManager.resetDisplay();
        this.graph.reset();
        this.updateDisplay();
        console.log('Simulation reset');

        // Re-enable response button and reset text
        const responseBtn = document.getElementById('response-btn');
        if (responseBtn) {
            responseBtn.disabled = false;
            responseBtn.textContent = 'Response';
        }

        // Always set a new random schedule in mystery mode
        this.setRandomSchedule();

        // Reactivate the schedule manager
        this.scheduleManager.isActive = true;

        // Restart the update loop
        this.startUpdateLoop();

        // Reset timer if revealed
        if (this.isRevealed) {
            this.isRevealed = false;
            this.timeRemaining = 60;

            // Hide everything again
            const scheduleSection = document.getElementById('schedule-section');
            const statusSection = document.getElementById('status-section');
            const rateUnits = document.getElementById('rate-units');

            [scheduleSection, statusSection, rateUnits].forEach(element => {
                if (element) {
                    element.classList.remove('mystery-revealed');
                }
            });

            // Restart timer
            const timerElement = document.getElementById('reveal-timer');
            timerElement.classList.remove('timer-completed');
            timerElement.innerHTML = 'Reveal in: <strong id="countdown">60</strong> seconds';

            this.startRevealTimer();
        }
    }

    updateDisplay() {
        const stats = this.scheduleManager.getStats();
        this.uiManager.updateStats(stats);
    }

    startUpdateLoop() {
        // Update display every second to show elapsed time
        this.updateInterval = setInterval(() => {
            this.updateDisplay();
        }, 1000);
    }

    destroy() {
        if (this.updateInterval) {
            clearInterval(this.updateInterval);
        }
        if (this.revealTimer) {
            clearInterval(this.revealTimer);
        }
    }
}

// Initialize the mystery application when the DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.mysteryApp = new MysteryApp();
});