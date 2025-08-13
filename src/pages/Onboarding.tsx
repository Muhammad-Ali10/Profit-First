import { useMemo, useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useNavigate } from "react-router-dom";
import { ProfitPlanService, BaselineAnswers, PfBand } from "@/services/ProfitPlanService";
import { toast } from "@/hooks/use-toast";

export default function Onboarding() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [fyStart, setFyStart] = useState<string>(`${new Date().getFullYear()}-07-01`);
  const [fyEnd, setFyEnd] = useState<string>(`${new Date().getFullYear() + 1}-06-30`);
  const [baseline, setBaseline] = useState<BaselineAnswers>({
    leads: 0, quotes: 0, sales: 0, transactions: 0,
    total_revenue: 0, cost_of_sale: 0, payroll: 0, owners_pay: 0, marketing: 0, other_opex: 0,
  });
  const [bands, setBands] = useState<PfBand[]>(ProfitPlanService.defaultBands());

  const computed = useMemo(() => ProfitPlanService.computeBaseline(baseline), [baseline]);
  const chosen = useMemo(() => ProfitPlanService.selectBand(computed.real_revenue || 0, bands), [computed.real_revenue, bands]);
  const allocations = useMemo(() => ProfitPlanService.allocationsFromBand(computed.real_revenue || 0, chosen), [computed.real_revenue, chosen]);

  const saveAndGenerate = () => {
    localStorage.setItem("pfpt_onboarding", JSON.stringify({ fyStart, fyEnd, baseline, bands }));
    toast({ title: "Plan generated", description: "You can refine it anytime." });
    navigate("/dashboard");
  };

  const NumberField = ({ id, label }: { id: keyof BaselineAnswers; label: string }) => (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} type="number" inputMode="decimal" value={baseline[id]}
        onChange={(e) => setBaseline((b) => ({ ...b, [id]: Number(e.target.value || 0) }))} />
    </div>
  );

  return (
    <AppLayout>
      <div className="grid gap-6 md:grid-cols-2">
        <Card className="interactive">
          <CardHeader>
            <CardTitle>Onboarding</CardTitle>
            <CardDescription>Step {step} of 4</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {step === 1 && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Financial year start</Label>
                  <Input type="date" value={fyStart} onChange={(e) => setFyStart(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Financial year end</Label>
                  <Input type="date" value={fyEnd} onChange={(e) => setFyEnd(e.target.value)} />
                </div>
              </div>
            )}
            {step === 2 && (
              <div className="grid gap-4 md:grid-cols-2">
                <NumberField id="leads" label="Leads" />
                <NumberField id="quotes" label="Quotes" />
                <NumberField id="sales" label="Sales" />
                <NumberField id="transactions" label="Transactions" />
                <NumberField id="total_revenue" label="Total revenue (incl. GST)" />
                <NumberField id="cost_of_sale" label="Cost of sale" />
                <NumberField id="payroll" label="Payroll" />
                <NumberField id="owners_pay" label="Owner's pay" />
                <NumberField id="marketing" label="Marketing" />
                <NumberField id="other_opex" label="Other OPEX" />
              </div>
            )}
            {step === 3 && (
              <div className="space-y-4">
                <div className="rounded-lg border p-4">
                  <div className="font-medium">Auto-selected band (override below)</div>
                  <div className="text-sm text-muted-foreground">Real revenue ${computed.real_revenue.toFixed(2)}</div>
                </div>
                <div className="grid gap-3">
                  {bands.map((b, i) => (
                    <div key={i} className="grid grid-cols-5 gap-2 items-end">
                      <div>
                        <Label>RR min</Label>
                        <Input type="number" value={b.rr_min} onChange={(e) => setBands(arr => arr.map((x, idx) => idx === i ? { ...x, rr_min: Number(e.target.value || 0) } : x))} />
                      </div>
                      <div>
                        <Label>Profit %</Label>
                        <Input type="number" value={b.profit_pct} onChange={(e) => setBands(arr => arr.map((x, idx) => idx === i ? { ...x, profit_pct: Number(e.target.value || 0) } : x))} />
                      </div>
                      <div>
                        <Label>Owner %</Label>
                        <Input type="number" value={b.owners_pct} onChange={(e) => setBands(arr => arr.map((x, idx) => idx === i ? { ...x, owners_pct: Number(e.target.value || 0) } : x))} />
                      </div>
                      <div>
                        <Label>Tax %</Label>
                        <Input type="number" value={b.tax_pct} onChange={(e) => setBands(arr => arr.map((x, idx) => idx === i ? { ...x, tax_pct: Number(e.target.value || 0) } : x))} />
                      </div>
                      <div>
                        <Label>OPEX %</Label>
                        <Input type="number" value={b.opex_pct} onChange={(e) => setBands(arr => arr.map((x, idx) => idx === i ? { ...x, opex_pct: Number(e.target.value || 0) } : x))} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {step === 4 && (
              <div className="space-y-2">
                <div className="font-medium">Allocations from Real Revenue</div>
                <div className="text-sm text-muted-foreground">Band starting at RR ≥ ${chosen.rr_min.toLocaleString()}</div>
                <ul className="grid grid-cols-2 gap-2 text-sm mt-3">
                  <li>Profit: ${allocations.profit.toFixed(2)}</li>
                  <li>Owner's pay: ${allocations.owners_pay.toFixed(2)}</li>
                  <li>Tax: ${allocations.tax.toFixed(2)}</li>
                  <li>OPEX: ${allocations.opex.toFixed(2)}</li>
                </ul>
              </div>
            )}

            <div className="flex justify-between pt-2">
              <Button variant="outline" onClick={() => setStep((s) => Math.max(1, s - 1))} disabled={step === 1}>Back</Button>
              {step < 4 ? (
                <Button onClick={() => setStep((s) => Math.min(4, s + 1))}>Next</Button>
              ) : (
                <Button variant="hero" onClick={saveAndGenerate}>Generate Plan</Button>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="interactive">
          <CardHeader>
            <CardTitle>Baseline preview</CardTitle>
            <CardDescription>Key metrics</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div>Gross profit: ${computed.gross_profit.toFixed(2)}</div>
            <div>GST collected: ${computed.gst_collected.toFixed(2)} | paid: ${computed.gst_paid.toFixed(2)}</div>
            <div>GST payable: ${computed.gst_payable.toFixed(2)}</div>
            <div>Real revenue: ${computed.real_revenue.toFixed(2)}</div>
            <div>Net profit: ${computed.net_profit_amount.toFixed(2)} ({computed.net_profit_pct.toFixed(1)}%)</div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
