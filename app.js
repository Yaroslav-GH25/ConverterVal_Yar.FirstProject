// ==========================================
// 1. ÍÀØÀ "ÁÀÇÀ ÄÀÍÍÛÕ" (Êóðñû ê ðóáëþ)
// ==========================================
const ratesToRUB = {
    'RUB': 1.0000,
    'USD': 83.3800,  // 1 USD = 83.38 RUB
    'EUR': 91.4500,
    'BYN': 25.5000,
    'KZT': 0.1850,
    'GBP': 105.2000,
    'CNY': 11.5000
};

// Íàçâàíèÿ âàëþò äëÿ êðàñèâîãî òåêñòà
const currencyNames = {
    'RUB': 'Ðîññèéñêèé ðóáëü',
    'USD': 'Äîëëàð ÑØÀ',
    'EUR': 'Åâðî',
    'BYN': 'Áåëîðóññêèé ðóáëü',
    'KZT': 'Êàçàõñòàíñêèé òåíãå',
    'GBP': 'Ôóíò ñòåðëèíãîâ',
    'CNY': 'Êèòàéñêèé þàíü'
};

// Ôëàãè (ýìîäçè)
const currencyFlags = {
    'RUB': '????', 'USD': '????', 'EUR': '????', 
    'BYN': '????', 'KZT': '????', 'GBP': '????', 'CNY': '????'
};

// ==========================================
// 2. ÏÎËÓ×ÅÍÈÅ ÝËÅÌÅÍÒÎÂ ÈÇ HTML
// ==========================================
const amountFrom = document.getElementById('amount-from');
const amountTo = document.getElementById('amount-to');
const currencyFrom = document.getElementById('currency-from');
const currencyTo = document.getElementById('currency-to');
const flagFrom = document.getElementById('flag-from');
const flagTo = document.getElementById('flag-to');
const swapBtn = document.querySelector('.swap-btn');
const rateText = document.querySelector('.rate-text');
const rateChangeSpan = document.querySelector('.rate-change');
const periodBtns = document.querySelectorAll('.period-btn');

let chartInstance = null; // Ïåðåìåííàÿ äëÿ õðàíåíèÿ ãðàôèêà

// ==========================================
// 3. ÇÀÏÎËÍÅÍÈÅ ÑÏÈÑÊÎÂ ÂÀËÞÒ
// ==========================================
// Çàïîëíÿåì îáà âûïàäàþùèõ ñïèñêà âñåìè äîñòóïíûìè âàëþòàìè
Object.keys(ratesToRUB).forEach(currency => {
    const option1 = new Option(currency, currency);
    const option2 = new Option(currency, currency);
    currencyFrom.add(option1);
    currencyTo.add(option2);
});

// Óñòàíàâëèâàåì çíà÷åíèÿ ïî óìîë÷àíèþ (USD -> RUB)
currencyFrom.value = 'USD';
currencyTo.value = 'RUB';
flagFrom.textContent = currencyFlags['USD'];
flagTo.textContent = currencyFlags['RUB'];

// ==========================================
// 4. ËÎÃÈÊÀ ÊÎÍÂÅÐÒÀÖÈÈ È ÎÁÍÎÂËÅÍÈß UI
// ==========================================
function calculate() {
    const val = parseFloat(amountFrom.value) || 0;
    const from = currencyFrom.value;
    const to = currencyTo.value;

    // Ìåíÿåì ôëàãè
    flagFrom.textContent = currencyFlags[from];
    flagTo.textContent = currencyFlags[to];

    // Ñ÷èòàåì êóðñ (Ñêîëüêî âàëþòû "to" äàþò çà 1 åäèíèöó âàëþòû "from")
    const rateFromRub = ratesToRUB[from];
    const rateToRub = ratesToRUB[to];
    const crossRate = rateFromRub / rateToRub; // Êðîññ-êóðñ

    // Èòîãîâàÿ ñóììà
    const result = val * crossRate;
    amountTo.value = result.toFixed(2);

    // Îáíîâëÿåì òåêñò: "1 Äîëëàð ÑØÀ = 83.38 Ðîññèéñêîãî ðóáëÿ"
    const nameFrom = currencyNames[from];
    const nameTo = currencyNames[to];
    
    // Ôîðìàòèðóåì êðàñèâî (ñ çàïÿòîé)
    const formattedRate = crossRate.toFixed(4).replace('.', ',').replace(/,?0+$/, '');
    
    rateText.innerHTML = `1 ${nameFrom} = ${formattedRate} ${nameTo} <span class="rate-change">^ 1,71 ? 2,09% çà ìåñÿö</span>`;

    // Îáíîâëÿåì ãðàôèê
    updateChart(from, to);
}

// ==========================================
// 5. ËÎÃÈÊÀ ÃÐÀÔÈÊÀ (Ñèìóëÿöèÿ äàííûõ)
// ==========================================
function generateChartData(from, to, period) {
    // Êîëè÷åñòâî òî÷åê è ïîäïèñè â çàâèñèìîñòè îò ïåðèîäà
    let labels = [];
    let data = [];
    const baseRate = ratesToRUB[from] / ratesToRUB[to];

    if (period === 'month') {
        labels = ['4 íîÿá', '11 íîÿá', '14 íîÿá', '21 íîÿá', '28 íîÿá', 'Ñåãîäíÿ'];
    } else if (period === 'year') {
        labels = ['Äåê', 'Ìàðò', 'Èþíü', 'Ñåíò', 'Äåê'];
    } else {
        labels = ['2020', '2021', '2022', '2023', '2024'];
    }

    // Ãåíåðèðóåì "ôåéêîâûå" ñêà÷êè ãðàôèêà äëÿ êðàñîòû
    let currentRate = baseRate;
    for (let i = 0; i < labels.length; i++) {
        // Ñëó÷àéíîå êîëåáàíèå îò -2% äî +2%
        const change = (Math.random() * 0.04) - 0.02; 
        currentRate = currentRate + (currentRate * change);
        data.push(currentRate);
    }
    // Ïîñëåäíÿÿ òî÷êà - ýòî íàø òåêóùèé ðåàëüíûé êóðñ
    data[data.length - 1] = baseRate; 

    return { labels, data };
}

function updateChart(from, to) {
    const activeBtn = document.querySelector('.period-btn.active');
    const period = activeBtn ? activeBtn.textContent : 'Ìåñÿö';
    
    const chartData = generateChartData(from, to, period);
    const ctx = document.getElementById('rate-chart').getContext('2d');

    // Åñëè ãðàôèê óæå åñòü, óäàëÿåì åãî ïåðåä îòðèñîâêîé íîâîãî
    if (chartInstance) {
        chartInstance.destroy();
    }

    // Ñîçäàåì ãðàäèåíò äëÿ çàëèâêè ïîä ëèíèåé (êàê íà ôîòî)
    let gradient = ctx.createLinearGradient(0, 0, 0, 200);
    gradient.addColorStop(0, 'rgba(38, 166, 91, 0.4)'); // Çåëåíûé ñâåðõó
    gradient.addColorStop(1, 'rgba(38, 166, 91, 0.0)'); // Ïðîçðà÷íûé ñíèçó

    // Ðèñóåì íîâûé ãðàôèê
    chartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: chartData.labels,
            datasets: [{
                data: chartData.data,
                borderColor: '#26a65b', // Íàø çåëåíûé
                borderWidth: 2,
                backgroundColor: gradient,
                fill: true,
                pointRadius: 0, // Óáèðàåì òî÷êè íà ëèíèè (êàê íà ôîòî)
                pointHoverRadius: 4,
                tension: 0.2 // Ëåãêîå ñãëàæèâàíèå
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false } // Óáèðàåì ëåãåíäó
            },
            scales: {
                x: {
                    grid: { display: false }, // Óáèðàåì âåðòèêàëüíûå ëèíèè ñåòêè
                    ticks: { color: '#a0a0a0', font: { size: 11 } } // Ñåðûé òåêñò
                },
                y: {
                    position: 'right', // Îñü Y ñïðàâà (êàê íà ôîòî)
                    grid: { color: '#2c2c2c' }, // Òåìíàÿ ñåòêà
                    ticks: { 
                        color: '#a0a0a0', 
                        font: { size: 11 },
                        callback: function(value) {
                            // Ôîðìàòèðóåì ÷èñëà íà îñè Y (îñòàâëÿåì 1-2 çíàêà)
                            return value.toFixed(1);
                        }
                    }
                }
            }
        }
    });
}

// ==========================================
// 6. ÎÁÐÀÁÎÒ×ÈÊÈ ÑÎÁÛÒÈÉ
// ==========================================

// Ââîä ñóììû
amountFrom.addEventListener('input', calculate);

// Ñìåíà âàëþòû
currencyFrom.addEventListener('change', calculate);
currencyTo.addEventListener('change', calculate);

// Êíîïêà Ñâàï (ñòðåëî÷êè)
swapBtn.addEventListener('click', () => {
    const tempVal = currencyFrom.value;
    currencyFrom.value = currencyTo.value;
    currencyTo.value = tempVal;
    calculate();
});

// Êíîïêè ïåðèîäîâ (Ìåñÿö / Ãîä / Âñå âðåìÿ)
periodBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        // Óáèðàåì êëàññ active ó âñåõ, äîáàâëÿåì òîëüêî êëèêíóòîìó
        periodBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        // Ïåðåðèñîâûâàåì ãðàôèê ïîä íîâûé ïåðèîä
        updateChart(currencyFrom.value, currencyTo.value);
    });
});

// Ïåðâûé çàïóñê ïðè îòêðûòèè ñòðàíèöû
calculate();
