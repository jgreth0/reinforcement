# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

An interactive educational tool for teaching the four types of reinforcement schedules in behavioral psychology:
- **FR (Fixed Ratio)**: Reinforcement after a fixed number of responses
- **VR (Variable Ratio)**: Reinforcement after a variable number of responses (with mean reversion)
- **FI (Fixed Interval)**: Reinforcement after a fixed time interval
- **VI (Variable Interval)**: Reinforcement after a variable time interval (with mean reversion)

The application is built with vanilla JavaScript, HTML5, and CSS3. No build process or package manager required.

## Running the Application

Since this is a static web application with no build process:

1. **Local Development**: Open the HTML files directly in a browser, or use a simple HTTP server:
   ```bash
   cd src
   python3 -m http.server 8000
   # Then visit http://localhost:8000
   ```

2. **Access Points**:
   - `src/index.html` - Full control mode (instructor can select schedule type and rate)
   - `src/mystery.html` - Mystery mode (random schedule revealed after 60 seconds, some information hidden)
   - `src/challenge.html` - Challenge mode (random schedule with maximum information hidden)

## Code Architecture

### Module Structure

The application uses a modular class-based architecture where each JavaScript file has a specific responsibility:

**Core Modules** (loaded in all three modes):
- `schedules.js` - **ScheduleManager**: Implements the reinforcement schedule logic (FR, VR, FI, VI), including mean reversion algorithms for variable schedules
- `graph.js` - **ResponseGraph**: Renders cumulative response records on HTML5 canvas with schedule-specific colors
- `ui.js` - **UIManager**: Manages DOM interactions, fireworks animations, and user input (note: contains `UI_CONSTANTS` for timing configuration)

**Application Entry Points**:
- `app.js` - **ReinforcementApp**: Main application for full control mode
- `mystery.js` - **MysteryApp**: Mystery mode with 60-second reveal timer and partial information hiding
- `challenge.js` - **ChallengeApp**: Challenge mode with maximum information hiding

### Key Design Patterns

1. **Dependency Injection via Callbacks**: UIManager uses callback setters (`setOnScheduleChange`, `setOnResponse`, etc.) rather than direct coupling to the app classes

2. **Schedule Polymorphism**: All four schedule types are handled within ScheduleManager using switch statements, but each has distinct state tracking:
   - Ratio schedules (FR/VR): Track response counts and targets
   - Interval schedules (FI/VI): Use `setTimeout` and track interval timers

3. **Mean Reversion for Variable Schedules**: VR and VI schedules use cumulative tracking (`totalResponsesForVR`, `totalIntervalsForVI`) to keep the average close to the target rate over time

4. **Mode-Specific Apps**: Mystery and Challenge modes extend the base functionality by:
   - Disabling controls (schedules locked, random on reset)
   - Adding reveal timers
   - Selectively hiding UI elements with `.mystery-hidden` class and mystery overlays

### Important Implementation Details

**Variable Schedule Algorithms** (src/scripts/schedules.js:79-156):
- First reinforcement uses simple random distribution (0.5x to 1.5x the rate)
- Subsequent reinforcements adjust range based on cumulative average deviation
- This ensures long-term average matches the configured rate

**Graph Rendering** (src/scripts/graph.js):
- Uses high-DPI canvas scaling for sharp rendering on retina displays
- Step function drawing for cumulative response records
- Auto-scaling axes when data exceeds current max values
- Schedule-specific colors: FR=red, VR=orange, FI=green, VI=purple

**Animation Timing** (src/scripts/ui.js:18-21):
- `REINFORCEMENT_ANIMATION_DURATION`: 500ms for fireworks
- `RESPONSE_PAUSE_DURATION`: 1000ms pause after every response to prevent rapid clicking
- These constants control the overall interaction feel

**Mystery Mode Behavior** (src/scripts/mystery.js):
- Schedule type and rate revealed after 60 seconds
- Status information remains hidden even after reveal
- Reset generates a new random schedule and restarts timer

**Challenge Mode Behavior** (src/scripts/challenge.js):
- Additional information hidden: response count, reinforcement count, and graph
- Everything revealed after 60 seconds
- Designed for maximum difficulty in identifying the schedule

## File Organization

```
src/
├── index.html          # Full control mode entry point
├── mystery.html        # Mystery mode entry point
├── challenge.html      # Challenge mode entry point
├── scripts/
│   ├── schedules.js    # Core schedule logic
│   ├── graph.js        # Canvas graphing
│   ├── ui.js           # UI management
│   ├── app.js          # Main app
│   ├── mystery.js      # Mystery mode app
│   └── challenge.js    # Challenge mode app
└── styles/
    ├── main.css        # Base styles
    ├── responsive.css  # Responsive design
    ├── mystery.css     # Mystery overlay styles
    └── challenge.css   # Challenge-specific styles
```

## Common Modifications

**Adding a new schedule type**: Modify `ScheduleManager.calculateNextTarget()` and `ScheduleManager.handleResponse()` in schedules.js

**Adjusting timing**: Change constants in ui.js:18-21

**Customizing graph appearance**: Modify `scheduleColors` in graph.js:32-37 or padding/scaling in graph rendering methods

**Changing mystery/challenge reveal time**: Modify `this.timeRemaining = 60` in mystery.js:24 or challenge.js:24

## Testing

No automated tests exist. Manual testing workflow:
1. Open the appropriate HTML file in browser
2. Test each schedule type (FR, VR, FI, VI)
3. Verify graph rendering and fireworks animations
4. Check responsive behavior at different screen sizes
