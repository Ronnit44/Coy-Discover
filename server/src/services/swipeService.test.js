import { afterEach, beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createApp } from "../app.js";
import { closeDatabase, createDatabase } from "../database/database.js";

describe("discovery API", () => {
  let db;
  let app;
  let temporaryDirectory;

  beforeEach(() => {
    db = createDatabase(":memory:");
    app = createApp(db);
  });

  afterEach(() => {
    closeDatabase(db);
    if (temporaryDirectory) {
      fs.rmSync(temporaryDirectory, { recursive: true, force: true });
      temporaryDirectory = undefined;
    }
  });

  it("returns available profiles using only public fields", async () => {
    const response = await request(app).get("/feed").expect(200);
    expect(response.body).toHaveLength(32);
    expect(response.body[0]).toMatchObject({
      id: 1,
      name: "Aarav",
      interests: expect.any(Array)
    });
    expect(response.body[0]).not.toHaveProperty("likedYou");
    expect(response.body[0]).not.toHaveProperty("liked_you");
    expect(response.body[0]).not.toHaveProperty("incomingLike");
  });

  it("excludes profiles after either a like or a pass", async () => {
    await request(app).post("/swipe").send({ profileId: 2, action: "like" }).expect(200);
    await request(app).post("/swipe").send({ profileId: 3, action: "pass" }).expect(200);
    const response = await request(app).get("/feed").expect(200);
    expect(response.body.map((profile) => profile.id)).not.toContain(2);
    expect(response.body.map((profile) => profile.id)).not.toContain(3);
  });

  it.each(["like", "pass"])("records a %s successfully", async (action) => {
    const response = await request(app)
      .post("/swipe")
      .send({ profileId: 2, action })
      .expect(200);
    expect(response.body).toEqual({ success: true, matched: false });
    expect(db.prepare("SELECT action FROM swipes WHERE profile_id = 2").get().action).toBe(action);
  });

  it("rejects duplicate swipes", async () => {
    await request(app).post("/swipe").send({ profileId: 2, action: "pass" }).expect(200);
    await request(app)
      .post("/swipe")
      .send({ profileId: 2, action: "like" })
      .expect(409);
  });

  it("rejects invalid actions and malformed requests", async () => {
    await request(app).post("/swipe").send({ profileId: 2, action: "super-like" }).expect(400);
    await request(app).post("/swipe").send({ action: "like" }).expect(400);
    await request(app).post("/swipe").send({ profileId: 2 }).expect(400);
    await request(app).post("/swipe").send({ profileId: 9999, action: "like" }).expect(404);
  });

  it("creates and returns a mutual match only after a like", async () => {
    const swipe = await request(app)
      .post("/swipe")
      .send({ profileId: 1, action: "like" })
      .expect(200);
    expect(swipe.body.matched).toBe(true);
    expect(swipe.body.match.profile).toMatchObject({ id: 1, name: "Aarav" });

    const matches = await request(app).get("/matches").expect(200);
    expect(matches.body).toHaveLength(1);
    expect(matches.body[0].profile.id).toBe(1);
  });

  it("does not create or reveal a one-sided incoming like", async () => {
    const swipe = await request(app)
      .post("/swipe")
      .send({ profileId: 4, action: "pass" })
      .expect(200);
    expect(swipe.body).toEqual({ success: true, matched: false });
    expect((await request(app).get("/matches").expect(200)).body).toEqual([]);
    expect((await request(app).get("/feed").expect(200)).body[0]).toHaveProperty("id", 1);
    const profile = (await request(app).get("/feed").expect(200)).body[3];
    expect(profile.id).toBe(5);
    expect(Object.keys(profile)).not.toContain("likedYou");
  });

  it("returns only confirmed matches when other likes are one-sided", async () => {
    await request(app).post("/swipe").send({ profileId: 1, action: "like" }).expect(200);
    await request(app).post("/swipe").send({ profileId: 2, action: "like" }).expect(200);

    const matches = await request(app).get("/matches").expect(200);
    expect(matches.body).toHaveLength(1);
    expect(matches.body[0].profile.id).toBe(1);
  });

  it("never creates a match for a pass, even when the profile liked first", async () => {
    const response = await request(app)
      .post("/swipe")
      .send({ profileId: 1, action: "pass" })
      .expect(200);
    expect(response.body).toEqual({ success: true, matched: false });
    expect((await request(app).get("/matches").expect(200)).body).toEqual([]);
  });

  it("persists swipes and matches after closing and reopening the database", async () => {
    temporaryDirectory = fs.mkdtempSync(path.join(os.tmpdir(), "coy-discover-"));
    const filename = path.join(temporaryDirectory, "test.sqlite");
    closeDatabase(db);
    db = createDatabase(filename);
    app = createApp(db);

    await request(app).post("/swipe").send({ profileId: 1, action: "like" }).expect(200);
    await request(app).post("/swipe").send({ profileId: 2, action: "pass" }).expect(200);
    closeDatabase(db);
    db = createDatabase(filename);
    app = createApp(db);

    const feed = await request(app).get("/feed").expect(200);
    expect(feed.body.map((profile) => profile.id)).not.toContain(1);
    expect(feed.body.map((profile) => profile.id)).not.toContain(2);
    expect((await request(app).get("/matches").expect(200)).body[0].profile.id).toBe(1);
  });
});
