// Reinforcement Schedule Logic Module

class ScheduleManager {
    constructor() {
        this.currentSchedule = null;
        this.responseCount = 0;
        this.reinforcementCount = 0;
        this.startTime = null;
        this.isActive = false;
        this.nextReinforcementTarget = 0;
        this.intervalTimer = null;
        this.lastReinforcementTime = null;
    }

    setSchedule(type, rate) {
        this.currentSchedule = { type, rate };
        this.reset();
        this.calculateNextTarget();
    }

    reset() {
        this.responseCount = 0;
        this.reinforcementCount = 0;
        this.startTime = Date.now();
        this.isActive = true;
        this.lastReinforcementTime = Date.now();
        
        if (this.intervalTimer) {
            clearTimeout(this.intervalTimer);
            this.intervalTimer = null;
        }
        
        this.calculateNextTarget();
    }

    calculateNextTarget() {
        if (!this.currentSchedule) return;

        const { type, rate } = this.currentSchedule;

        switch (type) {
            case 'FR': // Fixed Ratio
                this.nextReinforcementTarget = this.responseCount + rate;
                break;
                
            case 'VR': // Variable Ratio
                // Random distribution around the target rate (±50%)
                const minResponses = Math.max(1, Math.floor(rate * 0.5));
                const maxResponses = Math.floor(rate * 1.5);
                const randomResponses = Math.floor(Math.random() * (maxResponses - minResponses + 1)) + minResponses;
                this.nextReinforcementTarget = this.responseCount + randomResponses;
                break;
                
            case 'FI': // Fixed Interval
                this.startIntervalTimer(rate * 1000); // Convert to milliseconds
                break;
                
            case 'VI': // Variable Interval
                // Random distribution around the target interval (±50%)
                const minInterval = Math.max(1, rate * 0.5);
                const maxInterval = rate * 1.5;
                const randomInterval = (Math.random() * (maxInterval - minInterval)) + minInterval;
                this.startIntervalTimer(randomInterval * 1000); // Convert to milliseconds
                break;
        }
    }

    startIntervalTimer(intervalMs) {
        if (this.intervalTimer) {
            clearTimeout(this.intervalTimer);
        }
        
        this.intervalTimer = setTimeout(() => {
            this.intervalTimer = null;
            // Interval has elapsed, next response will be reinforced
        }, intervalMs);
    }

    handleResponse() {
        if (!this.isActive || !this.currentSchedule) return false;

        this.responseCount++;
        const { type } = this.currentSchedule;

        let shouldReinforce = false;

        switch (type) {
            case 'FR':
            case 'VR':
                // Ratio schedules: check if we've reached the target response count
                if (this.responseCount >= this.nextReinforcementTarget) {
                    shouldReinforce = true;
                }
                break;
                
            case 'FI':
            case 'VI':
                // Interval schedules: reinforce if interval has elapsed
                if (this.intervalTimer === null) {
                    shouldReinforce = true;
                }
                break;
        }

        if (shouldReinforce) {
            this.deliverReinforcement();
        }

        return shouldReinforce;
    }

    deliverReinforcement() {
        this.reinforcementCount++;
        this.lastReinforcementTime = Date.now();
        this.calculateNextTarget();
    }

    getElapsedTime() {
        if (!this.startTime) return 0;
        return Math.floor((Date.now() - this.startTime) / 1000);
    }

    getCurrentStatus() {
        if (!this.isActive || !this.currentSchedule) return 'Inactive';
        
        const { type, rate } = this.currentSchedule;
        
        switch (type) {
            case 'FR':
                const responsesNeeded = this.nextReinforcementTarget - this.responseCount;
                return `FR-${rate}: ${responsesNeeded} responses needed`;
                
            case 'VR':
                return `VR-${rate}: Variable responses needed`;
                
            case 'FI':
                if (this.intervalTimer === null) {
                    return `FI-${rate}s: Ready for reinforcement`;
                } else {
                    return `FI-${rate}s: Interval in progress`;
                }
                
            case 'VI':
                if (this.intervalTimer === null) {
                    return `VI-${rate}s: Ready for reinforcement`;
                } else {
                    return `VI-${rate}s: Interval in progress`;
                }
                
            default:
                return 'Ready';
        }
    }

    getStats() {
        return {
            responses: this.responseCount,
            reinforcements: this.reinforcementCount,
            elapsedTime: this.getElapsedTime(),
            status: this.getCurrentStatus()
        };
    }
}