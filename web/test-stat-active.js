const axios = require('axios');

const link = 'magnet:?xt=urn:btih:6587A370B62512E64967C12DE690CE5D0C531C4C&dn=Remarkably.Bright.Creatures.2026.1080p.WEB.h264-EDITH';

axios.get(`http://127.0.0.1:8090/stream?link=${encodeURIComponent(link)}&stat`)
  .then(res => {
    console.log(JSON.stringify(res.data, null, 2));
  })
  .catch(err => console.error(err.message));
