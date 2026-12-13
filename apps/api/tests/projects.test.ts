import request from "supertest";
import { describe, expect, it, vi } from "vitest";
import { createApp } from "../src/index.ts";
import { projectSchema } from "../src/schemas.ts";

describe("public project API", () => {
  const app = createApp();

  it("serves a cacheable catalogue of valid public project records", async () => {
    const response = await request(app)
      .get("/v1/projects")
      .expect(200)
      .expect("Content-Type", /json/);
    expect(response.body.projects).toHaveLength(3);
    for (const project of response.body.projects)
      expect(projectSchema.safeParse(project).success).toBe(true);
    expect(response.headers["cache-control"]).toContain("s-maxage");
    expect(response.headers["x-content-type-options"]).toBe("nosniff");
    expect(response.headers["x-powered-by"]).toBeUndefined();
    expect(response.headers["access-control-allow-origin"]).toBeUndefined();
  });

  it("filters by category and returns the same public record by slug", async () => {
    const list = await request(app)
      .get("/v1/projects?category=infrastructure")
      .expect(200);
    expect(list.body.projects).toHaveLength(1);
    const project = await request(app)
      .get("/v1/projects/infrastructure-security-homelab")
      .expect(200);
    expect(project.body).toEqual({ project: list.body.projects[0] });
    await request(app).head("/v1/projects").expect(200);
  });

  it.each([
    "?category=missing",
    "?category=software&category=learning",
    "?unknown=yes",
  ])("rejects invalid query %s", async (query) => {
    const response = await request(app).get(`/v1/projects${query}`).expect(400);
    expect(response.body.error.code).toBe("invalid_query");
    expect(response.headers["cache-control"]).toBe("no-store");
  });

  it("distinguishes invalid slugs from missing records and routes", async () => {
    await request(app).get("/v1/projects/INVALID").expect(400);
    await request(app)
      .get("/v1/projects/infrastructure-security-homelab?unknown=yes")
      .expect(400);
    await request(app).get("/v1/projects/missing").expect(404);
    await request(app).get("/missing").expect(404);
    await request(app).get("/v1/projects/%FF").expect(400);
  });

  it("exposes no write methods or request body parser", async () => {
    await request(app)
      .post("/v1/projects")
      .set("Content-Type", "application/json")
      .send("{")
      .expect(405)
      .expect("Allow", "GET, HEAD");
    await request(app)
      .get("/v1/projects")
      .set("Content-Type", "application/json")
      .send("{")
      .expect(400);
    await request(app)
      .get("/v1/projects")
      .set("Content-Type", "text/plain")
      .send("x".repeat(1025))
      .expect(413);
  });

  it("describes the catalogue and rejects health query parameters", async () => {
    const response = await request(app).get("/").expect(200);
    expect(response.body).toEqual({
      service: "Portfolio project catalogue",
      catalogue: "/v1/projects",
    });
    await request(app).get("/health?extra=1").expect(400);
  });

  it("reports health without exposing environment details", async () => {
    const response = await request(app).get("/health").expect(200);
    expect(response.body).toEqual({ status: "ok" });
    expect(response.headers["cache-control"]).toBe("no-store");
  });

  it("logs an unexpected failure and sends a generic error", async () => {
    const reportError = vi.fn();
    const error = new Error("internal details");
    const response = await request(
      createApp({
        getProjects: () => {
          throw error;
        },
        reportError,
      }),
    )
      .get("/v1/projects")
      .expect(500);
    expect(response.body.error.code).toBe("internal_error");
    expect(JSON.stringify(response.body)).not.toContain(error.message);
    expect(reportError).toHaveBeenCalledWith(error);
  });
});

it("resolves details from the same injected catalogue as the list", async () => {
  const app = createApp({ getProjects: () => [] });
  await request(app).get("/v1/projects").expect(200, { projects: [] });
  await request(app)
    .get("/v1/projects/infrastructure-security-homelab")
    .expect(404);
});
