import React, { createContext, useCallback, useContext, useState } from "react";

const DataContext = createContext();

export function DataProvider({ children }) {
  const [items, setItems] = useState([]);
  const [itemsPagination, setItemsPagination] = useState(null);

  const fetchItems = useCallback(
    async (signal, query = "", page = 1, limit = 10) => {
      const params = new URLSearchParams({
        page: String(page),
        limit,
      });

      if (query) {
        params.set("q", query);
      }

      const res = await fetch(
        `http://localhost:3000/api/items?${params.toString()}`,
        {
          signal,
        },
      ); // Intentional bug: backend ignores limit
      const json = await res.json();

      if (!signal.aborted) {
        setItems(json.data);
        setItemsPagination(json.pagination);
      }
    },
    [],
  );

  return (
    <DataContext.Provider
      value={{ items, itemsPagination, setItemsPagination, fetchItems }}
    >
      {children}
    </DataContext.Provider>
  );
}

export const useData = () => useContext(DataContext);
