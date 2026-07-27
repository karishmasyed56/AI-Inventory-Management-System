const http = require('http');

setTimeout(() => {
  http.get('http://localhost:5000/api/health', (res) => {
    let data = '';
    res.on('data', chunk => data += chunk);
    res.on('end', () => {
      console.log('HEALTH RESPONSE:', data);
      
      http.get('http://localhost:5000/products', (res2) => {
        let data2 = '';
        res2.on('data', chunk => data2 += chunk);
        res2.on('end', () => {
          console.log('PRODUCTS RESPONSE LENGTH:', data2.length);
          process.exit(0);
        });
      });
    });
  }).on('error', err => {
    console.error('Server error:', err.message);
    process.exit(1);
  });
}, 2000);
