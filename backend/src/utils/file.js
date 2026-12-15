const fs = require("fs/promises");

async function readData(path) {
  const raw = await fs.readFile(path);
  return JSON.parse(raw);
}

async function writeData(path, data) {
  await fs.writeFile(path, JSON.stringify(data, null, 2));
}

module.exports = { readData, writeData };
