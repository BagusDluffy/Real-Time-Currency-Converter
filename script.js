// API cadangan tanpa key
const API_URL = 'https://open.er-api.com/v6/latest/USD';

let rates = {};

/* ---------- fetch kurs ---------- */
async function fetchRates() {
    try {
        const res = await fetch(API_URL);
        const data = await res.json();
        if (!data.rates) throw new Error('Invalid response');

        rates = data.rates;
        populateSelects();
        convert();
        const last = new Date(data.time_last_update_unix * 1000);
        document.getElementById('updateInfo').textContent =
            `Update terakhir: ${last.toLocaleString('id-ID')}`;
    } catch (err) {
        console.error(err);
        document.getElementById('result').textContent = 'Gagal memuat kurs';
    }
}

/* ---------- isi dropdown ---------- */
function populateSelects() {
    const currencies = Object.keys(rates).sort();
    const fromSel = document.getElementById('fromCurr');
    const toSel = document.getElementById('toCurr');
    currencies.forEach(c => {
        fromSel.appendChild(new Option(c, c));
        toSel.appendChild(new Option(c, c));
    });
    fromSel.value = 'USD';
    toSel.value = 'IDR';
}

/* ---------- konversi ---------- */
function convert() {
    const amount = parseFloat(document.getElementById('amount').value) || 0;
    const from = document.getElementById('fromCurr').value;
    const to = document.getElementById('toCurr').value;

    if (!rates[from] || !rates[to]) return;

    const result = (amount / rates[from]) * rates[to];
    document.getElementById('result').textContent =
        new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: to,
            minimumFractionDigits: 2
        }).format(result);
}

/* ---------- toggle dark / light ---------- */
const html = document.documentElement;
const themeBtn = document.getElementById('themeToggle');

const saved = localStorage.getItem('theme');
if (saved) html.setAttribute('data-theme', saved);

function toggleTheme() {
    const current = html.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    html.setAttribute('data-theme', next);
    localStorage.setItem('theme', next);
    themeBtn.textContent = next === 'dark' ? '☀️' : '🌙';
}
themeBtn.addEventListener('click', toggleTheme);
themeBtn.textContent = html.getAttribute('data-theme') === 'dark' ? '☀️' : '🌙';

/* ---------- event listener ---------- */
document.getElementById('amount').addEventListener('input', convert);
document.getElementById('fromCurr').addEventListener('change', convert);
document.getElementById('toCurr').addEventListener('change', convert);
document.getElementById('swap').addEventListener('click', () => {
    const fromSel = document.getElementById('fromCurr');
    const toSel = document.getElementById('toCurr');
    [fromSel.value, toSel.value] = [toSel.value, fromSel.value];
    convert();
});

/* ---------- init ---------- */
fetchRates();