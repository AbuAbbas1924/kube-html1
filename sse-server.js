const express = require('express');
const chokidar = require('chokidar');
const path = require('path');
const app = express();

let clients = [];

// SSE endpoint
app.get('/sse', (req, res) => {
    res.writeHead(200, {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
        'Access-Control-Allow-Origin': '*',
        'X-Accel-Buffering': 'no'
    });

    // Send initial connection message
    res.write(':ok\n\n');
    res.write('event: connected\ndata: SSE connection established\n\n');

    clients.push(res);
    console.log(`Client connected. Total clients: ${clients.length}`);

    req.on('close', () => {
        clients = clients.filter(client => client !== res);
        console.log(`Client disconnected. Total clients: ${clients.length}`);
    });
});

// Watch for file changes
const htmlDir = process.env.HTML_DIR || '/usr/share/nginx/html';
const watchPath = path.join(htmlDir, '*.html');
console.log(`Watching for changes in: ${watchPath}`);

const watcher = chokidar.watch(watchPath, {
    persistent: true,
    ignoreInitial: true,
    usePolling: true,        // Enable polling for mounted volumes
    interval: 1000,          // Check every 1 second
    binaryInterval: 1000     // For binary files
});

watcher.on('change', (filePath) => {
    const fileName = path.basename(filePath);
    console.log(`File changed: ${fileName}`);

    clients.forEach(client => {
        try {
            client.write(`event: file-change\ndata: ${fileName}\n\n`);
        } catch (error) {
            console.error('Error sending SSE:', error);
        }
    });
});

watcher.on('error', error => console.error('Watcher error:', error));

const PORT = process.env.SSE_PORT || 8080;
app.listen(PORT, '0.0.0.0', () => {
    console.log(`SSE server listening on port ${PORT}`);
    console.log(`Ready to send file change notifications`);
});
