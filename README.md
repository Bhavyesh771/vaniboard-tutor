# VaniBoard — Voice-First Classroom Smart-Board Tutor

**Built for the Scaler × Wispr Flow Hackathon (Round 2)**

VaniBoard turns any classroom smart board or browser screen into a hands-free Math and Physics tutor. Designed for Indian school classrooms where students do not have personal phones or laptops at their desks and typing equations on a large touchscreen is slow, VaniBoard lets students speak problems naturally, verify what was heard before solving, and view large step-by-step solutions on a ruled digital notepad.

## Key Features
- **Zero Secret Keys / Zero Setup:** Runs 100% client-side using HTML, CSS, JavaScript, and the browser's built-in Web Speech API (`SpeechRecognition` + `speechSynthesis`).
- **Indian Accent & Noise Safeguard:** Displays a confirmation box (`Verify What VaniBoard Heard`) before solving so students or teachers can quickly fix misheard numbers in noisy classrooms.
- **Step-by-Step Ruled Smart-Board Output:** Solves quadratic equations, Newton's second law, kinetic energy, Ohm's law, and BODMAS arithmetic with clear intermediate steps and optional voice read-aloud.

## How to Run Locally
1. Clone or download this repository.
2. Open `index.html` directly in **Google Chrome** or **Microsoft Edge** (or run `npx serve .` in the project folder).
3. Allow microphone permission when prompted, tap **Tap to Speak**, verify the recognized text, and click **Confirm & Solve on Board**.