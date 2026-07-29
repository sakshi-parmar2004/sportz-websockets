import {WebSocket, WebSocketServer} from "ws";
import { wsarcjet } from "../arcjet.js";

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
        noServer: true,
        path: "/ws",
        maxPayload: 1024 * 1024
    });

    server.on("upgrade", async(req, socket, head) => {
        if (wsarcjet) {
            try {
                const decision = await wsarcjet.protect(req);

                if (decision.isDenied()) {
                    const code = decision.reason.isRateLimit ? 1013 : 1008;
                    const reason = decision.reason.isRateLimit ? "Rate limit exceeded" : "Access denied by Arcjet security rules.";
                    console.error(`WebSocket connection denied by Arcjet: ${reason}`);

                    const statusCode = decision.reason.isRateLimit ? 429 : 403;
                    const statusMessage = decision.reason.isRateLimit ? "Too Many Requests" : "Forbidden";
                    socket.write(`HTTP/1.1 ${statusCode} ${statusMessage}\r\nConnection: close\r\nContent-Length: 0\r\n\r\n`);
                    socket.destroy();
                    return;
                }
            }
            catch (err) {
                console.error("WebSocket connection denied by Arcjet:", err);
                socket.write("HTTP/1.1 403 Forbidden\r\nConnection: close\r\nContent-Length: 0\r\n\r\n");
                socket.destroy();
                return;
            }
        }

        wss.handleUpgrade(req, socket, head, (ws) => {
            wss.emit("connection", ws, req);
        });
    });

    wss.on("connection", async(socket,req) => {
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