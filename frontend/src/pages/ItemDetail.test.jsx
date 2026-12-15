import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import ItemDetail from "./ItemDetail";

describe("ItemDetail", () => {
  test("renders the fetched item", async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: jest.fn().mockResolvedValue({
        id: 1,
        name: "Laptop",
        category: "Electronics",
        price: 2499,
      }),
    });

    render(
      <MemoryRouter
        initialEntries={["/items/1"]}
        future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
      >
        <Routes>
          <Route path="/items/:id" element={<ItemDetail />} />
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByText("Loading...")).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByRole("heading", { name: "Laptop" })).toBeInTheDocument();
    });
    expect(screen.getByText(/Electronics/)).toBeInTheDocument();
    expect(screen.getByText(/\$2499/)).toBeInTheDocument();
  });

  test("redirects to items when the request fails", async () => {
    global.fetch = jest.fn().mockResolvedValue({ ok: false });

    render(
      <MemoryRouter
        initialEntries={["/items/404"]}
        future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
      >
        <Routes>
          <Route path="/items/:id" element={<ItemDetail />} />
          <Route path="/" element={<p>Items page</p>} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText("Items page")).toBeInTheDocument();
    });
  });
});
