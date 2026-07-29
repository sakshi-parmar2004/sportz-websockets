import arcjet, { shield, detectBot, slidingWindow } from "@arcjet/node";
import { isSpoofedBot } from "@arcjet/inspect";


const arcjet_key = process.env.ARCJET_KEY;
const arcjet_mode= process.env.arcjetmode === "DRY_RUN" ? "DRY_RUN" : "LIVE";

if(!arcjet_key) {
    throw new Error("ARCJET_KEY is not defined in the environment variables.");
}


console.log(`Arcjet mode: ${arcjet_mode}`); 
console.log(`Arcjet key: ${arcjet_key ? "Defined" : "Not defined"}`);



export const httpArcjet = arcjet_key ?arcjet({
  // Get your site key from https://app.arcjet.com and set it as an environment
  // variable rather than hard coding.
  key: process.env.ARCJET_KEY,
  rules: [
    // Shield protects your app from common attacks e.g. SQL injection
    shield({ mode: arcjet_mode }),
    // Create a bot detection rule
    detectBot({
      mode: arcjet_mode, // Blocks requests. Use "DRY_RUN" to log only
      // Block all bots except the following
      allow: [
        "CATEGORY:SEARCH_ENGINE",
        "CATEGORY:PREVIEW", // Google, Bing, etc
        // Uncomment to allow these other common bot categories
        // See the full list at https://arcjet.com/bot-list
        //"CATEGORY:MONITOR", // Uptime monitoring services
        //"CATEGORY:PREVIEW", // Link previews e.g. Slack, Discord
      ],

    }),
    slidingWindow({
        mode: arcjet_mode, // Blocks requests. Use "DRY_RUN" to log only
        interval: "10s", // 60 seconds
        max: 50, // 10 requests per window    
    })
    ],
}):null;

export const wsarcjet = arcjet_key?arcjet({
  key: process.env.ARCJET_KEY,
  rules: [
      shield({ mode: arcjet_mode }),
      detectBot({
        mode: arcjet_mode, // Blocks requests. Use "DRY_RUN" to log only
        // Block all bots except the following
        allow: [
          "CATEGORY:SEARCH_ENGINE",
          "CATEGORY:PREVIEW", // Google, Bing, etc
            // Uncomment to allow these other common bot categories
            // See the full list at https://arcjet.com/bot-list
            //"CATEGORY:MONITOR", // Uptime monitoring services
            //"CATEGORY:PREVIEW", // Link previews e.g. Slack, Discord
        ],
      }),
    slidingWindow({
      mode: arcjet_mode,
      interval: "2s",
      max: 5
    })
  ]
}):null;

export const securityMiddleware = (req, res, next) => {

    return async (req, res, next) => {
        if (!httpArcjet) {
            return next();
        }
        try {
            const decision= await httpArcjet.protect(req);

            if(decision.isDenied()) {
                if(decision.reason.isRateLimit) {
                    return res.status(429).json({ error: "Too many requests. Please try again later." });
                }
                return res.status(403).json({ error: "Access denied by Arcjet security rules." });
            }

        }
        catch (error) {
            console.error("Error in Arcjet middleware:", error);
            return res.status(500).json({ error: "Service unavailable error" });
        }

        next();

    }
}