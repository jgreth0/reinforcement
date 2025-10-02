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

        // Mean reversion tracking for variable schedules
        this.totalResponsesForVR = 0;
        this.totalIntervalsForVI = 0;
        this.responsesSinceLastVRReinforcement = 0;
        this.timeSinceLastVIReinforcement = 0;

        // Track interval timing for status display
        this.intervalStartTime = null;
        this.intervalDuration = 0;
    }

    setSchedule(type, rate) {
        this.currentSchedule = { type, rate };
        this.reset();
    }

    reset() {
        this.responseCount = 0;
        this.reinforcementCount = 0;
        this.startTime = Date.now();
        this.isActive = true;
        this.lastReinforcementTime = Date.now();

        // Reset mean reversion tracking
        this.totalResponsesForVR = 0;
        this.totalIntervalsForVI = 0;
        this.responsesSinceLastVRReinforcement = 0;
        this.timeSinceLastVIReinforcement = Date.now();

        // Reset interval timing
        this.intervalStartTime = null;
        this.intervalDuration = 0;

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

            case 'VR': // Variable Ratio with mean reversion
                let targetResponses;

                if (this.reinforcementCount === 0) {
                    // First reinforcement - use normal random distribution
                    const minResponses = Math.max(1, Math.floor(rate * 0.5));
                    const maxResponses = Math.floor(rate * 1.5);
                    targetResponses = Math.floor(Math.random() * (maxResponses - minResponses + 1)) + minResponses;
                } else {
                    // Mean reversion: adjust based on cumulative average
                    const currentAverage = this.totalResponsesForVR / this.reinforcementCount;
                    const deviation = currentAverage - rate;

                    // Base random range
                    const baseMin = Math.max(1, Math.floor(rate * 0.5));
                    const baseMax = Math.floor(rate * 1.5);

                    // Adjust range to counter deviation
                    let adjustedMin, adjustedMax;
                    if (deviation > 0) {
                        // Average is too high, bias toward lower values
                        adjustedMin = baseMin;
                        adjustedMax = Math.max(baseMin + 1, Math.floor(rate * 1.2));
                    } else {
                        // Average is too low, bias toward higher values
                        adjustedMin = Math.max(1, Math.floor(rate * 0.8));
                        adjustedMax = baseMax;
                    }

                    targetResponses = Math.floor(Math.random() * (adjustedMax - adjustedMin + 1)) + adjustedMin;
                }

                this.nextReinforcementTarget = this.responseCount + targetResponses;
                this.responsesSinceLastVRReinforcement = 0;
                break;

            case 'FI': // Fixed Interval
                this.intervalDuration = rate * 1000; // Store duration in milliseconds
                this.startIntervalTimer(this.intervalDuration);
                break;

            case 'VI': // Variable Interval with mean reversion
                let targetInterval;

                if (this.reinforcementCount === 0) {
                    // First reinforcement - use normal random distribution
                    const minInterval = Math.max(1, rate * 0.5);
                    const maxInterval = rate * 1.5;
                    targetInterval = (Math.random() * (maxInterval - minInterval)) + minInterval;
                } else {
                    // Mean reversion: adjust based on cumulative average
                    const currentAverage = this.totalIntervalsForVI / this.reinforcementCount;
                    const deviation = currentAverage - rate;

                    // Base random range
                    const baseMin = Math.max(1, rate * 0.5);
                    const baseMax = rate * 1.5;

                    // Adjust range to counter deviation
                    let adjustedMin, adjustedMax;
                    if (deviation > 0) {
                        // Average is too high, bias toward shorter intervals
                        adjustedMin = baseMin;
                        adjustedMax = Math.max(baseMin + 0.5, rate * 1.2);
                    } else {
                        // Average is too low, bias toward longer intervals
                        adjustedMin = Math.max(1, rate * 0.8);
                        adjustedMax = baseMax;
                    }

                    targetInterval = (Math.random() * (adjustedMax - adjustedMin)) + adjustedMin;
                }

                this.intervalDuration = targetInterval * 1000; // Store duration in milliseconds
                this.startIntervalTimer(this.intervalDuration);
                this.timeSinceLastVIReinforcement = Date.now();
                break;
        }
    }

    startIntervalTimer(intervalMs) {
        if (this.intervalTimer) {
            clearTimeout(this.intervalTimer);
        }

        this.intervalStartTime = Date.now();

        this.intervalTimer = setTimeout(() => {
            this.intervalTimer = null;
            // Interval has elapsed, next response will be reinforced
        }, intervalMs);
    }

    handleResponse() {
        if (!this.isActive || !this.currentSchedule) return false;

        this.responseCount++;
        const { type } = this.currentSchedule;

        // Update tracking for variable schedules
        if (type === 'VR') {
            this.responsesSinceLastVRReinforcement++;
        }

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
        const { type } = this.currentSchedule;

        // Update mean reversion tracking before calculating next target
        if (type === 'VR') {
            this.totalResponsesForVR += this.responsesSinceLastVRReinforcement;
        } else if (type === 'VI') {
            const intervalDuration = (Date.now() - this.timeSinceLastVIReinforcement) / 1000;
            this.totalIntervalsForVI += intervalDuration;
        }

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
                const vrResponsesNeeded = this.nextReinforcementTarget - this.responseCount;
                return `VR-${rate}: ${vrResponsesNeeded} responses needed`;

            case 'FI':
                if (this.intervalTimer === null) {
                    return `FI-${rate}s: Ready for reinforcement`;
                } else {
                    const elapsed = Date.now() - this.intervalStartTime;
                    const remaining = Math.max(0, Math.ceil((this.intervalDuration - elapsed) / 1000));
                    return `FI-${rate}s: ${remaining}s until ready`;
                }

            case 'VI':
                if (this.intervalTimer === null) {
                    return `VI-${rate}s: Ready for reinforcement`;
                } else {
                    const elapsed = Date.now() - this.intervalStartTime;
                    const remaining = Math.max(0, Math.ceil((this.intervalDuration - elapsed) / 1000));
                    return `VI-${rate}s: ${remaining}s until ready`;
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