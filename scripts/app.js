// Main Application Module

class ReinforcementApp {
    constructor() {
        this.scheduleManager = new ScheduleManager();
        this.uiManager = new UIManager();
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
        
        // Start update loop
        this.startUpdateLoop();
        
        console.log('Reinforcement Schedules Simulator initialized');
    }

    handleScheduleChange(type) {
        const rate = this.uiManager.getSelectedRate();
        this.scheduleManager.setSchedule(type, rate);
        this.updateDisplay();
        console.log(`Schedule changed to: ${type}-${rate}`);
    }

    handleRateChange(rate) {
        const type = this.uiManager.getSelectedSchedule();
        this.scheduleManager.setSchedule(type, rate);
        this.updateDisplay();
        console.log(`Rate changed to: ${rate}`);
    }

    async handleResponse() {
        const shouldReinforce = this.scheduleManager.handleResponse();
        
        if (shouldReinforce) {
            console.log('Reinforcement delivered!');
            await this.uiManager.playFireworksAnimation();
        }
        
        this.updateDisplay();
        console.log(`Response recorded. Total: ${this.scheduleManager.responseCount}`);
    }

    handleReset() {
        this.scheduleManager.reset();
        this.uiManager.resetDisplay();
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