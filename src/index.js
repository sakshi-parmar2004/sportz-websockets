import express from "express";
import { matchesrouter } from "./routes/matchesRoutes.js";

const app = express();
const PORT = 3000;

app.use(express.json());
app.get("/", (req, res) => {
  res.send("Hello, World!");
}
);
app.use("/matches",matchesrouter);

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});