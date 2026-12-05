// ==========================================
// 1. НАША "БАЗА ДАННЫХ" (Курсы к рублю)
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

// Названия валют для красивого текста
const currencyNames = {
    'RUB': 'Российский рубль',
    'USD': 'Доллар США',
    'EUR': 'Евро',
    'BYN': 'Белорусский рубль',
    'KZT': 'Казахстанский тенге',
    'GBP': 'Фунт стерлингов',
    'CNY': 'Китайский юань'
};

// Флаги (эмодзи)
const currencyFlags = {
    'RUB': '????', 'USD': '????', 'EUR': '????', 
    'BYN': '????', 'KZT': '????', 'GBP': '????', 'CNY': '????'
};

// ==========================================
// 2. ПОЛУЧЕНИЕ ЭЛЕМЕНТОВ ИЗ HTML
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

let chartInstance = null; // Переменная для хранения графика

// ==========================================
// 3. ЗАПОЛНЕНИЕ СПИСКОВ ВАЛЮТ
// ==========================================
// Заполняем оба выпадающих списка всеми доступными валютами
Object.keys(ratesToRUB).forEach(currency => {
    const option1 = new Option(currency, currency);
    const option2 = new Option(currency, currency);
    currencyFrom.add(option1);
    currencyTo.add(option2);
});

// Устанавливаем значения по умолчанию (USD -> RUB)
currencyFrom.value = 'USD';
currencyTo.value = 'RUB';
flagFrom.textContent = currencyFlags['USD'];
flagTo.textContent = currencyFlags['RUB'];

// ==========================================
// 4. ЛОГИКА КОНВЕРТАЦИИ И ОБНОВЛЕНИЯ UI
// ==========================================
function calculate() {
    const val = parseFloat(amountFrom.value) || 0;
    const from = currencyFrom.value;
    const to = currencyTo.value;

    // Меняем флаги
    flagFrom.textContent = currencyFlags[from];
    flagTo.textContent = currencyFlags[to];

    // Считаем курс (Сколько валюты "to" дают за 1 единицу валюты "from")
    const rateFromRub = ratesToRUB[from];
    const rateToRub = ratesToRUB[to];
    const crossRate = rateFromRub / rateToRub; // Кросс-курс

    // Итоговая сумма
    const result = val * crossRate;
    amountTo.value = result.toFixed(2);

    // Обновляем текст: "1 Доллар США = 83.38 Российского рубля"
    const nameFrom = currencyNames[from];
    const nameTo = currencyNames[to];
    
    // Форматируем красиво (с запятой)
    const formattedRate = crossRate.toFixed(4).replace('.', ',').replace(/,?0+$/, '');
    
    rateText.innerHTML = `1 ${nameFrom} = ${formattedRate} ${nameTo} <span class="rate-change">^ 1,71 ? 2,09% за месяц</span>`;

    // Обновляем график
    updateChart(from, to);
}

// ==========================================
// 5. ЛОГИКА ГРАФИКА (Симуляция данных)
// ==========================================
function generateChartData(from, to, period) {
    // Количество точек и подписи в зависимости от периода
    let labels = [];
    let data = [];
    const baseRate = ratesToRUB[from] / ratesToRUB[to];

    if (period === 'month') {
        labels = ['4 нояб', '11 нояб', '14 нояб', '21 нояб', '28 нояб', 'Сегодня'];
    } else if (period === 'year') {
        labels = ['Дек', 'Март', 'Июнь', 'Сент', 'Дек'];
    } else {
        labels = ['2020', '2021', '2022', '2023', '2024'];
    }

    // Генерируем "фейковые" скачки графика для красоты
    let currentRate = baseRate;
    for (let i = 0; i < labels.length; i++) {
        // Случайное колебание от -2% до +2%
        const change = (Math.random() * 0.04) - 0.02; 
        currentRate = currentRate + (currentRate * change);
        data.push(currentRate);
    }
    // Последняя точка - это наш текущий реальный курс
    data[data.length - 1] = baseRate; 

    return { labels, data };
}

function updateChart(from, to) {
    const activeBtn = document.querySelector('.period-btn.active');
    const period = activeBtn ? activeBtn.textContent : 'Месяц';
    
    const chartData = generateChartData(from, to, period);
    const ctx = document.getElementById('rate-chart').getContext('2d');

    // Если график уже есть, удаляем его перед отрисовкой нового
    if (chartInstance) {
        chartInstance.destroy();
    }

    // Создаем градиент для заливки под линией (как на фото)
    let gradient = ctx.createLinearGradient(0, 0, 0, 200);
    gradient.addColorStop(0, 'rgba(38, 166, 91, 0.4)'); // Зеленый сверху
    gradient.addColorStop(1, 'rgba(38, 166, 91, 0.0)'); // Прозрачный снизу

    // Рисуем новый график
    chartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: chartData.labels,
            datasets: [{
                data: chartData.data,
                borderColor: '#26a65b', // Наш зеленый
                borderWidth: 2,
                backgroundColor: gradient,
                fill: true,
                pointRadius: 0, // Убираем точки на линии (как на фото)
                pointHoverRadius: 4,
                tension: 0.2 // Легкое сглаживание
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false } // Убираем легенду
            },
            scales: {
                x: {
                    grid: { display: false }, // Убираем вертикальные линии сетки
                    ticks: { color: '#a0a0a0', font: { size: 11 } } // Серый текст
                },
                y: {
                    position: 'right', // Ось Y справа (как на фото)
                    grid: { color: '#2c2c2c' }, // Темная сетка
                    ticks: { 
                        color: '#a0a0a0', 
                        font: { size: 11 },
                        callback: function(value) {
                            // Форматируем числа на оси Y (оставляем 1-2 знака)
                            return value.toFixed(1);
                        }
                    }
                }
            }
        }
    });
}

// ==========================================
// 6. ОБРАБОТЧИКИ СОБЫТИЙ
// ==========================================

// Ввод суммы
amountFrom.addEventListener('input', calculate);

// Смена валюты
currencyFrom.addEventListener('change', calculate);
currencyTo.addEventListener('change', calculate);

// Кнопка Свап (стрелочки)
swapBtn.addEventListener('click', () => {
    const tempVal = currencyFrom.value;
    currencyFrom.value = currencyTo.value;
    currencyTo.value = tempVal;
    calculate();
});

// Кнопки периодов (Месяц / Год / Все время)
periodBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        // Убираем класс active у всех, добавляем только кликнутому
        periodBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        // Перерисовываем график под новый период
        updateChart(currencyFrom.value, currencyTo.value);
    });
});

// Первый запуск при открытии страницы
calculate();