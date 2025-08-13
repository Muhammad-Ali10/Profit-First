export type BaselineAnswers = {
  leads: number;
  quotes: number;
  sales: number;
  transactions: number;
  total_revenue: number;
  cost_of_sale: number;
  payroll: number;
  owners_pay: number;
  marketing: number;
  other_opex: number;
};

export type PfBand = {
  rr_min: number;
  profit_pct: number; // 0-100
  owners_pct: number; // 0-100
  tax_pct: number;    // 0-100
  opex_pct: number;   // 0-100
};

export type BaselineComputed = {
  gross_profit: number;
  gst_collected: number;
  gst_paid: number;
  gst_payable: number;
  real_revenue: number;
  net_profit_amount: number;
  net_profit_pct: number;
};

export type Allocation = {
  profit: number;
  owners_pay: number;
  tax: number;
  opex: number;
};

export class ProfitPlanService {
  static computeBaseline(b: BaselineAnswers): BaselineComputed {
    const gross_profit = b.total_revenue - b.cost_of_sale;
    const gst_collected = b.total_revenue / 11;
    const gst_paid = (b.cost_of_sale + b.marketing + b.other_opex) / 11;
    const gst_payable = gst_collected - gst_paid;
    const real_revenue = gross_profit - gst_payable;
    const net_profit_amount = b.total_revenue - b.cost_of_sale - b.payroll - b.owners_pay - b.marketing - b.other_opex;
    const net_profit_pct = b.total_revenue > 0 ? (net_profit_amount / b.total_revenue) * 100 : 0;

    return {
      gross_profit,
      gst_collected,
      gst_paid,
      gst_payable,
      real_revenue,
      net_profit_amount,
      net_profit_pct,
    };
  }

  static allocationsFromBand(realRevenue: number, band: PfBand): Allocation {
    const r = Math.max(realRevenue, 0);
    const profit = (band.profit_pct / 100) * r;
    const owners_pay = (band.owners_pct / 100) * r;
    const tax = (band.tax_pct / 100) * r;
    const opex = (band.opex_pct / 100) * r;
    return { profit, owners_pay, tax, opex };
  }

  static defaultBands(): PfBand[] {
    return [
      { rr_min: 0,        profit_pct: 5,  owners_pct: 50, tax_pct: 15, opex_pct: 30 },
      { rr_min: 250000,   profit_pct: 10, owners_pct: 35, tax_pct: 15, opex_pct: 40 },
      { rr_min: 500000,   profit_pct: 15, owners_pct: 20, tax_pct: 15, opex_pct: 50 },
      { rr_min: 1000000,  profit_pct: 10, owners_pct: 10, tax_pct: 15, opex_pct: 65 },
      { rr_min: 5000000,  profit_pct: 15, owners_pct: 5,  tax_pct: 15, opex_pct: 65 },
      { rr_min: 10000000, profit_pct: 17, owners_pct: 3,  tax_pct: 15, opex_pct: 65 },
    ];
  }

  static selectBand(realRevenue: number, bands: PfBand[]): PfBand {
    const sorted = [...bands].sort((a, b) => a.rr_min - b.rr_min);
    let chosen = sorted[0];
    for (const b of sorted) {
      if (realRevenue >= b.rr_min) chosen = b;
      else break;
    }
    return chosen;
  }
}
