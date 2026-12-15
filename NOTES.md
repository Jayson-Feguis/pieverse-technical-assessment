(FE) Issue #1

- Every time frontend is calling item api, it always blocked by CORS Policy

(FE) Solution #1

- I noticed that the backend is being proxied on /api and the item api is still calling this url `http://localhost:4001/api/items?limit=500` which is not recognized by the browser that's why it was blocked by CORS Policy. What I did was to change the PORT to 3000 -> `http://localhost:3000/api/items?limit=500` in order to make it work

(BE) Issue #2

- Blocking issue

(BE) Solution #2

- I used `fs/promises` and used the `fs.readFile` & `fs.writeFile` for reading and wring the file asynchronously. I've created `writeData(data)` function so it can be reusable.
