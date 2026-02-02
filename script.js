const display = document.getElementById('password-display');
const lengthSlider = document.getElementById('length');
const lenVal = document.getElementById('len-val');
const meter = document.getElementById('meter');
const crackTime = document.getElementById('time-to-crack');
const scoreText = document.getElementById('score');

// Character Pools
const UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const LOWER = 'abcdefghijklmnopqrstuvwxyz';
const NUMS = '0123456789';
const SYMBOLS = '!@#$%^&*()_+-=[]{}|;:,.<>?';

// 1. Generate Secure Password
function generate() {
    const len = lengthSlider.value;
    lenVal.innerText = len;

    let chars = LOWER; // Always include lowercase
    if (document.getElementById('inc-upper').checked) chars += UPPER;
    if (document.getElementById('inc-num').checked) chars += NUMS;
    if (document.getElementById('inc-sym').checked) chars += SYMBOLS;

    let password = '';
    // Use Crypto API for randomness (Secure)
    const array = new Uint32Array(len);
    window.crypto.getRandomValues(array);

    for (let i = 0; i < len; i++) {
        password += chars[array[i] % chars.length];
    }

    display.innerText = password;
    analyze(password); // Auto-analyze the generated one
}

// 2. Analyze Strength (The Math)
function analyze(text) {
    if(!text) { resetUI(); return; }

    // A. Calculate Pool Size (R)
    let poolSize = 0;
    if (/[a-z]/.test(text)) poolSize += 26;
    if (/[A-Z]/.test(text)) poolSize += 26;
    if (/\d/.test(text)) poolSize += 10;
    if (/[^a-zA-Z\d]/.test(text)) poolSize += 32;

    // B. Calculate Entropy (Bits) = Length * log2(PoolSize)
    const entropy = text.length * Math.log2(poolSize || 1);
    
    // C. Estimate Crack Time
    // Assumption: Hacker can try 1 Billion (10^9) guesses per second (Fast GPU)
    const guesses = Math.pow(2, entropy);
    const seconds = guesses / 1_000_000_000; // 1 Billion/sec

    updateUI(entropy, seconds);
}

function updateUI(entropy, seconds) {
    // 1. Score (0-100) based on Entropy (128 bits is standard "Uncrackable")
    let score = Math.min(100, Math.round((entropy / 128) * 100));
    scoreText.innerText = score + "/100";
    
    // 2. Color Meter
    meter.style.width = score + "%";
    if (score < 40) meter.style.background = "#ef4444"; // Red
    else if (score < 70) meter.style.background = "#f59e0b"; // Yellow
    else meter.style.background = "#10b981"; // Green

    // 3. Human Friendly Time
    let timeStr = "";
    if (seconds < 60) timeStr = "Instant";
    else if (seconds < 3600) timeStr = Math.round(seconds/60) + " Minutes";
    else if (seconds < 86400) timeStr = Math.round(seconds/3600) + " Hours";
    else if (seconds < 31536000) timeStr = Math.round(seconds/86400) + " Days";
    else if (seconds < 3153600000) timeStr = Math.round(seconds/31536000) + " Years";
    else timeStr = "Centuries";
    
    crackTime.innerText = timeStr;
}

function resetUI() {
    meter.style.width = "0%";
    crackTime.innerText = "0 Seconds";
    scoreText.innerText = "0/100";
}

function copyPass() {
    navigator.clipboard.writeText(display.innerText);
    alert("Copied to clipboard!");
}

// Init
generate();
