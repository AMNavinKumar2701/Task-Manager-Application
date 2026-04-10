/**
 * Task API tests — Mongoose model is mocked (no real DB needed).
 */

// Mock mongoose BEFORE requiring app
jest.mock("mongoose", () => {
  const actual = jest.requireActual("mongoose");
  return {
    ...actual,
    connect: jest.fn().mockResolvedValue(true),
    connection: { readyState: 1, collections: {}, host: "mock" },
    model: actual.model.bind(actual),
    Schema: actual.Schema,
    Types: actual.Types,
  };
});

const mongoose = require("mongoose");

// Mock Task model static methods
jest.mock("../models/Task", () => ({
  find:               jest.fn(),
  findById:           jest.fn(),
  create:             jest.fn(),
  findByIdAndUpdate:  jest.fn(),
  findByIdAndDelete:  jest.fn(),
}));

const request = require("supertest");
const app     = require("../app");
const Task    = require("../models/Task");

// Helpers
const validId   = () => new mongoose.Types.ObjectId().toString();
const unknownId = new mongoose.Types.ObjectId().toString();
const badId     = "not-an-objectid";

const mockTask = (overrides = {}) => ({
  id:          validId(),
  title:       "Test task",
  description: "",
  completed:   false,
  createdAt:   new Date().toISOString(),
  updatedAt:   new Date().toISOString(),
  ...overrides,
});

// chainable .sort()
const withSort = (result) => ({ sort: jest.fn().mockResolvedValue(result) });

beforeEach(() => jest.clearAllMocks());

// ── GET /tasks ───────────────────────────────────────────────
describe("GET /tasks", () => {
  it("returns empty array", async () => {
    Task.find.mockReturnValue(withSort([]));
    const res = await request(app).get("/tasks");
    expect(res.status).toBe(200);
    expect(res.body.data).toEqual([]);
    expect(res.body.count).toBe(0);
  });

  it("returns all tasks", async () => {
    Task.find.mockReturnValue(withSort([mockTask({ title: "A" }), mockTask({ title: "B" })]));
    const res = await request(app).get("/tasks");
    expect(res.status).toBe(200);
    expect(res.body.count).toBe(2);
  });

  it("passes completed filter to query", async () => {
    Task.find.mockReturnValue(withSort([mockTask({ completed: true })]));
    const res = await request(app).get("/tasks?filter=completed");
    expect(res.status).toBe(200);
    expect(Task.find).toHaveBeenCalledWith({ completed: true });
  });

  it("passes incomplete filter to query", async () => {
    Task.find.mockReturnValue(withSort([]));
    await request(app).get("/tasks?filter=incomplete");
    expect(Task.find).toHaveBeenCalledWith({ completed: false });
  });
});

// ── GET /tasks/:id ───────────────────────────────────────────
describe("GET /tasks/:id", () => {
  it("returns task by id", async () => {
    Task.findById.mockResolvedValue(mockTask({ title: "Found" }));
    const res = await request(app).get(`/tasks/${validId()}`);
    expect(res.status).toBe(200);
    expect(res.body.data.title).toBe("Found");
  });

  it("returns 404 for unknown id", async () => {
    Task.findById.mockResolvedValue(null);
    const res = await request(app).get(`/tasks/${unknownId}`);
    expect(res.status).toBe(404);
  });

  it("returns 400 for invalid ObjectId", async () => {
    Task.findById.mockRejectedValue(
      Object.assign(new Error("Cast error"), { name: "CastError", kind: "ObjectId" })
    );
    const res = await request(app).get(`/tasks/${badId}`);
    expect(res.status).toBe(400);
  });
});

// ── POST /tasks ──────────────────────────────────────────────
describe("POST /tasks", () => {
  it("creates task with title only", async () => {
    Task.create.mockResolvedValue(mockTask({ title: "New task" }));
    const res = await request(app).post("/tasks").send({ title: "New task" });
    expect(res.status).toBe(201);
    expect(res.body.data.title).toBe("New task");
    expect(res.body.data.completed).toBe(false);
  });

  it("creates task with description", async () => {
    Task.create.mockResolvedValue(mockTask({ title: "T", description: "Details" }));
    const res = await request(app).post("/tasks").send({ title: "T", description: "Details" });
    expect(res.status).toBe(201);
    expect(res.body.data.description).toBe("Details");
  });

  it("rejects missing title", async () => {
    const res = await request(app).post("/tasks").send({});
    expect(res.status).toBe(400);
    expect(res.body.error).toBe("Validation failed");
  });

  it("rejects empty title", async () => {
    const res = await request(app).post("/tasks").send({ title: "   " });
    expect(res.status).toBe(400);
  });

  it("rejects title over 200 chars", async () => {
    const res = await request(app).post("/tasks").send({ title: "x".repeat(201) });
    expect(res.status).toBe(400);
  });
});

// ── PATCH /tasks/:id ─────────────────────────────────────────
describe("PATCH /tasks/:id", () => {
  it("marks task as completed", async () => {
    Task.findByIdAndUpdate.mockResolvedValue(mockTask({ completed: true }));
    const res = await request(app).patch(`/tasks/${validId()}`).send({ completed: true });
    expect(res.status).toBe(200);
    expect(res.body.data.completed).toBe(true);
  });

  it("marks task as incomplete", async () => {
    Task.findByIdAndUpdate.mockResolvedValue(mockTask({ completed: false }));
    const res = await request(app).patch(`/tasks/${validId()}`).send({ completed: false });
    expect(res.status).toBe(200);
    expect(res.body.data.completed).toBe(false);
  });

  it("updates task title", async () => {
    Task.findByIdAndUpdate.mockResolvedValue(mockTask({ title: "Updated" }));
    const res = await request(app).patch(`/tasks/${validId()}`).send({ title: "Updated" });
    expect(res.status).toBe(200);
    expect(res.body.data.title).toBe("Updated");
  });

  it("updates description", async () => {
    Task.findByIdAndUpdate.mockResolvedValue(mockTask({ description: "New desc" }));
    const res = await request(app).patch(`/tasks/${validId()}`).send({ description: "New desc" });
    expect(res.status).toBe(200);
  });

  it("returns 404 for unknown id", async () => {
    Task.findByIdAndUpdate.mockResolvedValue(null);
    const res = await request(app).patch(`/tasks/${unknownId}`).send({ completed: true });
    expect(res.status).toBe(404);
  });

  it("rejects empty body", async () => {
    const res = await request(app).patch(`/tasks/${validId()}`).send({});
    expect(res.status).toBe(400);
  });

  it("rejects non-boolean completed", async () => {
    const res = await request(app).patch(`/tasks/${validId()}`).send({ completed: "yes" });
    expect(res.status).toBe(400);
  });
});

// ── DELETE /tasks/:id ────────────────────────────────────────
describe("DELETE /tasks/:id", () => {
  it("deletes an existing task", async () => {
    Task.findByIdAndDelete.mockResolvedValue(mockTask());
    const res = await request(app).delete(`/tasks/${validId()}`);
    expect(res.status).toBe(200);
    expect(res.body.message).toMatch(/deleted/i);
  });

  it("returns 404 for unknown id", async () => {
    Task.findByIdAndDelete.mockResolvedValue(null);
    const res = await request(app).delete(`/tasks/${unknownId}`);
    expect(res.status).toBe(404);
  });
});

// ── Health ────────────────────────────────────────────────────
describe("GET /health", () => {
  it("returns ok with db connected", async () => {
    const res = await request(app).get("/health");
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ok");
    expect(res.body.db).toBe("connected");
  });
});
