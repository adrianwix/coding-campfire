## **FreeCodeCamp**- Information Security and Quality Assurance

Project Stock Price Checker

`GET /api/stock-prices?stock=goog[&stock=msft][&like=true]` returns `{ stockData }` (one object, or an array for two stocks) with `stock`, `likes` and `price`. Likes are counted once per IP.

Prices come from freeCodeCamp's proxy (`https://stock-price-checker-proxy.freecodecamp.rocks/v1/stock/<SYMBOL>/quote`), which only knows some symbols (e.g. TSLA); others return a 404 `{ "error": "Unknown symbol" }`.

### Run

```
npm install
npm run dev -w stock-price-checker      # or: npm start (inside this folder)
npm test -w stock-price-checker         # offline, uses recorded prices (NODE_ENV=testing)
npm run typecheck -w stock-price-checker
```

Environment (see `.env.example`):

- `MONGO_URI`: MongoDB connection string. If unset, an in-memory MongoDB is started.
- `PORT`: defaults to 3064.
