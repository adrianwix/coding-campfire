import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkCashRegister, type CashInDrawer } from './cashRegister.ts';

const fullDrawer = (): CashInDrawer => [['PENNY', 1.01], ['NICKEL', 2.05], ['DIME', 3.1], ['QUARTER', 4.25], ['ONE', 90], ['FIVE', 55], ['TEN', 20], ['TWENTY', 60], ['ONE HUNDRED', 100]];

test('returns an object', () => {
	const result = checkCashRegister(19.5, 20, fullDrawer());
	assert.equal(Object.prototype.toString.call(result), '[object Object]');
});

test('(19.5, 20, full drawer) returns OPEN with a quarter pair', () => {
	assert.deepEqual(checkCashRegister(19.5, 20, fullDrawer()), { status: 'OPEN', change: [['QUARTER', 0.5]] });
});

test('(3.26, 100, full drawer) returns OPEN with change highest to lowest', () => {
	assert.deepEqual(checkCashRegister(3.26, 100, fullDrawer()), {
		status: 'OPEN',
		change: [['TWENTY', 60], ['TEN', 20], ['FIVE', 15], ['ONE', 1], ['QUARTER', 0.5], ['DIME', 0.2], ['PENNY', 0.04]],
	});
});

test('(19.5, 20, only a penny) returns INSUFFICIENT_FUNDS', () => {
	assert.deepEqual(checkCashRegister(19.5, 20, [['PENNY', 0.01], ['NICKEL', 0], ['DIME', 0], ['QUARTER', 0], ['ONE', 0], ['FIVE', 0], ['TEN', 0], ['TWENTY', 0], ['ONE HUNDRED', 0]]), { status: 'INSUFFICIENT_FUNDS', change: [] });
});

test('(19.5, 20, a penny and a one) returns INSUFFICIENT_FUNDS', () => {
	assert.deepEqual(checkCashRegister(19.5, 20, [['PENNY', 0.01], ['NICKEL', 0], ['DIME', 0], ['QUARTER', 0], ['ONE', 1], ['FIVE', 0], ['TEN', 0], ['TWENTY', 0], ['ONE HUNDRED', 0]]), { status: 'INSUFFICIENT_FUNDS', change: [] });
});

test('(19.5, 20, drawer equal to change) returns CLOSED with the drawer', () => {
	assert.deepEqual(checkCashRegister(19.5, 20, [['PENNY', 0.5], ['NICKEL', 0], ['DIME', 0], ['QUARTER', 0], ['ONE', 0], ['FIVE', 0], ['TEN', 0], ['TWENTY', 0], ['ONE HUNDRED', 0]]), {
		status: 'CLOSED',
		change: [['PENNY', 0.5], ['NICKEL', 0], ['DIME', 0], ['QUARTER', 0], ['ONE', 0], ['FIVE', 0], ['TEN', 0], ['TWENTY', 0], ['ONE HUNDRED', 0]],
	});
});
