(FE) Issue #1

- Every time frontend is calling item api, it always blocked by CORS Policy

(FE) Solution #1

- I noticed that the backend is being proxied on /api and the item api is still calling this url `http://localhost:4001/api/items?limit=500` which is not recognized by the browser that's why it was blocked by CORS Policy. What I did was to change the PORT to 3000 -> `http://localhost:3000/api/items?limit=500` in order to make it work

(BE) Issue #2

- Blocking issue

(BE) Solution #2

- I used `fs/promises` and used the `fs.readFile` & `fs.writeFile` for reading and wring the file asynchronously. I've created `writeData(data)` function so it can be reusable.

(BE) Issue #3

- Performance Issue on `GET /api/stats`

(BE) Solution #3

- I've created caching mechanism for this api where I put a 1 minute TTL (Time To Live) and when it was already expired, it will read the `items.json` again and will store it to the `STATS_CACHE` which will improve the performance on reading

(FE) Issue #4

- Memory Leak issue on Items.jsx

(FE) Solution #4

- I've added a signal on the fetchItems function so that every time the component unmounts, the useEffect would clean up or abort the api call

(FE/BE) Feature #5

- Search and pagination

(FE/BE) Solution #5

- I've added a query params for search query, page, and limit in order to get the specific chunks of data in the items list. I separated the actual response of the item and its pagination, something like this `{ data: items, pagination }`
