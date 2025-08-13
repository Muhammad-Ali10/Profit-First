import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";

export default function Allocations() {
  const [rr, setRr] = useState(0);
  const [profit, setProfit] = useState(10);
  const [owner, setOwner] = useState(35);
  const [tax, setTax] = useState(15);
  const [opex, setOpex] = useState(40);

  useEffect(() => {
    const raw = localStorage.getItem("pfpt_onboarding");
    if (raw) {
      const parsed = JSON.parse(raw);
      // naive pick real revenue from baseline preview (recompute roughly)
      const { total_revenue = 0, cost_of_sale = 0, marketing = 0, other_opex = 0 } = parsed.baseline || {};
      const gp = total_revenue - cost_of_sale;
      const gst_payable = total_revenue / 11 - (cost_of_sale + marketing + other_opex) / 11;
      setRr(gp - gst_payable);
    }
  }, []);

  const alloc = (pct: number) => (rr * pct) / 100;

  return (
    <AppLayout>
      <div className="grid gap-6 md:grid-cols-2">
        <Card className="interactive">
          <CardHeader>
            <CardTitle>Profit First bands</CardTitle>
            <CardDescription>Edit percentages</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-4">
            <div>
              <Label>Profit %</Label>
              <Input type="number" value={profit} onChange={(e) => setProfit(Number(e.target.value || 0))} />
            </div>
            <div>
              <Label>Owner's %</Label>
              <Input type="number" value={owner} onChange={(e) => setOwner(Number(e.target.value || 0))} />
            </div>
            <div>
              <Label>Tax %</Label>
              <Input type="number" value={tax} onChange={(e) => setTax(Number(e.target.value || 0))} />
            </div>
            <div>
              <Label>OPEX %</Label>
              <Input type="number" value={opex} onChange={(e) => setOpex(Number(e.target.value || 0))} />
            </div>
            <Button className="col-span-2">Save</Button>
          </CardContent>
        </Card>

        <Card className="interactive">
          <CardHeader>
            <CardTitle>Live preview</CardTitle>
            <CardDescription>From current Real Revenue</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-2 text-sm">
            <div>Real revenue</div><div className="text-right font-medium">${rr.toLocaleString(undefined,{maximumFractionDigits:0})}</div>
            <div>Profit</div><div className="text-right">${alloc(profit).toLocaleString(undefined,{maximumFractionDigits:0})}</div>
            <div>Owner's pay</div><div className="text-right">${alloc(owner).toLocaleString(undefined,{maximumFractionDigits:0})}</div>
            <div>Tax</div><div className="text-right">${alloc(tax).toLocaleString(undefined,{maximumFractionDigits:0})}</div>
            <div>OPEX</div><div className="text-right">${alloc(opex).toLocaleString(undefined,{maximumFractionDigits:0})}</div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
