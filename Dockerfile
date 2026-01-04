# Multi-stage build: Node.js + nginx
FROM node:18-alpine AS node-base

WORKDIR /app

# Copy package files and install dependencies
COPY package.json ./
RUN npm install --production

# Copy SSE server
COPY sse-server.js ./

# Final stage with nginx and Node.js
FROM nginx:alpine

# Install Node.js in the nginx container
RUN apk add --no-cache nodejs npm supervisor

# Copy nginx configuration
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy HTML files
COPY index.html /usr/share/nginx/html/

# Copy Node.js app from build stage
COPY --from=node-base /app /app

# Create supervisor config to run both nginx and SSE server
RUN echo $'[supervisord]\n\
    nodaemon=true\n\
    \n\
    [program:nginx]\n\
    command=nginx -g "daemon off;"\n\
    stdout_logfile=/dev/stdout\n\
    stdout_logfile_maxbytes=0\n\
    stderr_logfile=/dev/stderr\n\
    stderr_logfile_maxbytes=0\n\
    \n\
    [program:sse-server]\n\
    command=node /app/sse-server.js\n\
    directory=/usr/share/nginx/html\n\
    stdout_logfile=/dev/stdout\n\
    stdout_logfile_maxbytes=0\n\
    stderr_logfile=/dev/stderr\n\
    stderr_logfile_maxbytes=0\n' > /etc/supervisord.conf

WORKDIR /usr/share/nginx/html

EXPOSE 80 8080

CMD ["/usr/bin/supervisord", "-c", "/etc/supervisord.conf"]
