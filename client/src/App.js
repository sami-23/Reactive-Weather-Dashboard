import React, { useState, useEffect } from 'react';
import socketIOClient from 'socket.io-client';

const App = () => {
  const [city, setCity] = useState('');
  const [weatherData, setWeatherData] = useState(null);
  const [historicalData, setHistoricalData] = useState([]);
  
  const socket = socketIOClient('http://localhost:3001');

  useEffect(() => {
    socket.on('weatherUpdate', (data) => {
      setWeatherData(data);
    });
  }, []);

  const fetchWeather = async () => {
    const response = await fetch(`http://localhost:3001/api/weather/${city}`);
    const data = await response.json();
    setWeatherData(data);

    const historyResponse = await fetch(`http://localhost:3001/api/weather/history/${city}`);
    const historyData = await historyResponse.json();
    setHistoricalData(historyData);
  };

  return (
    <div>
      <h1>Reactive Weather Dashboard</h1>
      <input
        type="text"
        value={city}
        onChange={(e) => setCity(e.target.value)}
        placeholder="Enter city name"
      />
      <button onClick={fetchWeather}>Get Weather</button>
      {weatherData && (
        <div>
          <h2>Current Weather in {city}</h2>
          <p>{weatherData.weather[0].description}</p>
          <p>{weatherData.main.temp}°K</p>
        </div>
      )}
      <div>
        <h2>Historical Data for {city}</h2>
        <ul>
          {historicalData.map((entry) => (
            <li key={entry._id}>{new Date(entry.data.dt * 1000).toLocaleDateString()}: {entry.data.weather[0].description}, {entry.data.main.temp}°K</li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default App;