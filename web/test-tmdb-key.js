const axios = require('axios');

const TMDB_API_KEY = '54abe6a8fb1c1cee3231d595eb849534';
const TMDB_BASE_URL = 'https://api.tmdb.org/3';

axios.get(`${TMDB_BASE_URL}/tv/95479?api_key=${TMDB_API_KEY}`)
  .then(res => console.log('Success!', res.data.name))
  .catch(err => {
     console.error('TMDB Error Status:', err.response?.status);
     console.error('TMDB Error Data:', err.response?.data);
     console.error('TMDB Error Message:', err.message);
  });
