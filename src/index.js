import express from "express";
import { matchesrouter } from "./routes/matchesRoutes.js";
import http from "http";
import { setupWebSocketServer } from "./ws/server.js";


const app = express();
const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || "0.0.0.0";

//to create a server using http module and pass the express app as a parameter to it
const server = http.createServer(app);

app.use(express.json());
app.get("/", (req, res) => {
  res.send("Hello, World!");
}
);
app.use("/matches",matchesrouter);

const { broadcastMatchCreated } = setupWebSocketServer(server);
app.locals.broadcastMatchCreated = broadcastMatchCreated;

server.listen(PORT, HOST, () => {

  const baseUrl = HOST === "0.0.0.0" ? `http://localhost:${PORT}` : `http://${HOST}:${PORT}`;
  console.log(`Server is running on ${baseUrl}`);
  console.log(`WebSocket server is running on ws://${HOST}:${PORT}/ws`);
});