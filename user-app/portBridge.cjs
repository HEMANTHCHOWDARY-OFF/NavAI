const http = require('http');
const net = require('net');

const fs = require('fs');
const path = require('path');

const TARGET_PORT = 3001;
const BRIDGE_PORT = 3000;

const ARTIFACTS_DIR = 'C:\\Users\\chowd\\.gemini\\antigravity-ide\\brain\\576169b9-dd87-4a79-8e2b-239bf5056477';

const server = http.createServer((clientReq, clientRes) => {
  if (clientReq.method === 'POST' && clientReq.url === '/api/save-test-pdf') {
    let body = '';
    clientReq.on('data', chunk => { body += chunk; });
    clientReq.on('end', () => {
      try {
        const { base64, filename } = JSON.parse(body);
        const buffer = Buffer.from(base64, 'base64');
        const savePath = path.join(ARTIFACTS_DIR, filename || 'latest_screening_report.pdf');
        fs.writeFileSync(savePath, buffer);
        console.log(`[Bridge] Saved test PDF to: ${savePath} (${buffer.length} bytes)`);
        clientRes.writeHead(200, { 'Content-Type': 'application/json' });
        clientRes.end(JSON.stringify({ success: true, path: savePath, bytes: buffer.length }));
      } catch (err) {
        console.error('[Bridge] Error saving PDF:', err);
        clientRes.writeHead(500, { 'Content-Type': 'application/json' });
        clientRes.end(JSON.stringify({ error: err.message }));
      }
    });
    return;
  }

  const options = {
    hostname: '127.0.0.1',
    port: TARGET_PORT,
    path: clientReq.url,
    method: clientReq.method,
    headers: { ...clientReq.headers, host: `localhost:${TARGET_PORT}` },
  };

  const proxyReq = http.request(options, (proxyRes) => {
    clientRes.writeHead(proxyRes.statusCode, proxyRes.headers);
    proxyRes.pipe(clientRes, { end: true });
  });

  proxyReq.on('error', (err) => {
    if (!clientRes.headersSent) {
      clientRes.writeHead(502, { 'Content-Type': 'application/json' });
      clientRes.end(JSON.stringify({ error: 'Bridge to 3001 failed', details: err.message }));
    }
  });

  clientReq.pipe(proxyReq, { end: true });
});

// Support WebSocket (Vite HMR)
server.on('upgrade', (req, socket, head) => {
  const proxySocket = net.connect(TARGET_PORT, '127.0.0.1', () => {
    const rawHeaders = [`${req.method} ${req.url} HTTP/${req.httpVersion}`];
    for (let i = 0; i < req.rawHeaders.length; i += 2) {
      let key = req.rawHeaders[i];
      let val = req.rawHeaders[i + 1];
      if (key.toLowerCase() === 'host') val = `localhost:${TARGET_PORT}`;
      rawHeaders.push(`${key}: ${val}`);
    }
    proxySocket.write(rawHeaders.join('\r\n') + '\r\n\r\n');
    if (head && head.length) proxySocket.write(head);
    socket.pipe(proxySocket).pipe(socket);
  });
  proxySocket.on('error', () => socket.destroy());
});

server.listen(BRIDGE_PORT, '0.0.0.0', () => {
  console.log(`Port bridge active: http://localhost:${BRIDGE_PORT} -> http://localhost:${TARGET_PORT}`);
});
