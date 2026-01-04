# Development Setup with Live Reload

This setup uses Server-Sent Events (SSE) for automatic browser reload when HTML files change.

## Architecture

- **nginx**: Serves static HTML files on port 80
- **Node.js SSE Server**: Watches for file changes and notifies browsers on port 8080
- **Alpine.js**: Client-side script that listens to SSE and triggers reload

## Quick Start

1. Build the Docker image:

```bash
docker build -t html1-dev:latest .
```

2. Mount your local files to minikube (if not already done):

```bash
minikube mount "$(pwd):/mnt/html1" --gid=101 --uid=101
```

3. Deploy to Kubernetes:

```bash
kubectl apply -f k8s/deployment.yml
kubectl apply -f k8s/service.yml
```

4. Access your app:

```bash
minikube service html-nginx-service
```

## How It Works

1. The SSE server watches `*.html` files in `/usr/share/nginx/html`
2. When you edit `index.html`, chokidar detects the change
3. SSE server broadcasts a `file-change` event to all connected clients
4. Alpine.js receives the event and triggers `location.reload()`
5. Your browser automatically refreshes with the new content

## Status Indicator

A green dot (● Live reload active) appears when SSE is connected.
