const express = require('express');
const mongoose = require('mongoose');
const http = require('http');
const { Server } = require('socket.io');
const axios = require('axios');
require('dotenv').config();

const app = express();
const server = http.createServer(app);
const io = new Server(server);

mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true });

const WeatherSchema = new mongoose.Schema({
    city: String,
    data: Object,
});

const Weather = mongoose.model('Weather', WeatherSchema);

app.use(express.json());

// Fetch weather data from external API
app.get('/api/weather/:city', async (req, res) => {
    try {
        const cityName = req.params.city;
        const response = await axios.get(`http://api.openweathermap.org/data/2.5/weather?q=${cityName}&appid=${process.env.WEATHER_API_KEY}`);
        const weatherData = response.data;

        // Save to database
        const weather = new Weather({ city: cityName, data: weatherData });
        await weather.save();

        res.json(weatherData);
        io.emit('weatherUpdate', weatherData);
    } catch (error) {
        res.status(500).json({ error: 'Error fetching weather data' });
    }
});

// Fetch historical data
app.get('/api/weather/history/:city', async (req, res) => {
    try {
        const cityName = req.params.city;
        const historicalData = await Weather.find({ city: cityName });
        res.json(historicalData);
    } catch (error) {
        res.status(500).json({ error: 'Error fetching historical data' });
    }
});

io.on('connection', (socket) => {
    console.log('a user connected');
    socket.on('disconnect', () => {
        console.log('user disconnected');
    });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});