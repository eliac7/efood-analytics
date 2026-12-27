import express from "express";
import type { Router } from "express";

import login, { createLoginRouter } from "./api/login.js";
import orders, { createOrdersRouter } from "./api/orders.js";
import health from "./api/health.js";
import debug, { createDebugRouter } from "./api/debug.js";
import type { ApiRouterOptions } from "../types.js";

export function createApiRouter({
  loginRouter = login,
  ordersRouter = orders,
  debugRouter = debug,
}: ApiRouterOptions = {}): Router {
  const router = express.Router();

  router.use("/login", loginRouter);
  router.use("/orders", ordersRouter);
  router.use("/health", health);
  router.use("/debug", debugRouter);

  return router;
}

const router = createApiRouter();

export default router;
