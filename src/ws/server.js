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
    const wss = new WebSocketServer({ server , path: "/ws" ,maxPayload: 1024 * 1024  }); // 10 MB

    wss.on("connection", (socket) => {
sendJSON(socket, { message: "Welcome to the WebSocket server!" });

socket.on("error", (error) => {
    console.error("WebSocket error:", error);
});

})
 function broadcastMatchCreated(match) {
    const payload = {
        type: "match_created",
        data: match,
    };
    broadcastJSON(wss, payload);


}
return {broadcastMatchCreated};
}
