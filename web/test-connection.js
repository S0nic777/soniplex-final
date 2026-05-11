const http = require('http');

const options = {
  hostname: '127.0.0.1',
  port: 8090,
  path: '/',
  method: 'GET',
  timeout: 5000
};

console.log('--- SONIPLEX NETWORK DIAGNOSTIC ---');
console.log(`Target: http://${options.hostname}:${options.port}`);

const req = http.request(options, (res) => {
  console.log(`STATUS: ${res.statusCode}`);
  console.log(`HEADERS: ${JSON.stringify(res.headers)}`);
  process.exit(0);
});

req.on('error', (e) => {
  console.error(`ERROR: ${e.message}`);
  if (e.code === 'ECONNREFUSED') {
    console.error('DIAGNOSIS: Connection Refused. Either the port is wrong, the service is down, or a firewall is blocking it.');
  } else if (e.code === 'ETIMEDOUT') {
    console.error('DIAGNOSIS: Connection Timed Out. The server exists but is not responding.');
  }
  process.exit(1);
});

req.on('timeout', () => {
  console.error('ERROR: Request timed out');
  req.destroy();
});

req.end();
