// HTTP Server for Lustre Server Components (JavaScript target)

import { createServer } from 'http';
import { readFileSync, existsSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import * as GleamApp from './build/dev/javascript/lustre_counter_js/app.mjs'
import * as WebSockets from './websocket_server.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// We'll import these dynamically to avoid circular dependencies
let appModule = null;
let websocketModule = null;

export async function startServer() {
  // // Dynamic imports to avoid circular dependencies
  // try {
  //   const appPath = new URL('./build/dev/javascript/lustre_counter_js/app.mjs', import.meta.url).href;
  //   appModule = await import(appPath);
  //   websocketModule = await import('./websocket_server.mjs');
  // } catch (error) {
  //   console.error('Error importing modules:', error);
  //   return;
  // }

  const server = createServer((req, res) => {
    const url = new URL(req.url, `http://${req.headers.host}`);
    const pathname = url.pathname;

    // Set CORS headers for development
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    try {
      // Route handling
      if (pathname === '/' || pathname === '/index.html') {
        // Serve the main HTML page
        res.writeHead(200, { 'Content-Type': 'text/html' });
        // res.end(appModule.serve_html());
        res.end(GleamApp.serve_html());

      } else if (pathname === '/lustre/runtime.mjs') {
        // Serve the Lustre client runtime
        try {
          // Try to find the runtime in node_modules
          const possiblePaths = [
            join(__dirname, './node_modules/lustre/priv/static/lustre-server-component.mjs'),
            join(__dirname, '../node_modules/lustre/priv/static/lustre-server-component.mjs'),
            join(__dirname, '../../node_modules/lustre/priv/static/lustre-server-component.mjs'),
            join(__dirname, '../../../node_modules/lustre/priv/static/lustre-server-component.mjs'),
          ];

          let runtimeContent = null;
          for (const path of possiblePaths) {
            if (existsSync(path)) {
              runtimeContent = readFileSync(path, 'utf8');
              break;
            }
          }

          if (runtimeContent) {
            res.writeHead(200, { 'Content-Type': 'application/javascript' });
            res.end(runtimeContent);
          } else {
            // Serve a minimal fallback runtime
            res.writeHead(200, { 'Content-Type': 'application/javascript' });
            res.end(createFallbackRuntime());
          }
        } catch (error) {
          console.error('Error serving runtime:', error);
          res.writeHead(500, { 'Content-Type': 'text/plain' });
          res.end('Error serving runtime');
        }

      } else {
        // 404 for other routes
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('Not Found');
      }
    } catch (error) {
      console.error('Server error:', error);
      res.writeHead(500, { 'Content-Type': 'text/plain' });
      res.end('Internal Server Error');
    }
  });

  // Setup WebSocket handling
  // websocketModule.setupWebSocket(server);
  WebSockets.setupWebSocket(server);

  const PORT = process.env.PORT || 3000;
  server.listen(PORT, () => {
    console.log(`🚀 Lustre Server Component Counter running on http://localhost:${PORT}`);
  });
}

// Fallback runtime for development if lustre runtime is not found
function createFallbackRuntime() {
  return `
// Minimal Lustre Server Component Runtime Fallback
console.log('Using fallback Lustre runtime - install lustre package for full runtime');

class LustreServerComponent extends HTMLElement {
  constructor() {
    super();
    this.socket = null;
    this.connected = false;
  }

  connectedCallback() {
    const route = this.getAttribute('route');
    if (!route) {
      console.error('lustre-server-component: route attribute is required');
      return;
    }

    this.connect(route);
  }

  disconnectedCallback() {
    if (this.socket) {
      this.socket.close();
    }
  }

  connect(route) {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const host = window.location.host;
    const wsUrl = \`\${protocol}//\${host}\${route}\`;

    this.socket = new WebSocket(wsUrl);

    this.socket.onopen = () => {
      console.log('Connected to Lustre server component');
      this.connected = true;
    };

    this.socket.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data);
        this.handleServerMessage(message);
      } catch (error) {
        console.error('Error parsing server message:', error);
      }
    };

    this.socket.onclose = () => {
      console.log('Disconnected from Lustre server component');
      this.connected = false;
    };

    this.socket.onerror = (error) => {
      console.error('WebSocket error:', error);
    };
  }

  handleServerMessage(message) {
    // Simple DOM patching for the fallback runtime
    if (message.type === 'patch' && message.data) {
      this.innerHTML = message.data;
      this.attachEventListeners();
    }
  }

  attachEventListeners() {
    // Re-attach click event listeners after DOM update
    this.querySelectorAll('button').forEach(button => {
      button.addEventListener('click', (event) => {
        if (this.connected && this.socket) {
          const eventData = {
            type: 'event',
            event: 'click',
            target: event.target.tagName.toLowerCase()
          };
          this.socket.send(JSON.stringify(eventData));
        }
      });
    });
  }
}

customElements.define('lustre-server-component', LustreServerComponent);
`;
}
