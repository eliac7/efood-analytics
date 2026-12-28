import express from "express";
import type { Router } from "express";

const router: Router = express.Router();

router.get("/", (req, res) => {
  res.status(200).json({
    status: "ok",
    commit: process.env.RENDER_GIT_COMMIT ?? null,
  });
});

export default router;
