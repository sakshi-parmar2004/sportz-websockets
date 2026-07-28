import {Router} from "express";
import createMatchSchema from "../validation/matches.js";

export const matchesrouter = Router();

matchesrouter.get("/", (req, res) => {
  // Logic to fetch matches from the database
  res.json({ message: "List of matches" });
});

matchesrouter.post("/", (req, res) => {
  
  const parsed = createMatchSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ errors: parsed.error.errors });
  }
  try {
    // Logic to create a new match in the database
    res.status(201).json({ message: "Match created successfully" });
  }
  catch (error) {
    res.status(500).json({ error: "Internal server error" });
  }
});
