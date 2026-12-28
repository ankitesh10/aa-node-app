import { Router } from "express";
import adminRouter from "./admin.ts";
import botRouter from "./bot.ts";
import chatSessionRouter from "./chat-session.ts";
import healthRouter from "./health.ts";

const router = Router();

router.get("/", (req, res) => {
  console.log(req.ip);
  console.log(req.ips);
  res.status(200).json({ message: "hello" });
});

router.use(adminRouter);
router.use(botRouter);
router.use(healthRouter);
router.use(chatSessionRouter);

export default router;
