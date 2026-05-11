const axios = require('axios');

const link = 'magnet:?xt=urn:btih:A086CE4AFABBD8AB949662E30134A49E22D1F0C7&dn=Fight%20Club%20(1999)%201080p%20BrRip%20x264%20-YIFY';

axios.get(`http://127.0.0.1:8090/stream?link=${encodeURIComponent(link)}&stat`)
  .then(res => {
    console.log(JSON.stringify(res.data, null, 2));
  })
  .catch(err => console.error(err.message));
