# Reinforcement Schedules Teaching Website - Project Plan

## Overview
Create an interactive educational tool to be used as part of a lesson on the four types of reinforcement schedules in behavioral psychology: Fixed Ratio (FR), Variable Ratio (VR), Fixed Interval (FI), and Variable Interval (VI). This is a teaching aid for instructors, not a standalone course module.

## Tech Stack
- **HTML5** - Structure and content
- **CSS3** - Styling and responsive design
- **Vanilla JavaScript** - Interactive functionality and schedule simulations
- **Static Hosting** - No server required, all logic runs in browser

## File Structure
```
/
├── index.html
├── styles/
│   ├── main.css
│   └── responsive.css
├── scripts/
│   ├── app.js
│   ├── schedules.js
│   └── ui.js
└── assets/
    └── (any images/icons if needed)
```

## Core Features

### 1. Schedule Selection Interface
- Radio buttons to select schedule type:
  - Fixed Ratio (FR)
  - Variable Ratio (VR) 
  - Fixed Interval (FI)
  - Variable Interval (VI)
- Slider for frequency/rate adjustment with units that change based on schedule type:
  - Ratio schedules (FR/VR): "responses" 
  - Interval schedules (FI/VI): "seconds"
- Brief labels for each schedule type

### 2. Interactive Simulation
- 3-second fireworks animation for reinforcement delivery
- "Response" button for student to click (disabled during reinforcement animation)
- Real-time feedback showing when reinforcement occurs
- Counter displaying total responses and reinforcements
- Timer for interval-based schedules

### 3. Cumulative Response Graph
- Real-time graph showing cumulative responses over time
- X-axis: Time elapsed (in seconds)
- Y-axis: Cumulative number of responses
- Visual markers highlighting when reinforcements occurred
- Graph updates dynamically as student responds
- Clear visual representation of response patterns for each schedule type

### 4. Educational Content
- Brief labels for each schedule type
- Visual indicators showing pattern differences
- Reset functionality to try different schedules

### 5. Visual Design
- Clean, educational interface
- Color-coded schedule types
- Responsive design for mobile/tablet use

## Implementation Plan

### Phase 1: Basic Structure
1. Create HTML layout with sections for:
   - Header with title and instructions
   - Schedule selection controls
   - Simulation area
   - Results/statistics display
2. Set up basic CSS styling
3. Create JavaScript module structure

### Phase 2: Schedule Logic
1. Implement reinforcement schedule algorithms:
   - **Fixed Ratio**: Reinforce after exactly N responses
   - **Variable Ratio**: Reinforce after average of N responses (random)
   - **Fixed Interval**: Reinforce first response after N seconds
   - **Variable Interval**: Reinforce first response after average N seconds
2. Add timing mechanisms for interval schedules
3. Implement response counting and tracking

### Phase 3: User Interface
1. Create interactive controls:
   - Radio buttons for schedule type selection
   - Slider for frequency adjustment (1-20 range suggested)
   - Response button (disabled during 3-second reinforcement animation)
   - Reset button
2. Add real-time display updates:
   - Response counter
   - Reinforcement counter
   - Current schedule status
   - Time elapsed (for interval schedules)

### Phase 4: Visual Feedback & Graph
1. Implement 3-second fireworks animation for reinforcement delivery
2. Create cumulative response graph with Canvas API
3. Add reinforcement markers to graph
4. Implement color coding for different schedule types
5. Add button state management (disable during reinforcement)
6. Update slider units based on schedule type

### Phase 5: Educational Enhancements
1. Add brief labels for each schedule type
2. Create visual pattern indicators
3. Optimize for classroom demonstration use

### Phase 6: Polish & Testing
1. Responsive design optimization
2. Cross-browser testing
3. Accessibility improvements
4. Performance optimization

## Schedule Implementation Details

### Fixed Ratio (FR-N)
- Deliver reinforcement after exactly N responses
- Reset counter after each reinforcement
- Predictable pattern

### Variable Ratio (VR-N)
- Deliver reinforcement after random number of responses
- Average of N responses over time
- Use random distribution around the target

### Fixed Interval (FI-N)
- Deliver reinforcement for first response after N seconds
- Timer resets after each reinforcement
- Responses during interval don't count

### Variable Interval (VI-N)
- Deliver reinforcement for first response after random time
- Average of N seconds over time
- Use random distribution around target interval

## Success Metrics
- Students can clearly distinguish between schedule types during lessons
- Interactive simulation demonstrates realistic patterns
- Website works across different devices and browsers
- Tool integrates seamlessly into classroom instruction

## Future Enhancements (Optional)
- Data export functionality
- Multiple concurrent schedule comparison
- Advanced statistics and analytics
- Customizable scenarios
- Progress tracking across sessions