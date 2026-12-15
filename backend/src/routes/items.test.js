const express = require("express");
const request = require("supertest");

jest.mock("../utils/file", () => ({
  readData: jest.fn(),
  writeData: jest.fn(),
}));

const itemsRouter = require("./items");
const { readData, writeData } = require("../utils/file");

function createApp() {
  const app = express();
  app.use(express.json());
  app.use("/api/items", itemsRouter);
  app.use((err, req, res, next) => {
    res.status(err.status || 500).json({ error: err.message });
  });
  return app;
}

describe("items routes", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("searches and paginates items", async () => {
    readData.mockResolvedValue([
      { id: 1, name: "Laptop" },
      { id: 2, name: "Headphones" },
      { id: 3, name: "Laptop Stand" },
    ]);

    const response = await request(createApp())
      .get("/api/items")
      .query({ q: "laptop", page: 1, limit: 1 });

    expect(response.status).toBe(200);
    expect(response.body.data).toEqual([{ id: 1, name: "Laptop" }]);
    expect(response.body.pagination).toMatchObject({
      page: 1,
      limit: 1,
      totalItems: 2,
      totalPages: 2,
      hasNextPage: true,
    });
  });

  test("returns 404 for an unknown item", async () => {
    readData.mockResolvedValue([{ id: 1, name: "Laptop" }]);

    const response = await request(createApp()).get("/api/items/99");

    expect(response.status).toBe(404);
    expect(response.body.error).toBe("Item not found");
  });

  test("creates an item and persists the updated list", async () => {
    readData.mockResolvedValue([{ id: 1, name: "Laptop" }]);
    writeData.mockResolvedValue();

    const response = await request(createApp())
      .post("/api/items")
      .send({ name: "Monitor", price: 500 });

    expect(response.status).toBe(201);
    expect(response.body).toMatchObject({ name: "Monitor", price: 500 });
    expect(response.body.id).toEqual(expect.any(Number));
    expect(writeData).toHaveBeenCalledWith(
      expect.any(String),
      expect.arrayContaining([
        { id: 1, name: "Laptop" },
        expect.objectContaining({ name: "Monitor", price: 500 }),
      ]),
    );
  });
});
