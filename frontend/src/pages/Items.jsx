import React, { useEffect, useState } from "react";
import { FixedSizeList } from "react-window";
import { useData } from "../state/DataContext";
import { Link } from "react-router-dom";
import { useDebounce } from "../hooks/useDebounce";

const PAGE_LIMIT = [1, 3, 5, 10, 50, 100, 500];

const ROW_HEIGHT = 40;
const LIST_HEIGHT = 400;

function ItemRow({ index, style, data }) {
  const item = data[index];

  return (
    <div style={style}>
      <Link to={`/items/${item.id}`}>{item.name}</Link>
    </div>
  );
}

function Items() {
  const { items, itemsPagination, setItemsPagination, fetchItems } = useData();

  const [query, setQuery] = useState("");
  const debouncedQuery = useDebounce(query);

  const page = itemsPagination?.page ?? 1;
  const limit = itemsPagination?.limit ?? 10;

  useEffect(() => {
    const controller = new AbortController();

    fetchItems(controller.signal, debouncedQuery, page, limit).catch(
      (error) => {
        if (error.name !== "AbortError") {
          console.error(error);
        }
      },
    );

    return () => controller.abort();
  }, [fetchItems, debouncedQuery, page, limit]);

  const handlePageChange = (page) => {
    setItemsPagination((prev) => ({ ...prev, page }));
  };

  const handleLimitChange = (limit) => {
    setItemsPagination((prev) => ({
      ...prev,
      limit: Number(limit),
      page: 1,
    }));
  };

  return (
    <div>
      <input
        name="q"
        placeholder="Search item here"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />

      {items.length > 0 ? (
        <FixedSizeList
          height={LIST_HEIGHT}
          width="100%"
          itemCount={items.length}
          itemSize={ROW_HEIGHT}
          itemData={items}
          itemKey={(index, data) => data[index].id}
        >
          {ItemRow}
        </FixedSizeList>
      ) : (
        <p>No items found.</p>
      )}

      {itemsPagination && (
        <div>
          <button
            disabled={!itemsPagination.hasPreviousPage}
            onClick={() => handlePageChange(page - 1)}
          >
            Prev
          </button>

          <input
            name="page"
            type="number"
            min="1"
            max={itemsPagination.totalPages}
            value={page}
            onChange={(e) => {
              const nextPage = Number(e.target.value);

              if (nextPage >= 1 && nextPage <= itemsPagination.totalPages) {
                handlePageChange(nextPage);
              }
            }}
          />

          <span>of {itemsPagination.totalPages}</span>

          <button
            disabled={!itemsPagination.hasNextPage}
            onClick={() => handlePageChange(page + 1)}
          >
            Next
          </button>

          <div>
            <p>Items per page</p>

            <select
              value={limit}
              onChange={(e) => handleLimitChange(e.target.value)}
            >
              {PAGE_LIMIT.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}
    </div>
  );
}

export default Items;
