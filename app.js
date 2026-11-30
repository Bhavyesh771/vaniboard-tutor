const micBtn = document.getElementById("micBtn");
const micBtnText = document.getElementById("micBtnText");
const statusText = document.getElementById("statusText");
const heardInput = document.getElementById("heardInput");
const confidenceBadge = document.getElementById("confidenceBadge");
const solveBtn = document.getElementById("solveBtn");
const solutionSheet = document.getElementById("solutionSheet");
const speakSolutionBtn = document.getElementById("speakSolutionBtn");
const clearBoardBtn = document.getElementById("clearBoardBtn");
const langSelect = document.getElementById("langSelect");
const sampleChips = document.querySelectorAll(".sample-chip");

let latestSpokenSummary = "";
let isListening = false;

// 1. Normalize spoken math words into symbols
function normalizeSpokenMath(rawText) {
  let text = rawText.trim();
  const replacements = [
    [/\bx\s*squared\b/gi, "x^2"],
    [/\bsquared\b/gi, "^2"],
    [/\bcubed\b/gi, "^3"],
    [/\bplus\b/gi, "+"],
    [/\bminus\b/gi, "-"],
    [/\binto\b|\bmultiplied by\b|\btimes\b/gi, "*"],
    [/\bdivided by\b|\bover\b/gi, "/"],
    [/\bequals to\b|\bequals\b|\bis equal to\b/gi, "="]
  ];
  for (const [pattern, symbol] of replacements) {
    text = text.replace(pattern, symbol);
  }
  return text.replace(/\s+/g, " ");
}

// 2. Setup Browser-Native Web Speech API (No API keys needed)
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
let recognition = null;

if (SpeechRecognition) {
  recognition = new SpeechRecognition();
  recognition.interimResults = true;
  recognition.maxAlternatives = 1;

  recognition.onstart = () => {
    isListening = true;
    micBtn.classList.add("listening");
    micBtnText.textContent = "Listening... Tap to Stop";
    statusText.textContent = "Speak clearly near the board mic...";
  };

  recognition.onresult = (event) => {
    let transcript = "";
    let confidence = 0;
    for (let i = event.resultIndex; i < event.results.length; i++) {
      transcript += event.results[i][0].transcript;
      if (event.results[i].confidence) {
        confidence = Math.round(event.results[i].confidence * 100);
      }
    }
    heardInput.value = normalizeSpokenMath(transcript);
    if (confidence > 0) {
      confidenceBadge.textContent = `Speech clarity: ${confidence}% — Edit if needed`;
    } else {
      confidenceBadge.textContent = "Review & confirm below";
    }
  };

  recognition.onerror = (event) => {
    statusText.textContent = `Mic notice (${event.error}) — You can type or edit directly below.`;
    stopListeningUI();
  };

  recognition.onend = () => {
    statusText.textContent = "Captured! Check the numbers below, then click Confirm & Solve.";
    stopListeningUI();
  };
} else {
  micBtn.disabled = true;
  micBtnText.textContent = "Voice Not Supported in This Browser";
  statusText.textContent = "Use Chrome or Edge for mic input, or type/use sample chips below.";
}

function stopListeningUI() {
  isListening = false;
  micBtn.classList.remove("listening");
  micBtnText.textContent = "Tap to Speak";
}

micBtn.addEventListener("click", () => {
  if (!recognition) return;
  if (isListening) {
    recognition.stop();
  } else {
    recognition.lang = langSelect.value;
    recognition.start();
  }
});

// Sample chips for quick demo or fallback
sampleChips.forEach((chip) => {
  chip.addEventListener("click", () => {
    heardInput.value = chip.dataset.query;
    confidenceBadge.textContent = "Sample loaded — Ready to solve";
    statusText.textContent = "Click 'Confirm & Solve on Board' to view steps.";
  });
});

// 3. Step-by-Step Math & Physics Engine
function solveProblem(query) {
  const clean = normalizeSpokenMath(query);
  const lower = clean.toLowerCase();

  // Case A: Quadratic Equation ax^2 + bx + c = 0
  const quadMatch = lower.replace(/\s+/g, "").match(/^([+-]?\d*)x\^2([+-]\d+)x([+-]\d+)=0$/);
  if (quadMatch) {
    const aStr = quadMatch[1];
    const a = aStr === "" || aStr === "+" ? 1 : aStr === "-" ? -1 : parseFloat(aStr);
    const b = parseFloat(quadMatch[2]);
    const c = parseFloat(quadMatch[3]);
    const D = b * b - 4 * a * c;

    const steps = [
      `Given Quadratic Equation: ${a}x² ${b >= 0 ? "+ " + b : "- " + Math.abs(b)}x ${c >= 0 ? "+ " + c : "- " + Math.abs(c)} = 0`,
      `Identify coefficients: a = ${a}, b = ${b}, c = ${c}`,
      `Step 1 — Calculate Discriminant (D): D = b² - 4ac = (${b})² - 4(${a})(${c}) = ${D}`
    ];

    if (D < 0) {
      steps.push("Step 2 — Since D < 0, the equation has no real roots (complex roots).");
      return {
        title: "Quadratic Equation Solution",
        steps,
        answer: `No Real Roots (D = ${D})`,
        speech: `For the quadratic equation, the discriminant is ${D}, which is less than zero, so there are no real roots.`
      };
    }

    const sqrtD = Math.sqrt(D);
    const x1 = ((-b + sqrtD) / (2 * a)).toFixed(2).replace(/\.00$/, "");
    const x2 = ((-b - sqrtD) / (2 * a)).toFixed(2).replace(/\.00$/, "");

    steps.push(`Step 2 — Apply Quadratic Formula: x = (-b ± √D) / 2a`);
    steps.push(`Step 3 — Substitute values: x = (${-b} ± √${D}) / ${2 * a}`);
    steps.push(`Step 4 — Split into two roots: x₁ = (${-b} + ${sqrtD.toFixed(2)}) / ${2 * a} = ${x1}, and x₂ = (${-b} - ${sqrtD.toFixed(2)}) / ${2 * a} = ${x2}`);

    return {
      title: "Quadratic Equation (Step-by-Step)",
      steps,
      answer: `x = ${x1}  or  x = ${x2}`,
      speech: `Using the quadratic formula, the discriminant is ${D}, giving the two roots x equals ${x1} and x equals ${x2}.`
    };
  }

  // Case B: Physics — Force (F = m * a)
  if (lower.includes("force") && lower.includes("mass") && lower.includes("acceleration")) {
    const nums = clean.match(/-?\d+(\.\d+)?/g);
    if (nums && nums.length >= 2) {
      const m = parseFloat(nums[0]);
      const a = parseFloat(nums[1]);
      const f = +(m * a).toFixed(3);
      return {
        title: "Physics: Newton's Second Law of Motion",
        steps: [
          `Given Data: Mass (m) = ${m} kg, Acceleration (a) = ${a} m/s²`,
          `Step 1 — Recall Formula: Force (F) = Mass (m) × Acceleration (a)`,
          `Step 2 — Substitute Given Values: F = ${m} × ${a}`,
          `Step 3 — Compute Result: F = ${f} Newtons (N)`
        ],
        answer: `Force (F) = ${f} N`,
        speech: `By Newton's second law, Force equals mass times acceleration. Multiplying ${m} kilograms by ${a} gives ${f} Newtons.`
      };
    }
  }

  // Case C: Physics — Kinetic Energy (KE = 0.5 * m * v^2)
  if (lower.includes("kinetic energy")) {
    const nums = clean.match(/-?\d+(\.\d+)?/g);
    if (nums && nums.length >= 2) {
      const m = parseFloat(nums[0]);
      const v = parseFloat(nums[1]);
      const ke = +(0.5 * m * v * v).toFixed(3);
      return {
        title: "Physics: Kinetic Energy Calculation",
        steps: [
          `Given Data: Mass (m) = ${m} kg, Velocity (v) = ${v} m/s`,
          `Step 1 — Recall Formula: KE = ½ × m × v²`,
          `Step 2 — Square the Velocity: v² = (${v})² = ${v * v}`,
          `Step 3 — Multiply: KE = 0.5 × ${m} × ${v * v} = ${ke} Joules (J)`
        ],
        answer: `Kinetic Energy (KE) = ${ke} J`,
        speech: `Kinetic energy equals half m v squared. With mass ${m} kilograms and velocity ${v} meters per second, the kinetic energy is ${ke} Joules.`
      };
    }
  }

  // Case D: Physics — Ohm's Law (V = I * R)
  if ((lower.includes("voltage") || lower.includes("ohm")) && lower.includes("current") && lower.includes("resistance")) {
    const nums = clean.match(/-?\d+(\.\d+)?/g);
    if (nums && nums.length >= 2) {
      const i = parseFloat(nums[0]);
      const r = parseFloat(nums[1]);
      const v = +(i * r).toFixed(3);
      return {
        title: "Physics: Ohm's Law",
        steps: [
          `Given Data: Current (I) = ${i} A, Resistance (R) = ${r} Ω`,
          `Step 1 — Recall Ohm's Law: V = I × R`,
          `Step 2 — Multiply Values: V = ${i} × ${r} = ${v} Volts (V)`
        ],
        answer: `Voltage (V) = ${v} V`,
        speech: `Using Ohm's law, Voltage equals current times resistance, which is ${i} times ${r}, equal to ${v} Volts.`
      };
    }
  }

  // Case E: Safe Arithmetic Expression Evaluator
  const exprCandidate = clean.replace(/^(calculate|solve|what is|find)\s+/i, "").replace(/=\s*\??$/, "").trim();
  if (/^[0-9+\-*/().\s]+$/.test(exprCandidate) && /[0-9]/.test(exprCandidate)) {
    try {
      const result = Function(`"use strict"; return (${exprCandidate})`)();
      if (typeof result === "number" && Number.isFinite(result)) {
        const rounded = +result.toFixed(4);
        return {
          title: "Arithmetic Step-by-Step Evaluation",
          steps: [
            `Expression: ${exprCandidate}`,
            `Step 1 — Apply BODMAS / Order of Operations (Brackets, Division/Multiplication, Addition/Subtraction)`,
            `Step 2 — Evaluate Expression = ${rounded}`
          ],
          answer: `Result = ${rounded}`,
          speech: `Evaluating ${exprCandidate} using order of operations gives ${rounded}.`
        };
      }
    } catch (err) {
      // Fall through to helpful prompt guide
    }
  }

  // Fallback for unsupported phrasing
  return {
    title: "Guided Classroom Prompt",
    steps: [
      `Heard Query: "${clean}"`,
      `Tip: Try phrasing your question using a supported pattern so VaniBoard can show every step:`,
      `• Quadratic Equation: "Solve 2x^2 - 7x + 3 = 0"`,
      `• Newton's Second Law: "Find force if mass is 12 kg and acceleration is 4"`,
      `• Kinetic Energy: "Find kinetic energy for mass 10 kg and velocity 5"`,
      `• Ohm's Law: "Find voltage if current is 3 and resistance is 8"`,
      `• Arithmetic: "Calculate (45 * 12) + 180 / 6"`
    ],
    answer: "Edit the text on the left and click Confirm & Solve again.",
    speech: "I heard your question, please check the supported math or physics format on the board and try again."
  };
}

// 4. Render Solution on Smart-Board Notepad
solveBtn.addEventListener("click", () => {
  const query = heardInput.value.trim();
  if (!query) {
    statusText.textContent = "Please speak a question or pick a sample first.";
    return;
  }

  const solved = solveProblem(query);
  latestSpokenSummary = solved.speech;

  solutionSheet.innerHTML = `
    <div class="step-title">${solved.title}</div>
    ${solved.steps.map((s) => `<div class="step-line">${s}</div>`).join("")}
    <div class="final-answer">${solved.answer}</div>
  `;

  speakSolutionBtn.disabled = false;
});

// 5. Read Aloud via Browser Speech Synthesis
speakSolutionBtn.addEventListener("click", () => {
  if (!latestSpokenSummary || !("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(latestSpokenSummary);
  utterance.lang = langSelect.value;
  utterance.rate = 0.96;
  window.speechSynthesis.speak(utterance);
});

// 6. Clear Board
clearBoardBtn.addEventListener("click", () => {
  window.speechSynthesis?.cancel();
  heardInput.value = "";
  confidenceBadge.textContent = "Waiting";
  statusText.textContent = "Board cleared. Ready for next student question.";
  speakSolutionBtn.disabled = true;
  latestSpokenSummary = "";
  solutionSheet.innerHTML = `
    <div class="empty-state">
      <p><strong>Board Cleared</strong></p>
      <p>Tap the mic on the left to ask your next Math or Physics question.</p>
    </div>
  `;
});