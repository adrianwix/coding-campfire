import { useState } from 'react';
import { AlgorithmPage } from '../../../site/AlgorithmPage';
import { checkCashRegister, type CashInDrawer } from './cashRegister';

const units = ['PENNY', 'NICKEL', 'DIME', 'QUARTER', 'ONE', 'FIVE', 'TEN', 'TWENTY', 'ONE HUNDRED'];
const startingDrawer = [1.01, 2.05, 3.1, 4.25, 90, 55, 20, 60, 100];

export default function CashRegister() {
  const [price, setPrice] = useState('19.5');
  const [cash, setCash] = useState('20');
  const [drawer, setDrawer] = useState(startingDrawer.map(String));
  const cid = units.map((u, i) => [u, Number(drawer[i]) || 0]) as CashInDrawer;
  const result = Number.isFinite(Number(price)) && Number.isFinite(Number(cash)) ? checkCashRegister(Number(price), Number(cash), cid) : null;
  return (
    <AlgorithmPage title="Cash Register" dir="src/projects/02-algorithms/cash-register">
      <p>Design a cash register drawer function that accepts the purchase price, the payment and the cash in drawer, and returns the change.</p>
      <form onSubmit={e => e.preventDefault()}>
        <label htmlFor="price">Price</label>
        <input id="price" type="number" step="0.01" value={price} onChange={e => setPrice(e.target.value)} />
        <label htmlFor="cash">Cash given</label>
        <input id="cash" type="number" step="0.01" value={cash} onChange={e => setCash(e.target.value)} />
        <fieldset>
          <legend>Cash in drawer (value per denomination)</legend>
          {units.map((u, i) => (
            <div key={u} className="api-row">
              <label htmlFor={`cid-${i}`} style={{ width: 120 }}>{u}</label>
              <input id={`cid-${i}`} type="number" step="0.01" min={0} value={drawer[i]} onChange={e => setDrawer(d => d.map((v, j) => (j === i ? e.target.value : v)))} />
            </div>
          ))}
        </fieldset>
      </form>
      <pre id="change-due" className="api-result" role="status">{result ? JSON.stringify(result, null, 2) : 'Enter a price and the cash given.'}</pre>
    </AlgorithmPage>
  );
}
