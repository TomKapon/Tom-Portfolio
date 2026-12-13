import express from "express";
import type { ErrorRequestHandler, RequestHandler, Response } from "express";
import helmet from "helmet";
import { getProjects } from "@portfolio/content";
import { catalogueQuery, emptyQuery, slugSchema } from "./schemas.ts";

interface AppDependencies {
  getProjects?: typeof getProjects;
  reportError?: (error: unknown) => void;
}

function sendError(
  response: Response,
  status: number,
  code: string,
  message: string,
) {
  response
    .set("Cache-Control", "no-store")
    .status(status)
    .json({ error: { code, message } });
}

const readOnly: RequestHandler = (request, response, next) => {
  if (request.method !== "GET" && request.method !== "HEAD") {
    response.set("Allow", "GET, HEAD");
    sendError(
      response,
      405,
      "method_not_allowed",
      "Only GET and HEAD are supported.",
    );
    return;
  }
  // Reject bodies before any parser allocates memory. Chunked bodies are also unsupported.
  const length = Number(request.get("content-length") ?? 0);
  if (length > 1024) {
    sendError(response, 413, "body_too_large", "Request body is too large.");
    return;
  }
  if (length > 0 || request.get("transfer-encoding")) {
    sendError(
      response,
      400,
      "unexpected_body",
      "This endpoint accepts no request body.",
    );
    return;
  }
  next();
};

export function createApp({
  getProjects: listProjects = getProjects,
  reportError = (error) =>
    console.error(
      JSON.stringify({
        event: "project_api_error",
        type: error instanceof Error ? error.name : "UnknownError",
      }),
    ),
}: AppDependencies = {}) {
  const app = express();
  app.disable("x-powered-by");
  app.use(
    helmet({
      contentSecurityPolicy: {
        useDefaults: false,
        directives: {
          defaultSrc: ["'none'"],
          frameAncestors: ["'none'"],
          baseUri: ["'none'"],
        },
      },
      crossOriginEmbedderPolicy: { policy: "require-corp" },
      strictTransportSecurity:
        process.env.NODE_ENV === "production" ? undefined : false,
    }),
  );

  app
    .route("/")
    .all(readOnly)
    .get((_request, response) => {
      response.set("Cache-Control", "no-store").json({
        service: "Portfolio project catalogue",
        catalogue: "/v1/projects",
      });
    });

  app
    .route("/health")
    .all(readOnly)
    .get((request, response) => {
      if (!emptyQuery.safeParse(request.query).success) {
        sendError(
          response,
          400,
          "invalid_query",
          "This endpoint accepts no query parameters.",
        );
        return;
      }
      response.set("Cache-Control", "no-store").json({ status: "ok" });
    });

  const publicCache =
    "public, max-age=60, s-maxage=300, stale-while-revalidate=600";
  app
    .route("/v1/projects")
    .all(readOnly)
    .get((request, response) => {
      const query = catalogueQuery.safeParse(request.query);
      if (!query.success) {
        sendError(
          response,
          400,
          "invalid_query",
          "The optional category must be infrastructure, software or learning.",
        );
        return;
      }
      response
        .set("Cache-Control", publicCache)
        .json({ projects: listProjects(query.data.category) });
    });

  app
    .route("/v1/projects/:slug")
    .all(readOnly)
    .get((request, response) => {
      if (!emptyQuery.safeParse(request.query).success) {
        sendError(
          response,
          400,
          "invalid_query",
          "This endpoint accepts no query parameters.",
        );
        return;
      }
      const slug = slugSchema.safeParse(request.params.slug);
      if (!slug.success) {
        sendError(
          response,
          400,
          "invalid_slug",
          "Supply a valid project slug.",
        );
        return;
      }
      const project = listProjects().find((item) => item.slug === slug.data);
      if (!project) {
        sendError(response, 404, "not_found", "Project not found.");
        return;
      }
      response.set("Cache-Control", publicCache).json({ project });
    });

  app.use((_request, response) =>
    sendError(response, 404, "not_found", "Resource not found."),
  );
  const handleError: ErrorRequestHandler = (
    error: unknown,
    _request,
    response,
    next,
  ) => {
    if (response.headersSent) {
      next(error);
      return;
    }
    if (error instanceof URIError) {
      sendError(response, 400, "invalid_path", "The request path is invalid.");
      return;
    }
    reportError(error);
    sendError(
      response,
      500,
      "internal_error",
      "The request could not be completed.",
    );
  };
  app.use(handleError);
  return app;
}

export default createApp();
