const axios = require('axios');
const { app, HttpMethod } = require('@azure/functions');

app.http('Weather', {
  methods: ['GET'],
  authLevel: 'anonymous',
  handler: async (request, context) => {
     context.log('Raw query:', request.query);

    // 1. Read query param (default to London)
    const city = request.query.get('city') || 'London';
    const apiKey = process.env.OPENWEATHER_API_KEY;

    // 2. Build URL + params
    const url = 'https://api.openweathermap.org/data/2.5/weather';

    try {
      // 3. Fetch weather data
      const { data } = await axios.get(url, {
        params: { q: city, appid: apiKey, units: 'metric' }
      });

      // 4. Shape your response
      const payload = {
        city: data.name,
        temperature: data.main.temp,
        weather: data.weather[0].description
      };

      return {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      };
    } catch (err) {
      context.log.error('Weather API error:', err.message);
      const status = err.response?.status || 500;
      return {
        status,
        body: { error: 'Unable to fetch weather', details: err.message }
      };
    }
  }
});
