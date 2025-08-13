import { useEffect, useMemo, useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ProfitPlanService, BaselineAnswers, PfBand } from "@/services/ProfitPlanService";
import { Pie, PieChart, Cell, ResponsiveContainer, Tooltip, LineChart, Line, XAxis, YAxis, CartesianGrid, Legend } from "recharts";

export default function Dashboard() {
  const [baseline, setBaseline] = useState<BaselineAnswers | null>(null);
  const [bands, setBands] = useState<PfBand[]>(ProfitPlanService.defaultBands());

  useEffect(() => {
    const raw = localStorage.getItem("pfpt_onboarding");
    if (raw) {
      const parsed = JSON.parse(raw);
      setBaseline(parsed.baseline);
      setBands(parsed.bands);
    }
  }, []);

  // SEO: set page title
  useEffect(() => {
    document.title = "Profit Plan Dashboard | Profit First Tracker";
  }, []);
  const computed = useMemo(() => baseline ? ProfitPlanService.computeBaseline(baseline) : null, [baseline]);
  const chosen = useMemo(() => computed ? ProfitPlanService.selectBand(computed.real_revenue, bands) : bands[0], [computed, bands]);
  const allocations = useMemo(() => computed ? ProfitPlanService.allocationsFromBand(computed.real_revenue, chosen) : null, [computed, chosen]);

  // Simple weekly series based on average revenue per week
  const weeks = 12;
  const avgRevenue = baseline ? (baseline.total_revenue / 52) : 0;
  const revenueSeries = Array.from({ length: weeks }, (_, i) => ({
    week: `W${i + 1}`,
    actual: Math.max(0, avgRevenue + (Math.sin(i) * avgRevenue * 0.2)),
    target: avgRevenue,
  }));

  const colors = ["hsl(var(--primary))", "hsl(var(--accent))", "hsl(var(--muted-foreground))", "hsl(var(--secondary-foreground))"];

  // Formatting helpers
  const currencyFmt = new Intl.NumberFormat(undefined, { style: 'currency', currency: 'AUD', maximumFractionDigits: 0 });

  // Load weekly tracker data
  const weeksData = useMemo(() => {
    try {
      const raw = localStorage.getItem("pfpt_weeks");
      return raw ? (JSON.parse(raw) as any[]) : [];
    } catch {
      return [];
    }
  }, []);

  // Very light heuristic for Fix-This-Next: count negative profit weeks as Margin Health issues
  type FixCounts = { prospect: number; conversion: number; frequency: number; margin: number; debt: number; total: number };
  const fixByQuarter = useMemo<Record<string, FixCounts>>(() => {
    const base = { prospect: 0, conversion: 0, frequency: 0, margin: 0, debt: 0, total: 0 };
    const q1 = { ...base };
    q1.margin = weeksData.filter((w) => (w?.net_profit_week ?? 0) < 0).length;
    q1.total = q1.prospect + q1.conversion + q1.frequency + q1.margin + q1.debt;
    return { Q1: q1, Q2: { ...base }, Q3: { ...base }, Q4: { ...base } };
  }, [weeksData]);

  // Bands sorted for table view
  const sortedBands = useMemo(() => [...bands].sort((a, b) => a.rr_min - b.rr_min), [bands]);

  return (
    <AppLayout>
      <header className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight">Profit Plan Dashboard</h1>
        <p className="text-muted-foreground">Baseline metrics, allocations and focus</p>
      </header>

      <div className="grid gap-6 md:grid-cols-4">
        <Card className="interactive md:col-span-2">
          <CardHeader>
            <CardTitle>Real Revenue</CardTitle>
            <CardDescription>From baseline</CardDescription>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">
            {computed ? `$${computed.real_revenue.toLocaleString(undefined, { maximumFractionDigits: 0 })}` : "—"}
          </CardContent>
        </Card>
        <Card className="interactive">
          <CardHeader>
            <CardTitle>Net Profit %</CardTitle>
            <CardDescription>Baseline</CardDescription>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">
            {computed ? `${computed.net_profit_pct.toFixed(1)}%` : "—"}
          </CardContent>
        </Card>
        <Card className="interactive">
          <CardHeader>
            <CardTitle>GST Payable (est.)</CardTitle>
            <CardDescription>From baseline</CardDescription>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">
            {computed ? `$${computed.gst_payable.toLocaleString(undefined, { maximumFractionDigits: 0 })}` : "—"}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2 mt-6">
        <Card className="interactive">
          <CardHeader>
            <CardTitle>Profit First allocations</CardTitle>
            <CardDescription>Based on selected band</CardDescription>
          </CardHeader>
          <CardContent style={{ height: 320 }}>
            {allocations ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={[
                      { name: "Profit", value: allocations.profit },
                      { name: "Owner's Pay", value: allocations.owners_pay },
                      { name: "Tax", value: allocations.tax },
                      { name: "OPEX", value: allocations.opex },
                    ]}
                    dataKey="value"
                    innerRadius={70}
                    outerRadius={100}
                    paddingAngle={2}
                  >
                    {colors.map((c, i) => (
                      <Cell key={i} fill={colors[i % colors.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-sm text-muted-foreground">Add baseline to see allocations.</div>
            )}
          </CardContent>
        </Card>

        <Card className="interactive">
          <CardHeader>
            <CardTitle>Weekly revenue vs target</CardTitle>
            <CardDescription>Last {weeks} weeks</CardDescription>
          </CardHeader>
          <CardContent style={{ height: 320 }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={revenueSeries}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="week" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="actual" stroke="hsl(var(--primary))" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="target" stroke="hsl(var(--accent))" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Fix This Next summary (Q1–Q4) */}
      <section aria-labelledby="ftn" className="mt-6">
        <h2 id="ftn" className="sr-only">Fix This Next summary</h2>
        <div className="grid gap-6 md:grid-cols-2">
          <div className="grid gap-6">
            {( ['Q1','Q2'] as const ).map((q) => {
              const fc = fixByQuarter[q as unknown as keyof typeof fixByQuarter];
              return (
                <Card key={q} className="interactive">
                  <CardHeader>
                    <CardTitle>{q}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="text-muted-foreground">
                          <th className="text-left py-1">Level</th>
                          <th className="text-left py-1">Core Need</th>
                          <th className="text-right py-1"># Off Track</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td className="py-1">Sales</td>
                          <td className="py-1">Prospect Attraction</td>
                          <td className="py-1 text-right">{fc?.prospect ?? 0}</td>
                        </tr>
                        <tr>
                          <td className="py-1">Sales</td>
                          <td className="py-1">Client Conversion</td>
                          <td className="py-1 text-right">{fc?.conversion ?? 0}</td>
                        </tr>
                        <tr>
                          <td className="py-1">Profit</td>
                          <td className="py-1">Transaction Frequency</td>
                          <td className="py-1 text-right">{fc?.frequency ?? 0}</td>
                        </tr>
                        <tr>
                          <td className="py-1">Profit</td>
                          <td className="py-1">Margin Health</td>
                          <td className="py-1 text-right">{fc?.margin ?? 0}</td>
                        </tr>
                        <tr>
                          <td className="py-1">Profit</td>
                          <td className="py-1">Debt Eradication</td>
                          <td className="py-1 text-right">{fc?.debt ?? 0}</td>
                        </tr>
                        <tr className="font-medium">
                          <td className="py-1"></td>
                          <td className="py-1">TOTAL</td>
                          <td className="py-1 text-right">{fc?.total ?? 0}</td>
                        </tr>
                      </tbody>
                    </table>
                  </CardContent>
                </Card>
              );
            })}
          </div>
          <div className="grid gap-6">
            {( ['Q3','Q4'] as const ).map((q) => {
              const fc = fixByQuarter[q as unknown as keyof typeof fixByQuarter];
              return (
                <Card key={q} className="interactive">
                  <CardHeader>
                    <CardTitle>{q}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="text-muted-foreground">
                          <th className="text-left py-1">Level</th>
                          <th className="text-left py-1">Core Need</th>
                          <th className="text-right py-1"># Off Track</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td className="py-1">Sales</td>
                          <td className="py-1">Prospect Attraction</td>
                          <td className="py-1 text-right">{fc?.prospect ?? 0}</td>
                        </tr>
                        <tr>
                          <td className="py-1">Sales</td>
                          <td className="py-1">Client Conversion</td>
                          <td className="py-1 text-right">{fc?.conversion ?? 0}</td>
                        </tr>
                        <tr>
                          <td className="py-1">Profit</td>
                          <td className="py-1">Transaction Frequency</td>
                          <td className="py-1 text-right">{fc?.frequency ?? 0}</td>
                        </tr>
                        <tr>
                          <td className="py-1">Profit</td>
                          <td className="py-1">Margin Health</td>
                          <td className="py-1 text-right">{fc?.margin ?? 0}</td>
                        </tr>
                        <tr>
                          <td className="py-1">Profit</td>
                          <td className="py-1">Debt Eradication</td>
                          <td className="py-1 text-right">{fc?.debt ?? 0}</td>
                        </tr>
                        <tr className="font-medium">
                          <td className="py-1"></td>
                          <td className="py-1">TOTAL</td>
                          <td className="py-1 text-right">{fc?.total ?? 0}</td>
                        </tr>
                      </tbody>
                    </table>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Profit First allocations table */}
      <section aria-labelledby="pf-table" className="mt-6">
        <Card className="interactive">
          <CardHeader>
            <CardTitle>Profit First allocations (table)</CardTitle>
            <CardDescription>Selected band highlighted</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-muted-foreground">
                    <th className="text-left py-1">Real Revenue Minimum</th>
                    <th className="text-right py-1">Profit</th>
                    <th className="text-right py-1">Owner's Pay</th>
                    <th className="text-right py-1">Tax</th>
                    <th className="text-right py-1">OPEX</th>
                  </tr>
                </thead>
                <tbody>
                  {sortedBands.map((b) => {
                    const isSelected = computed ? b.rr_min === chosen.rr_min : false;
                    return (
                      <tr key={b.rr_min} className={isSelected ? "bg-primary/10" : undefined}>
                        <td className="py-1">{currencyFmt.format(b.rr_min)}</td>
                        <td className="py-1 text-right">{b.profit_pct}%</td>
                        <td className="py-1 text-right">{b.owners_pct}%</td>
                        <td className="py-1 text-right">{b.tax_pct}%</td>
                        <td className="py-1 text-right">{b.opex_pct}%</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </section>
    </AppLayout>
  );
}
