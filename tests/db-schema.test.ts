import { readFileSync } from "fs";
import { resolve } from "path";
import { describe, expect, it } from "vitest";

const schemaSql = readFileSync(resolve(__dirname, "../db/schema.sql"), "utf8");

describe("PostGIS schema.sql guardrails", () => {
  it("enables PostGIS extension and uses SRID 4326 exclusively", () => {
    expect(schemaSql).toContain("CREATE EXTENSION IF NOT EXISTS postgis;");
    expect(schemaSql).toContain("geometry(LineString, 4326)");
    expect(schemaSql).toContain("geometry(LineStringZ, 4326)");
    expect(schemaSql).toContain("geometry(Point, 4326)");
    expect(schemaSql).toContain("CHECK (crs = 'EPSG:4326')");
  });

  it("defines all 6 core domain tables", () => {
    const requiredTables = [
      "CREATE TABLE trails",
      "CREATE TABLE stages",
      "CREATE TABLE pois",
      "CREATE TABLE lodging",
      "CREATE TABLE permits_and_alerts",
      "CREATE TABLE bilingual_cards",
    ];
    for (const tableStmt of requiredTables) {
      expect(schemaSql).toContain(tableStmt);
    }
  });

  it("enforces database-level publish safety guard against wild and closed routes", () => {
    expect(schemaSql).toContain("CONSTRAINT trails_publish_safety_guard");
    expect(schemaSql).toContain("CREATE VIEW published_trails");
    expect(schemaSql).toContain("'wild_unrestored'");
    expect(schemaSql).toContain("'closed_permanent'");
  });
});
