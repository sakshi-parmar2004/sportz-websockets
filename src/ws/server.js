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
        server,
        path: "/ws",
        maxPayload: 1024 * 1024
    });

    

    wss.on("connection", async(socket,req) => {

        if(wsarcjet) {

            try {
               const decision = await wsarcjet.protect(req);

// console.dir(decision, { depth: null });
// console.log("Mode:", arcjet_mode);
                if (decision.isDenied()) {
                    const code = decision.reason.isRateLimit ? 1013 : 1008;
                    const reason = decision.reason.isRateLimit ? "Rate limit exceeded" : "Access denied by Arcjet security rules.";
                    console.error(`WebSocket connection denied by Arcjet: ${reason}`);
                    socket.close(code, reason);
                    return;
                }
            }
            catch (err) {
                console.error("WebSocket connection denied by Arcjet:", err);
                socket.close(1008, "Connection denied by Arcjet");
                return;
            }
        }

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