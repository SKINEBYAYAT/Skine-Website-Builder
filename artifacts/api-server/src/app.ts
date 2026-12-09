import express, { type Express } from "express";
import cors from "cors";
import pinoHttp from "pino-http";
import router from "./routes";
import { logger } from "./lib/logger";
import { requireAdminMutation } from "./middlewares/admin-mutation";

const app: Express = express();

app.use(
  pinoHttp({
    logger,
    serializers: {
      req(req) {
        return {
          id: req.id,
          method: req.method,
          url: req.url?.split("?")[0],
        };
      },
      res(res) {
        return {
          statusCode: res.statusCode,
        };
      },
    },
  }),
);
// CORS_ORIGIN: comma-separated list of allowed origins (e.g. your Vercel URL).
// If not set, all origins are allowed (fine for development; set it on Render).
const rawCorsOrigin = process.env.CORS_ORIGIN;
const corsOrigin: string | string[] | boolean = rawCorsOrigin
  ? rawCorsOrigin.split(",").map((s) => s.trim()).filter(Boolean)
  : process.env.NODE_ENV === "development"
    ? true
    : [];

app.use(cors({ origin: corsOrigin, credentials: true }));
app.use(express.json({ limit: "100kb" }));
app.use(express.urlencoded({ extended: true, limit: "100kb" }));

// Legacy content-management routes are public-read only. Every write is denied
// unless a verified Supabase session belongs to an explicitly allowlisted admin.
app.use("/api", requireAdminMutation, router);

export default app;
