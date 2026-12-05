import { paperOptionFigures } from './paper-option-figures';
import { parsePaperRecord, type PaperOption, type PaperOptions } from './paper-record';

const call = (overrides: Partial<PaperOption>): PaperOption => ({
  id: 'o1',
  underlying: 'NVDA',
  contractSymbol: 'NVDA270115C00150000',
  strikeUsd: 150,
  expiry: '2027-01-15',
  contracts: 1,
  premiumUsd: 6.9,
  breakEvenUsd: 156.9,
  openedOn: '2026-12-05',
  costEur: 637.12,
  status: 'open',
  ...overrides,
});

const options = (positions: PaperOption[], cash = 362.88): PaperOptions => ({ startCash: 1000, cash, positions });

describe('paperOptionFigures', () => {
  it('values an open call at its latest bid and reports the loss against its cost', () => {
    const f = paperOptionFigures(options([call({ valueEur: 614.04 })]));
    expect(f.rows[0].profit?.toFixed(2)).toBe('-23.08');
    expect(f.value.toFixed(2)).toBe('976.92');
    expect(f.profit.toFixed(2)).toBe('-23.08');
  });

  it('counts a closed call at its proceeds and leaves the cash as the book recorded it', () => {
    const f = paperOptionFigures(options([call({ status: 'closed', valueEur: 900, reason: 'sold' })], 1262.88));
    expect(f.value.toFixed(2)).toBe('1262.88');
    expect(f.profit.toFixed(2)).toBe('262.88');
  });

  it('keeps an open call it could not price at its cost, with no profit shown', () => {
    const f = paperOptionFigures(options([call({})]));
    expect(f.rows[0].profit).toBeNull();
    expect(f.value.toFixed(2)).toBe('1000.00');
    expect(f.profit.toFixed(2)).toBe('0.00');
  });
});

describe('parsePaperRecord option calls', () => {
  const base = { version: 1, startedOn: '2026-10-30', asOf: '2026-12-04', startCash: 1000, cash: 1000, stocks: [], trades: [], days: [] };

  it('reads a record with option calls and a record published before options existed', () => {
    expect(parsePaperRecord(JSON.stringify({ ...base, options: options([call({ valueEur: 614.04 })]) })).options?.positions).toHaveLength(1);
    expect(parsePaperRecord(JSON.stringify(base)).options).toBeUndefined();
  });

  it('rejects an option call with a status the page does not know', () => {
    const bad = options([{ ...call({}), status: 'pending' } as unknown as PaperOption]);
    expect(() => parsePaperRecord(JSON.stringify({ ...base, options: bad }))).toThrowError('Unreadable paper record');
  });
});
