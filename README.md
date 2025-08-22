# Lustre Server Component Counter (JavaScript Target)

A counter application built with Gleam and Lustre server components, specifically targeting JavaScript instead of Erlang. This demonstrates how to build server-side rendered, real-time components using Lustre's server component architecture with Node.js as the runtime.

## Features

- **Server Components**: All logic runs on the server, with minimal JavaScript client
- **Real-time Updates**: WebSocket communication for instant UI updates
- **Universal Components**: The counter component can run on both server and client
- **JavaScript Target**: Built specifically for Node.js runtime (no Erlang dependencies)
- **VDOM Diffing**: Server-side virtual DOM diffing with client-side patching

## Architecture

```
┌─────────────────┐    WebSocket     ┌──────────────────────┐
│                 │ ◄─────────────── │                      │
│   Browser       │                  │   Node.js Server     │
│   (Client)      │ ─────────────►   │   (Gleam + Lustre)   │
│                 │    DOM Events    │                      │
└─────────────────┘                  └──────────────────────┘
        │                                      │
        │ Lustre Client Runtime                │ Lustre Server Runtime
        │ (~10KB JavaScript)                   │ (Gleam/JavaScript)
        │                                      │
        ▼                                      ▼
   DOM Patching                        VDOM Diffing &
   Event Handling                      State Management
```

## Setup and Installation

1. **Install dependencies**:
   ```bash
   # Install Gleam (if not already installed)
   # Follow instructions at https://gleam.run/getting-started/installing/

   # Install Node.js dependencies
   npm install

   # Install Gleam dependencies
   gleam deps download
   ```

2. **Build the project**:
   ```bash
   gleam build
   ```

3. **Run the server**:
   ```bash
   npm run dev
   ```

4. **Open your browser** to `http://localhost:3000`

## File Structure

```
├── src/
│   ├── counter.gleam          # Universal counter component
│   └── app.gleam             # Main application and WebSocket handling
├── http_server.mjs           # HTTP server (JavaScript)
├── websocket_server.mjs      # WebSocket server (JavaScript)
├── gleam.toml               # Gleam project configuration
├── package.json             # Node.js configuration
└── README.md
```

## How It Works

### 1. Counter Component (`counter.gleam`)
- Defines a universal Lustre component that can run on both server and client
- Uses the standard Lustre architecture: `init`, `update`, `view`
- Exports a `component()` function that returns a Lustre application

### 2. Main Application (`app.gleam`)
- Handles HTTP routing and serves the initial HTML page
- Sets up WebSocket connections for real-time communication
- Manages server component lifecycle and message passing
- Uses external JavaScript functions for HTTP and WebSocket servers

### 3. HTTP Server (`http_server.mjs`)
- Node.js HTTP server that serves the HTML page and Lustre runtime
- Includes fallback runtime if the full Lustre client runtime isn't available
- Handles static file serving and CORS for development

### 4. WebSocket Server (`websocket_server.mjs`)
- Manages WebSocket connections between client and server
- Bridges messages between Lustre server runtime and client runtime
- Handles connection lifecycle (connect, message, disconnect)

## Key Differences from Erlang Version

- **No `mist` dependency**: Uses Node.js HTTP server instead
- **No Erlang process messaging**: Uses JavaScript callback functions
- **External JavaScript integration**: Leverages `@external` functions for Node.js APIs
- **WebSocket library**: Uses the `ws` npm package instead of Erlang WebSocket handling

## WebSocket Message Flow

1. **Client Event**: User clicks a button in the browser
2. **Event Capture**: Lustre client runtime captures the event
3. **WebSocket Send**: Event is serialized and sent via WebSocket
4. **Server Processing**: Gleam code receives and processes the event
5. **State Update**: Lustre server runtime updates component state
6. **VDOM Diff**: Server generates VDOM diff for the changes
7. **Patch Send**: Diff is sent back to client via WebSocket
8. **DOM Update**: Client runtime applies the patch to update the DOM

## Customization

- **Styling**: Modify the styles in `counter.gleam`'s `view` function
- **Server Configuration**: Adjust port and settings in `http_server.mjs`
- **Component Logic**: Extend the `Msg` type and `update` function for new features

## Development Tips

- The fallback runtime in `http_server.mjs` provides basic functionality for development
- For production, ensure the full Lustre client runtime is available
- WebSocket connections automatically reconnect when the server restarts during development
- Check browser console and server logs for debugging information

## Production Considerations

- Serve the official Lustre client runtime from `node_modules/lustre/priv/static/`
- Implement proper error handling and connection recovery
- Add authentication and rate limiting for WebSocket connections
- Consider using a reverse proxy (nginx) for static file serving
- Set up proper logging and monitoring

This example demonstrates the power of Lustre's universal components and shows how to build real-time, server-rendered applications with Gleam targeting JavaScript environments.
