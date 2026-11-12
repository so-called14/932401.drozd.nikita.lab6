(function () {
    'use strict';

    const form = document.getElementById('forecastForm');
    const citySelect = document.getElementById('citySelect');
    const daysInput = document.getElementById('daysInput');
    const errorEl = document.getElementById('forecastError');
    const resultEl = document.getElementById('forecastResult');

    function renderError(message) {
        errorEl.textContent = message;
        resultEl.innerHTML = '';
    }

    function renderForecast(data) {
        errorEl.textContent = '';
        resultEl.innerHTML = '';
        const fragment = document.createDocumentFragment();
        
        for (const day of data.forecast) {
            const card = document.createElement('article');
            card.className = 'forecast-card';

            const date = document.createElement('h3');
            date.textContent = day.date;

            const temp = document.createElement('p');
            temp.className = 'temp';
            temp.textContent = `${day.temp}°C`;

            const condition = document.createElement('p');
            condition.textContent = day.condition;

            card.append(date, temp, condition);
            fragment.appendChild(card);
        }
        resultEl.appendChild(fragment);
    }

    async function loadForecast(city, days) {
        errorEl.textContent = '';
        const url = `/api/forecast/${city}?days=${days}`;

        try {
            const response = await fetch(url);

            if (response.status === 400 || response.status === 404) {
                const body = await response.json();
                renderError(body.error || 'Ошибка запроса');
                return;
            }

            if (!response.ok) {
                renderError(`Ошибка сервера: ${response.status}`);
                return;
            }

            const data = await response.json();
            renderForecast(data);
        }
        catch (e) {
            renderError('Не удалось загрузить прогноз. Проверьте соединение.');
            console.error(e);
        }
    }

    form.addEventListener('submit', function(event) {
        event.preventDefault();

        const city = citySelect.value;
        const days = Number(daysInput.value);

        if (!Number.isInteger(days) || days < 1 || days > 7) {
            renderError('Число дней должно быть от 1 до 7');
            return;
        }

        loadForecast(city, days);
    });

    loadForecast(citySelect.value, Number(daysInput.value));

    if ('serviceWorker' in navigator) {
        window.addEventListener('load', function() {
            navigator.serviceWorker.register('/service-worker.js')
                .then((reg) => console.log('Service worker зарегистрирован:', reg.scope))
                .catch((err) => console.error('Service worker ошибка:', err));
        });
    }
})();