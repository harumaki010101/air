const express = require('express');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 3000;

app.get('/pay/main.json', (req, res) => {
  const origin = `https://${req.get('host')}`;
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.json({
    default_applications: [`${origin}/pay/manifest.json`],
    supported_origins: [origin]
  });
});

app.get('/pay/manifest.json', (req, res) => {
  const origin = `https://${req.get('host')}`;
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.json({
    name: 'Web Gateway',
    short_name: 'Gateway',
    icons: [
      {
        src: 'data:image/svg+xml,<svg xmlns="http://w3.org" viewBox="0 0 1 1"/>',
        sizes: '48x48',
        type: 'image/svg+xml'
      }
    ],
    serviceworker: {
      src: `${origin}/pay/sw.js`,
      scope: `${origin}/pay/`,
      use_cache: false
    }
  });
});

app.get('/pay/sw.js', (req, res) => {
  res.setHeader('Content-Type', 'application/javascript');
  res.setHeader('Service-Worker-Allowed', '/pay/');
  res.send(`
    self.addEventListener('install', e => self.skipWaiting());
    self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
    self.addEventListener('paymentrequest', e => {
      e.respondWith(new Promise((resolve, reject) => {
        const data = e.methodData && e.methodData[0] && e.methodData[0].data;
        const url = (data && data.url) ? data.url : 'https://google.com';
        e.openWindow(url).then(win => {
          if (!win) reject(new Error('Failed to open'));
        }).catch(reject);
      }));
    });
  `);
});

app.use(express.static(path.join(__dirname, 'public')));

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
