import {Router} from "express";
import {createMatchSchema, listMatchesQuerySchema} from "../validation/matches.js";
import { db } from "../db/db.js";
import { matches } from "../db/schema.js";
import { getMatchStatus } from "../utils/match-status.js";
import { desc } from "drizzle-orm";
export const matchesrouter = Router();

matchesrouter.get("/", (req, res) => {
  // Logic to fetch matches from the database
   
  const parsed = listMatchesQuerySchema.safeParse(req.query);
  if (!parsed.success) {
    return res.status(400).json({ errors: parsed.error.errors });
  }
 
    const limit = parsed.data.limit || 10;
    db.select().from(matches).orderBy(desc(matches.createdAt)).limit(limit).then((result) => {
      res.status(200).json({ data: result });
    }).catch((error) => {
      res.status(500).json({ error: "Internal server error" , details:JSON.stringify(error.message)});
    } )

});

matchesrouter.post("/", async(req, res) => {
  
  const parsed = createMatchSchema.safeParse(req.body);
  const { data: { sport, homeTeam, awayTeam, startTime, endTime ,homeScore, awayScore
   } } = parsed;
  if (!parsed.success) {
    return res.status(400).json({ errors: parsed.error.errors });
  }
  try {
    // Logic to create a new match in the database
    const [event] = await db.insert(matches).values({...parsed.data ,
      startTime: new Date(startTime),
      endTime: new Date(endTime),
      homeScore: homeScore || 0,
      awayScore: awayScore || 0,
      status: getMatchStatus(startTime, endTime)

    }).returning();
   if(res.app.locals.broadcastMatchCreated) {
    res.app.locals.broadcastMatchCreated(event);
   }
    res.status(201).json({ message: "Match created successfully" , data: event });
  }
  catch (error) {
    res.status(500).json({ error: "Internal server error" , details:JSON.stringify(error.message)});
  }
});
