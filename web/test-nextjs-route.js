const axios = require('axios');

axios.get('http://127.0.0.1:3000/api/discover/details/tv/95479')
  .then(res => console.log('API Route Success:', res.status))
  .catch(err => {
     console.error('API Route Error:', err.response?.status);
     console.error(err.response?.data);
  });
