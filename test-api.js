const https = require('https');

const options = {
  hostname: 'generativelanguage.googleapis.com',
  path: '/v1/models',
  method: 'GET',
  headers: {
    'x-goog-api-key': 'AIzaSyAkXvZZCCSOkAraX4Mt7Px34zikO9E7-kw'
  }
};

const req = https.request(options, res => {
  console.log(`Status Code: ${res.statusCode}`);
  
  let data = '';
  
  res.on('data', chunk => {
    data += chunk;
  });
  
  res.on('end', () => {
    console.log('Response body:', data);
  });
});

req.on('error', error => {
  console.error('Error:', error);
});

req.end();