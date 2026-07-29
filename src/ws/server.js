import {WebSocket, WebSocketServer} from "ws";

export const sendJSON=(socket, payload)=>
{

    if(socket.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify(payload));
    }
}

export const broadcastJSON=(wss, payload)=>
{   
    for(const client of wss.clients) {
        if(client.readyState === WebSocket.OPEN) {
            client.send(JSON.stringify(payload));
        }
    }
}

export function setupWebSocketServer(server) {
    const wss = new WebSocketServer({
        server,
        path: "/ws",
        maxPayload: 1024 * 1024
    });

    wss.on("connection", (socket) => {
        socket.isAlive = true;

        socket.on("pong", () => {
            socket.isAlive = true;
        });

        socket.on("close", () => {
            console.log("Client disconnected");
        });

        socket.on("error", (err) => {
            console.error("WebSocket error:", err);
        });

        sendJSON(socket, {
            message: "Welcome to the WebSocket server!"
        });
    });

    const interval = setInterval(() => {
        wss.clients.forEach((client) => {
            if (!client.isAlive) {
                client.terminate();
                return;
            }

            client.isAlive = false;
            client.ping();
        });
    }, 30000);

    wss.on("close", () => {
        clearInterval(interval);
    });

    function broadcastMatchCreated(match) {
        broadcastJSON(wss, {
            type: "match_created",
            data: match,
        });
    }

    return { broadcastMatchCreated };
}