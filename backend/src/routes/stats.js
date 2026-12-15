const express = require("express");
const fs = require("fs");
const path = require("path");
const router = express.Router();
const { readData } = require("../utils/file");
const DATA_PATH = path.join(__dirname, "../../../data/items.json");

const CACHE_TTL = 60 * 1000; // 1 minute

let STATS_CACHE = null;

// GET /api/stats
router.get("/", async (req, res, next) => {
  try {
    if (STATS_CACHE && Date.now() < STATS_CACHE.expiry) {
      return res.json(STATS_CACHE.data);
    }

    const items = await readData(DATA_PATH);

    const stats = {
      total: items.length,
      averagePrice:
        items.length > 0
          ? items.reduce((acc, cur) => acc + cur.price, 0) / items.length
          : 0,
    };

    STATS_CACHE = {
      data: stats,
      expiry: Date.now() + CACHE_TTL,
    };

    return res.json(stats);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
