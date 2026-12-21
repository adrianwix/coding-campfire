import { useState } from 'react';
import { apiJson } from '../../../backend/client';
import { ApiPage, Result } from '../../../backend/ui';

const SLUG = 'stock-price-checker';

export default function StockPriceChecker() {
  const [result, setResult] = useState<unknown>();
  const call = async (stocks: string[], like: boolean) => {
    const q = new URLSearchParams();
    stocks.forEach(s => q.append('stock', s));
    if (like) q.set('like', 'true');
    setResult((await apiJson(SLUG, `/api/stock-prices?${q}`)).body);
  };
  return (
    <ApiPage
      slug={SLUG}
      title="Stock Price Checker"
      dir="src/projects/06-security-qa/stock-price-checker"
      data
      notice={
        <>
          Prices are fetched from the freeCodeCamp stock price proxy (<code>stock-price-checker-proxy.freecodecamp.rocks</code>)
          directly by your browser. Likes are counted <strong>per browser</strong>, not per IP address: this backend
          runs in your browser and can't see an IP.
        </>
      }
    >
      <h3>User stories</h3>
      <ol>
        <li>I can <b>GET</b> <code>/api/stock-prices</code> with a Nasdaq <i>stock</i> ticker and receive an object <i>stockData</i> with <i>stock</i>, <i>price</i> and <i>likes</i>.</li>
        <li>I can pass <i>like</i> as <b>true</b> to add my like to the stock(s). Only 1 like per client is accepted.</li>
        <li>If I pass 2 stocks, the return is an array with both stocks' info.</li>
      </ol>
      <h3>Example usage</h3>
      <p>
        <code>/api/stock-prices?stock=goog</code> · <code>/api/stock-prices?stock=goog&amp;like=true</code> ·{' '}
        <code>/api/stock-prices?stock=goog&amp;stock=msft</code>
      </p>
      <h3>Front-End</h3>
      <h3>Get single price and total likes</h3>
      <form
        id="testForm2"
        onSubmit={e => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          void call([String(f.get('stock'))], f.has('like'));
        }}
      >
        <input type="text" name="stock" placeholder="goog" style={{ width: 100 }} required />
        <label><input type="checkbox" name="like" value="true" /> Like?</label>
        <button type="submit">Get Price!</button>
      </form>
      <h3>Compare and get relative likes</h3>
      <form
        id="testForm"
        onSubmit={e => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          void call(f.getAll('stock').map(String), f.has('like'));
        }}
      >
        <input type="text" name="stock" placeholder="goog" style={{ width: 100 }} required />
        <input type="text" name="stock" placeholder="msft" style={{ width: 100 }} required />
        <label><input type="checkbox" name="like" value="true" /> Like both?</label>
        <button type="submit">Get Price!</button>
      </form>
      <Result value={result} />
    </ApiPage>
  );
}
