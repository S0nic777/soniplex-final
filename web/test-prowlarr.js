const axios = require('axios');
const PROWLARR_API_KEY = 'f060ed6a036b4b5bacc5ae172c28a339';

axios.get(`http://127.0.0.1:9696/api/v1/search?query=Mario&apikey=${PROWLARR_API_KEY}`)
  .then(res => {
    console.log(`Found ${res.data.length} results.`);
    if (res.data.length > 0) {
      console.log('Sample result:', {
        title: res.data[0].title,
        magnetUrl: res.data[0].magnetUrl,
        downloadUrl: res.data[0].downloadUrl,
        infoHash: res.data[0].infoHash,
        guid: res.data[0].guid,
      });
    }
  })
  .catch(err => console.error(err.message));
