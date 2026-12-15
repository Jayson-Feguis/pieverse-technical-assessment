import React from "react";
import { act, render, screen } from "@testing-library/react";
import { DataProvider, useData } from "./DataContext";

function Consumer() {
  const { items, itemsPagination, fetchItems } = useData();
  return (
    <div>
      <button
        onClick={() =>
          fetchItems(new AbortController().signal, "lap", 2, 5)
        }
      >
        Fetch
      </button>
      <span data-testid="items">{items.map((item) => item.name).join(",")}</span>
      <span data-testid="page">{itemsPagination?.page}</span>
    </div>
  );
}

describe("DataProvider", () => {
  test("fetches items and updates provider state", async () => {
    global.fetch = jest.fn().mockResolvedValue({
      json: jest.fn().mockResolvedValue({
        data: [{ id: 1, name: "Laptop" }],
        pagination: { page: 2, limit: 5 },
      }),
    });

    render(
      <DataProvider>
        <Consumer />
      </DataProvider>,
    );

    await act(async () => {
      screen.getByRole("button", { name: "Fetch" }).click();
    });

    expect(global.fetch).toHaveBeenCalledWith(
      "http://localhost:3000/api/items?page=2&limit=5&q=lap",
      expect.objectContaining({ signal: expect.any(AbortSignal) }),
    );
    expect(screen.getByTestId("items")).toHaveTextContent("Laptop");
    expect(screen.getByTestId("page")).toHaveTextContent("2");
  });
});
