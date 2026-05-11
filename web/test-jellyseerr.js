const axios = require('axios');

axios.get('http://127.0.0.1:5055/api/v1/discover/trending', {
  headers: {
    'X-Api-Key': 'MTc3Mzc3ODEzMTUzMzZkODVhNzBhLTM2M2EtNDhiNC1hMzE0LWFmZWM5ODE5YzQ2NA=='
  }
})
.then(res => {
  console.log(`Success! Found ${res.data.results?.length} results.`);
})
.catch(err => {
  console.error('Error fetching trending:', err.response?.data || err.message);
});
