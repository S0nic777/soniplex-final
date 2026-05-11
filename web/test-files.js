const axios = require('axios');

const link = 'magnet:?xt=urn:btih:A086CE4AFABBD8AB949662E30134A49E22D1F0C7&dn=Fight%20Club%20(1999)%201080p%20BrRip%20x264%20-YIFY';

axios.post('http://127.0.0.1:8090/torrents', {
  action: 'get',
  link: link
}).then(res => {
  if (res.data && res.data.file_stats) {
    console.log('Files in torrent:');
    res.data.file_stats.forEach((file, index) => {
      console.log(`Index ${index}: ${file.path} (${Math.round(file.length / 1024 / 1024)} MB)`);
    });
  } else {
    console.log('No file stats yet.', res.data);
  }
}).catch(err => console.error(err.message));
