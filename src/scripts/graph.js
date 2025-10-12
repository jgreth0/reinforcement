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

// Graph Rendering Module

class ResponseGraph {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.responses = []; // Array of {time, count, reinforced}
        this.maxTime = 60; // Default 60 seconds view window
        this.maxResponses = 50; // Default max responses for scaling
        this.currentScheduleType = 'FR'; // Track current schedule for coloring
        this.padding = {
            top: 20,
            right: 20,
            bottom: 50,
            left: 60
        };

        this.scheduleColors = {
            'FR': '#e74c3c', // Red
            'VR': '#f39c12', // Orange
            'FI': '#27ae60', // Green
            'VI': '#9b59b6'  // Purple
        };

        this.setupCanvas();
        this.clear();
    }

    setupCanvas() {
        // Set up high DPI canvas
        const rect = this.canvas.getBoundingClientRect();
        const dpr = window.devicePixelRatio || 1;

        this.canvas.width = rect.width * dpr;
        this.canvas.height = rect.height * dpr;
        this.ctx.scale(dpr, dpr);

        // Set canvas display size
        this.canvas.style.width = rect.width + 'px';
        this.canvas.style.height = rect.height + 'px';
    }

    clear() {
        const width = this.canvas.width / (window.devicePixelRatio || 1);
        const height = this.canvas.height / (window.devicePixelRatio || 1);

        this.ctx.clearRect(0, 0, width, height);
        this.responses = [];
        this.drawAxes();
    }

    addResponse(time, cumulativeCount, isReinforced = false) {
        this.responses.push({
            time: time,
            count: cumulativeCount,
            reinforced: isReinforced
        });

        // Auto-scale the view if needed
        if (time > this.maxTime) {
            this.maxTime = Math.ceil(time / 10) * 10; // Round up to nearest 10
        }
        if (cumulativeCount > this.maxResponses) {
            this.maxResponses = Math.ceil(cumulativeCount / 10) * 10; // Round up to nearest 10
        }

        this.redraw();
    }

    redraw() {
        const width = this.canvas.width / (window.devicePixelRatio || 1);
        const height = this.canvas.height / (window.devicePixelRatio || 1);

        this.ctx.clearRect(0, 0, width, height);
        this.drawAxes();
        this.drawResponseLine();
        this.drawReinforcementMarkers();
    }

    drawAxes() {
        const width = this.canvas.width / (window.devicePixelRatio || 1);
        const height = this.canvas.height / (window.devicePixelRatio || 1);

        const graphWidth = width - this.padding.left - this.padding.right;
        const graphHeight = height - this.padding.top - this.padding.bottom;

        this.ctx.strokeStyle = '#dee2e6';
        this.ctx.lineWidth = 1;
        this.ctx.font = '12px Arial';
        this.ctx.fillStyle = '#7f8c8d';

        // Draw axes
        this.ctx.beginPath();
        // Y-axis
        this.ctx.moveTo(this.padding.left, this.padding.top);
        this.ctx.lineTo(this.padding.left, height - this.padding.bottom);
        // X-axis
        this.ctx.moveTo(this.padding.left, height - this.padding.bottom);
        this.ctx.lineTo(width - this.padding.right, height - this.padding.bottom);
        this.ctx.stroke();

        // Draw grid lines and labels
        this.drawGridAndLabels(graphWidth, graphHeight, width, height);
    }

    drawGridAndLabels(graphWidth, graphHeight, totalWidth, totalHeight) {
        const xAxisY = totalHeight - this.padding.bottom;
        const yAxisX = this.padding.left;

        // X-axis labels and grid (time)
        const timeSteps = Math.max(1, Math.floor(this.maxTime / 6)); // About 6 divisions
        for (let t = 0; t <= this.maxTime; t += timeSteps) {
            const x = yAxisX + (t / this.maxTime) * graphWidth;

            // Grid line
            if (t > 0) {
                this.ctx.strokeStyle = '#f1f3f4';
                this.ctx.lineWidth = 0.5;
                this.ctx.beginPath();
                this.ctx.moveTo(x, this.padding.top);
                this.ctx.lineTo(x, xAxisY);
                this.ctx.stroke();
            }

            // Label
            this.ctx.fillStyle = '#7f8c8d';
            this.ctx.textAlign = 'center';
            this.ctx.fillText(t.toString(), x, xAxisY + 15);
        }

        // Y-axis labels and grid (responses)
        const responseSteps = Math.max(1, Math.floor(this.maxResponses / 5)); // About 5 divisions
        for (let r = 0; r <= this.maxResponses; r += responseSteps) {
            const y = xAxisY - (r / this.maxResponses) * graphHeight;

            // Grid line
            if (r > 0) {
                this.ctx.strokeStyle = '#f1f3f4';
                this.ctx.lineWidth = 0.5;
                this.ctx.beginPath();
                this.ctx.moveTo(yAxisX, y);
                this.ctx.lineTo(totalWidth - this.padding.right, y);
                this.ctx.stroke();
            }

            // Label
            this.ctx.fillStyle = '#7f8c8d';
            this.ctx.textAlign = 'right';
            this.ctx.fillText(r.toString(), yAxisX - 10, y + 4);
        }
    }

    drawResponseLine() {
        if (this.responses.length < 2) return;

        const width = this.canvas.width / (window.devicePixelRatio || 1);
        const height = this.canvas.height / (window.devicePixelRatio || 1);
        const graphWidth = width - this.padding.left - this.padding.right;
        const graphHeight = height - this.padding.top - this.padding.bottom;

        // Use schedule-specific color
        this.ctx.strokeStyle = this.scheduleColors[this.currentScheduleType] || '#3498db';
        this.ctx.lineWidth = 3;
        this.ctx.beginPath();

        // Draw cumulative response line (step function)
        for (let i = 0; i < this.responses.length; i++) {
            const response = this.responses[i];
            const x = this.padding.left + (response.time / this.maxTime) * graphWidth;
            const y = (height - this.padding.bottom) - (response.count / this.maxResponses) * graphHeight;

            if (i === 0) {
                // Start from (0, 0)
                this.ctx.moveTo(this.padding.left, height - this.padding.bottom);
                this.ctx.lineTo(x, height - this.padding.bottom);
                this.ctx.lineTo(x, y);
            } else {
                // Step function - horizontal then vertical
                const prevResponse = this.responses[i - 1];
                const prevY = (height - this.padding.bottom) - (prevResponse.count / this.maxResponses) * graphHeight;
                this.ctx.lineTo(x, prevY); // Horizontal line
                this.ctx.lineTo(x, y);     // Vertical line
            }
        }

        this.ctx.stroke();
    }

    drawReinforcementMarkers() {
        const width = this.canvas.width / (window.devicePixelRatio || 1);
        const height = this.canvas.height / (window.devicePixelRatio || 1);
        const graphWidth = width - this.padding.left - this.padding.right;
        const graphHeight = height - this.padding.top - this.padding.bottom;

        // Draw markers for reinforced responses
        this.responses.forEach(response => {
            if (response.reinforced) {
                const x = this.padding.left + (response.time / this.maxTime) * graphWidth;
                const y = (height - this.padding.bottom) - (response.count / this.maxResponses) * graphHeight;

                // Draw reinforcement marker (red circle)
                this.ctx.fillStyle = '#e74c3c';
                this.ctx.beginPath();
                this.ctx.arc(x, y, 4, 0, 2 * Math.PI);
                this.ctx.fill();

                // Draw white border
                this.ctx.strokeStyle = 'white';
                this.ctx.lineWidth = 1;
                this.ctx.stroke();
            }
        });
    }

    setScheduleType(scheduleType) {
        this.currentScheduleType = scheduleType;
    }

    reset() {
        this.maxTime = 60;
        this.maxResponses = 50;
        this.clear();
    }

    // Handle window resize
    resize() {
        this.setupCanvas();
        this.redraw();
    }
}