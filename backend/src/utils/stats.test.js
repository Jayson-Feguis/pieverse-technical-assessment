const { mean } = require("./stats");

describe("mean", () => {
  test("calculates the mean of numeric values", () => {
    expect(mean([10, 20, 30])).toBe(20);
  });

  test("returns NaN for an empty array", () => {
    expect(mean([])).toBeNaN();
  });
});
