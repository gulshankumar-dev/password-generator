// helper: strong RNG
function randomInt(max) {
    // returns integer in [0, max)
    const arr = new Uint32Array(1);
    window.crypto.getRandomValues(arr);
    return arr[0] % max;
}

const lengthEl = document.getElementById('length');
const lenVal = document.getElementById('lenVal');
const lower = document.getElementById('lower');
const upper = document.getElementById('upper');
const numbers = document.getElementById('numbers');
const symbols = document.getElementById('symbols');
const generateBtn = document.getElementById('generate');
const copyBtn = document.getElementById('copy');
const showBtn = document.getElementById('show');
const pwdEl = document.getElementById('password');
const meterBar = document.getElementById('meterBar');
const strengthLabel = document.getElementById('strength');

const CHARSETS = {
    lower: 'abcdefghijklmnopqrstuvwxyz',
    upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
    numbers: '0123456789',
    symbols: '!@#$%^&*()-_=+[]{};:,.<>/?'
};

function buildCharset() {
    let s = '';
    if (lower.checked) s += CHARSETS.lower;
    if (upper.checked) s += CHARSETS.upper;
    if (numbers.checked) s += CHARSETS.numbers;
    if (symbols.checked) s += CHARSETS.symbols;
    return s;
}

function generatePassword() {
    const len = parseInt(lengthEl.value, 10);
    const charset = buildCharset();
    if (!charset) {
        pwdEl.textContent = 'Select at least one character type';
        return;
    }

    // ensure at least one of each selected type is included for better entropy
    const types = [];
    if (lower.checked) types.push(CHARSETS.lower);
    if (upper.checked) types.push(CHARSETS.upper);
    if (numbers.checked) types.push(CHARSETS.numbers);
    if (symbols.checked) types.push(CHARSETS.symbols);

    const out = [];
    // add one guaranteed char from each selected set first
    for (let t of types) {
        out.push(t[randomInt(t.length)]);
    }
    // fill the rest
    for (let i = out.length; i < len; i++) {
        out.push(charset[randomInt(charset.length)]);
    }
    // shuffle (Fisher-Yates) using strong RNG
    for (let i = out.length - 1; i > 0; i--) {
        const j = randomInt(i + 1);
        [out[i], out[j]] = [out[j], out[i]];
    }
    const pwd = out.join('');
    pwdEl.textContent = pwd;
    updateStrength(pwd);
}

function updateStrength(pwd) {
    // naive strength estimate: length + char variety
    let score = Math.min(40, pwd.length * 1.5);
    const hasLower = /[a-z]/.test(pwd);
    const hasUpper = /[A-Z]/.test(pwd);
    const hasNum = /\d/.test(pwd);
    const hasSym = /[^A-Za-z0-9]/.test(pwd);
    const variety = [hasLower, hasUpper, hasNum, hasSym].filter(Boolean).length;
    score += variety * 15;
    score = Math.min(100, score);

    meterBar.style.width = score + '%';

    if (score < 40) {
        strengthLabel.textContent = 'Weak';
        meterBar.style.background = 'linear-gradient(90deg,#ef4444,#f97316)';
    } else if (score < 75) {
        strengthLabel.textContent = 'Medium';
        meterBar.style.background = 'linear-gradient(90deg,#f59e0b,#fbbf24)';
    } else {
        strengthLabel.textContent = 'Strong';
        meterBar.style.background = 'linear-gradient(90deg,#10b981,#06b6d4)';
    }
}

// copy to clipboard with feedback
async function copyPassword() {
    const text = pwdEl.textContent || '';
    if (!text || text === 'Click Generate' || text.startsWith('Select')) return;
    try {
        await navigator.clipboard.writeText(text);
        const old = copyBtn.textContent;
        copyBtn.textContent = 'Copied ✓';
        setTimeout(() => copyBtn.textContent = old, 1500);
    } catch {
        alert('Copy failed — select and copy manually.');
    }
}

// toggle show as selectable text
let visible = true;
function toggleShow() {
    // when "hidden" we mask the middle characters for quick privacy (still copyable)
    visible = !visible;
    if (visible) {
        showBtn.textContent = 'Show';
        pwdEl.style.fontFamily = 'ui-monospace, SFMono-Regular, Menlo, Monaco, "Roboto Mono", monospace';
        pwdEl.style.filter = 'none';
    } else {
        showBtn.textContent = 'Hide';
        pwdEl.style.fontFamily = 'system-ui, -apple-system, "Segoe UI", Roboto';
        // subtle blur to discourage shoulder-surfing but still readable
        pwdEl.style.filter = 'blur(2px)';
    }
}

// events
lengthEl.addEventListener('input', () => {
    lenVal.textContent = lengthEl.value;
});

generateBtn.addEventListener('click', generatePassword);
copyBtn.addEventListener('click', copyPassword);
showBtn.addEventListener('click', toggleShow);

// keyboard accessibility: Enter generates, Ctrl+C copies when focused on password
pwdEl.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') generatePassword();
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'c') copyPassword();
});

// initial generate
generatePassword();