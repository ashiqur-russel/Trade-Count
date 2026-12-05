import { Big } from '@trade-count/ledger';
import type { PaperOption, PaperOptions } from './paper-record';

export interface PaperOptionRow extends PaperOption {
  /** Value minus cost; null while an open call could not be priced. */
  profit: Big | null;
}

export interface PaperOptionFigures {
  cash: Big;
  /** Option cash plus the open calls at their latest bid. */
  value: Big;
  /** Open calls' value minus their cost, plus the result of closed ones. */
  profit: Big;
  rows: PaperOptionRow[];
}

export function paperOptionFigures(options: PaperOptions): PaperOptionFigures {
  const rows = options.positions.map((p) => ({
    ...p,
    profit: p.valueEur === undefined ? null : new Big(p.valueEur).minus(p.costEur),
  }));
  const cash = new Big(options.cash);
  const openValue = rows.filter((r) => r.status === 'open').reduce((sum, r) => sum.plus(r.valueEur ?? r.costEur), new Big(0));
  const profit = rows.reduce((sum, r) => sum.plus(r.profit ?? 0), new Big(0));
  return { cash, value: cash.plus(openValue), profit, rows };
}
