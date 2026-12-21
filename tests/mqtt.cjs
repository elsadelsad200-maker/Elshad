// Local broker for the fallback integration test. No public server or account required.
// Run with aedes@0.51.3 and ws@8. Bind to loopback and keep only transient test data.
const server = require('aedes')();
const { WebSocketServer, createWebSocketStream } = require('ws');
const sockets = new WebSocketServer({ host: '127.0.0.1', port: 9034 });
sockets.on('connection', (socket) => server.handle(createWebSocketStream(socket)));
server.on('publish', (packet, client) => {
  if (!client) return;
  if (
    packet.retain ||
    !/^soulclash\/v41\/[a-f0-9]{32}\/[ab]$/.test(packet.topic) ||
    packet.payload.length < 28 ||
    /"challenge"|"proof"|"tick"|"input"|Deniz|Bora/.test(packet.payload.toString())
  )
    throw new Error('Beklenmeyen aktarım paketi');
});
