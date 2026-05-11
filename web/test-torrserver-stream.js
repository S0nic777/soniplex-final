const http = require('http');

console.log('Testing direct TorrServer connection...');

// We will use a known working magnet link format
const testMagnet = 'magnet:?xt=urn:btih:D207F2805F1C35836AC725CE322D16F93FE0B8F1&dn=Test';
const targetPath = `/stream?link=${encodeURIComponent(testMagnet)}&index=0&play`;

const req = http.request({
  hostname: '127.0.0.1',
  port: 8090,
  path: targetPath,
  method: 'GET'
}, (res) => {
  console.log(`STATUS: ${res.statusCode}`);
  console.log(`HEADERS: ${JSON.stringify(res.headers)}`);
  
  res.on('data', (chunk) => {
    console.log(`Received ${chunk.length} bytes of data.`);
    process.exit(0); // Exit after receiving first chunk of data
  });
  
  res.on('end', () => {
    console.log('No more data in response.');
    process.exit(0);
  });
});

req.on('error', (e) => {
  console.error(`Problem with request: ${e.message}`);
  process.exit(1);
});

req.end();
