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

// Main Application Module

class ReinforcementApp {
    constructor() {
        this.scheduleManager = new ScheduleManager();
        this.uiManager = new UIManager();
        this.graph = new ResponseGraph('response-graph');
        this.updateInterval = null;

        this.initialize();
    }

    initialize() {
        // Set up event handlers
        this.uiManager.setOnScheduleChange((type) => this.handleScheduleChange(type));
        this.uiManager.setOnRateChange((rate) => this.handleRateChange(rate));
        this.uiManager.setOnResponse(() => this.handleResponse());
        this.uiManager.setOnReset(() => this.handleReset());

        // Initialize with default values
        const initialSchedule = this.uiManager.getSelectedSchedule();
        const initialRate = this.uiManager.getSelectedRate();
        this.scheduleManager.setSchedule(initialSchedule, initialRate);

        // Set initial units and graph color
        this.uiManager.updateRateUnits(initialSchedule);
        this.graph.setScheduleType(initialSchedule);

        // Start update loop
        this.startUpdateLoop();

        console.log('Reinforcement Schedules Simulator initialized');
    }

    handleScheduleChange(type) {
        const rate = this.uiManager.getSelectedRate();
        this.scheduleManager.setSchedule(type, rate);
        this.graph.setScheduleType(type);
        this.graph.reset();
        this.updateDisplay();
        console.log(`Schedule changed to: ${type}-${rate}`);
    }

    handleRateChange(rate) {
        const type = this.uiManager.getSelectedSchedule();
        this.scheduleManager.setSchedule(type, rate);
        this.graph.reset();
        this.updateDisplay();
        console.log(`Rate changed to: ${rate}`);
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
    }
}

// Initialize the application when the DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.reinforcementApp = new ReinforcementApp();
});