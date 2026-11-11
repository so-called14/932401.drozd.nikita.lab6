const express = require('express');
const path = require('path');
const app = express();
const PORT = 3000;

app.use(express.static(path.join(__dirname, 'public')));

app.get('/', function(_req, res) {
    res.sendFile(path.join(__dirname, 'public', 'index.html'))
});

app.get('/about', function(_req, res) {
    res.sendFile(path.join(__dirname, 'public', 'about.html'))
});

app.get('/api/status', function(_req, res) {
    res.json({ status: 'ok', service: 'web lab 6' })
});

app.listen(PORT, function() {
    console.log(`http://localhost:${PORT}`)
});

const SUPPORTED_CITIES = ['tomsk', 'moscow', 'perm', 'samara', 'omsk'];
const CONDITIONS = ['Солнечно', 'Облачно', 'Дождь', 'Снег', 'Туман', 'Ветрено'];

function makeForecast(city, days) {
    const base = new Date();
    const result = [];
    for (let i = 0; i < days; i++) {
        const d = new Date(base);
        d.setDate(base.getDate() + i);
        result.push({
            date: d.toISOString().slice(0, 10),
            temp: Math.round(-10 + Math.random() * 15),
            condition: CONDITIONS[(city.length + i) % CONDITIONS.length]
        });
    }
    return result;
}

app.get('/api/forecast/:city', function(req, res) {
    const city = String(req.params.city || '').toLowerCase();

    const rawDays = req.query.days;
    let days = 3;

    if (rawDays !== undefined) {
        const n = Number(rawDays);
        if (!Number.isInteger(n) || n < 1 || n > 7) {
            return res.status(400).json({
                error: 'Days вне диапазона'
            });
        }
        days = n;
    }

    if (!SUPPORTED_CITIES.includes(city)) {
        return res.status(404).json({
            error: `Город "${city}" не поддерживается`,
            supported: SUPPORTED_CITIES
        });
    }

    res.json({ city, days, forecast: makeForecast(city, days) });
});