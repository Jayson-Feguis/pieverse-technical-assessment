const express = require("express");
const request = require("supertest");

jest.mock("../utils/file", () => ({
  readData: jest.fn(),
}));

function createApp(statsRouter) {
  const app = express();
  app.use("/api/stats", statsRouter);
  return app;
}

describe("stats route", () => {
  beforeEach(() => {
    jest.resetModules();
    jest.clearAllMocks();
  });

  test("returns aggregate statistics", async () => {
    const { readData } = require("../utils/file");
    readData.mockResolvedValue([
      { id: 1, price: 100 },
      { id: 2, price: 300 },
    ]);
    const statsRouter = require("./stats");

    const response = await request(createApp(statsRouter)).get("/api/stats");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ total: 2, averagePrice: 200 });
  });

  test("returns cached statistics without reading the file again", async () => {
    const { readData } = require("../utils/file");
    readData.mockResolvedValue([{ id: 1, price: 100 }]);
    const statsRouter = require("./stats");
    const app = createApp(statsRouter);

    await request(app).get("/api/stats");
    const response = await request(app).get("/api/stats");

    expect(response.status).toBe(200);
    expect(readData).toHaveBeenCalledTimes(1);
  });
});
