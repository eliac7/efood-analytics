import express from "express";
import type { Request, Response, Router } from "express";
import { timingSafeEqual } from "node:crypto";
import { listProbeCaseIds, runEfoodProbe } from "../../services/efoodProbe.js";
import type { ProbeReport } from "../../services/efoodProbe.js";

export interface DebugRouterOptions {
  runProbe?: (options?: { only?: string[] }) => Promise<ProbeReport>;
}

/**
 * The probe only exists while PROBE_TOKEN is set; without it the route is a
 * plain 404 so the deployed app never exposes a diagnostic surface by accident.
 */
function isConfigured(): boolean {
  return Boolean(process.env.PROBE_TOKEN);
}

function tokenMatches(req: Request): boolean {
  const expected = process.env.PROBE_TOKEN;
  if (!expected) return false;

  const header = req.get("x-probe-token");
  const query = typeof req.query.token === "string" ? req.query.token : "";
  const provided = header ?? query;
  const providedBuffer = Buffer.from(provided);
  const expectedBuffer = Buffer.from(expected);

  return providedBuffer.length === expectedBuffer.length && timingSafeEqual(providedBuffer, expectedBuffer);
}

function notFound(res: Response): Response {
  return res.status(404).json({ message: "Endpoint not found" });
}

/** Returns [] when no filter was given, null when the filter is invalid. */
function parseCaseFilter(value: unknown): string[] | null {
  if (value === undefined) return [];

  const parts = Array.isArray(value)
    ? value
    : typeof value === "string"
      ? value.split(",")
      : null;
  if (!parts) return null;

  const ids = parts.map((part) => part.trim()).filter(Boolean);
  const known = listProbeCaseIds();
  if (ids.some((id) => !known.includes(id))) return null;
  return ids;
}

export function createDebugRouter({ runProbe = runEfoodProbe }: DebugRouterOptions = {}): Router {
  const router = express.Router();

  router.get("/efood-probe", async (req: Request, res: Response) => {
    if (!isConfigured() || !tokenMatches(req)) return notFound(res);

    const only = parseCaseFilter(req.query.cases);
    if (!only) {
      return res.status(400).json({
        message: "Unknown case id in ?cases=",
        valid: listProbeCaseIds(),
      });
    }

    try {
      const report = await runProbe({ only: only.length ? only : undefined });
      res.setHeader("Cache-Control", "no-store");
      return res.status(200).json(report);
    } catch (err) {
      console.error("[probe] run failed", err instanceof Error ? err.message : err);
      return res.status(500).json({ message: "Probe run failed" });
    }
  });

  return router;
}

const router = createDebugRouter();
export default router;
