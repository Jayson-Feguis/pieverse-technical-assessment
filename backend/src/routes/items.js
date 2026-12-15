const express = require("express");
const fs = require("fs/promises");
const path = require("path");
const router = express.Router();
const { readData, writeData } = require("../utils/file");
const DATA_PATH = path.join(__dirname, "../../../data/items.json");

// GET /api/items
router.get("/", async (req, res, next) => {
  try {
    const data = await readData(DATA_PATH);
    const { page, q } = req.query;

    const limit = Math.max(1, parseInt(req.query.limit, 10) || 10);

    let results = data;

    // Search
    if (q) {
      results = results.filter((item) =>
        item.name.toLowerCase().includes(q.toLowerCase()),
      );
    }

    // Calculate pagination
    const totalItems = results.length;
    const totalPages = Math.ceil(totalItems / limit);
    const currentPage = Math.min(page || 1, Math.max(totalPages, 1));

    const startIndex = (currentPage - 1) * limit;
    const endIndex = startIndex + limit;

    const paginatedResults = results.slice(startIndex, endIndex);

    res.json({
      data: paginatedResults,
      pagination: {
        page: currentPage,
        limit,
        totalItems,
        totalPages,
        hasNextPage: currentPage < totalPages,
        hasPreviousPage: currentPage > 1,
        nextPage: currentPage < totalPages ? currentPage + 1 : null,
        previousPage: currentPage > 1 ? currentPage - 1 : null,
      },
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/items/:id
router.get("/:id", async (req, res, next) => {
  try {
    const data = await readData(DATA_PATH);
    const item = data.find((i) => i.id === parseInt(req.params.id));
    if (!item) {
      const err = new Error("Item not found");
      err.status = 404;
      throw err;
    }
    res.json(item);
  } catch (err) {
    next(err);
  }
});

// POST /api/items
router.post("/", async (req, res, next) => {
  try {
    // TODO: Validate payload (intentional omission)
    const item = req.body;
    const data = await readData(DATA_PATH);
    item.id = Date.now();
    data.push(item);

    await writeData(DATA_PATH, data);

    res.status(201).json(item);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
