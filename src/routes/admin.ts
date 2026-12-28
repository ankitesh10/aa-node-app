import { Router } from "express";
import z from "zod";
import {
  getChatSessionWithMessages,
  listChatSessions,
} from "../lib/api/admin-chat.ts";

const adminRouter = Router();

const listQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(25),
  offset: z.coerce.number().int().min(0).default(0),
  hideEmpty: z.stringbool().default(false),
});

// TODO: these routes are unauthenticated and expose every visitor's chat.
// Add auth before deploying them.
adminRouter.get("/admin/sessions", async (req, res) => {
  const query = listQuerySchema.safeParse(req.query);

  if (!query.success) {
    return res.status(400).json({ error: "Invalid limit, offset or hideEmpty" });
  }

  try {
    res.status(200).json(await listChatSessions(query.data));
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Could not load chat sessions" });
  }
});

adminRouter.get("/admin/sessions/:sessionId", async (req, res) => {
  try {
    const result = await getChatSessionWithMessages(req.params.sessionId);

    if (!result) {
      return res.status(404).json({ error: "Chat session not found" });
    }

    res.status(200).json(result);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Could not load chat messages" });
  }
});

export default adminRouter;
