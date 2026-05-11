const axios = require('axios');

const TMDB_API_KEY = '15d2ea6d0dc1d476efbaca3ee220ea0b';
const TMDB_BASE_URL = 'https://api.tmdb.org/3';

axios.get(`${TMDB_BASE_URL}/trending/all/day?api_key=${TMDB_API_KEY}`)
  .then(res => console.log('Success!', res.data.results.length))
  .catch(err => console.error('TMDB Error:', err.response?.status, err.response?.data || err.message));
