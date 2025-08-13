import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function Reports() {
  const exportCsv = () => {
    const rows = JSON.parse(localStorage.getItem("pfpt_weeks") || "[]");
    const headers = Object.keys(rows[0] || { id: '', week_start: '' });
    const csv = [headers.join(",")].concat(rows.map((r: any) => headers.map(h => JSON.stringify(r[h] ?? "")).join(","))).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'weekly_entries.csv'; a.click(); URL.revokeObjectURL(url);
  };

  return (
    <AppLayout>
      <Card className="interactive">
        <CardHeader>
          <CardTitle>Reports & Export</CardTitle>
        </CardHeader>
        <CardContent className="space-x-2">
          <Button onClick={exportCsv}>Export Weekly Entries (CSV)</Button>
          <Button variant="outline" disabled>Download PDF Report (coming soon)</Button>
        </CardContent>
      </Card>
    </AppLayout>
  );
}
