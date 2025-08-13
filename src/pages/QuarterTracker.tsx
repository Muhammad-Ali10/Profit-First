import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AgGridReact } from "ag-grid-react";
import type { ColDef } from "ag-grid-community";
import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-quartz.css";
import { toast } from "@/hooks/use-toast";

export type WeekRow = {
  id: string;
  week_start: string;
  leads?: number; marketing?: number; quotes?: number; sales?: number; transactions?: number;
  revenue?: number; cos?: number; payroll_direct?: number; payroll_admin?: number; owners_pay?: number; opex?: number; capex?: number; notes?: string;
  conv_rate?: number; atv?: number; gst_collected_week?: number; gst_paid_week?: number; gst_payable_week?: number; gross_profit_week?: number; net_profit_week?: number; net_profit_pct_week?: number;
};

const currency = new Intl.NumberFormat(undefined, { style: 'currency', currency: 'AUD', maximumFractionDigits: 0 });

export default function QuarterTracker() {
  const gridRef = useRef<AgGridReact<WeekRow>>(null);
  const [rowData, setRowData] = useState<WeekRow[]>([]);

  // Demo: generate a few week rows
  useEffect(() => {
    const cached = localStorage.getItem("pfpt_weeks");
    if (cached) {
      setRowData(JSON.parse(cached));
      return;
    }
    const start = new Date();
    const monday = new Date(start.setDate(start.getDate() - ((start.getDay() + 6) % 7)));
    const rows: WeekRow[] = Array.from({ length: 12 }, (_, i) => {
      const d = new Date(monday);
      d.setDate(d.getDate() + i * 7);
      const iso = d.toISOString().slice(0, 10);
      return { id: iso, week_start: iso };
    });
    setRowData(rows);
  }, []);

  const compute = useCallback((r: WeekRow): WeekRow => {
    const quotes = r.quotes ?? 0, sales = r.sales ?? 0, revenue = r.revenue ?? 0, tx = r.transactions ?? 0;
    const cos = r.cos ?? 0, mkt = r.marketing ?? 0, opex = r.opex ?? 0;
    const pdir = r.payroll_direct ?? 0, padm = r.payroll_admin ?? 0, op = r.owners_pay ?? 0;
    const conv_rate = quotes > 0 ? sales / quotes : 0;
    const atv = tx > 0 ? revenue / tx : 0;
    const gst_collected_week = revenue / 11;
    const gst_paid_week = (cos + mkt + opex) / 11;
    const gst_payable_week = gst_collected_week - gst_paid_week;
    const gross_profit_week = revenue - cos;
    const net_profit_week = revenue - cos - pdir - padm - op - opex;
    const net_profit_pct_week = revenue > 0 ? net_profit_week / revenue : 0;
    return { ...r, conv_rate, atv, gst_collected_week, gst_paid_week, gst_payable_week, gross_profit_week, net_profit_week, net_profit_pct_week };
  }, []);

  const save = useCallback((rows: WeekRow[]) => {
    localStorage.setItem("pfpt_weeks", JSON.stringify(rows));
    toast({ title: "Week saved", description: "Your changes were stored." });
  }, []);

  const onCellValueChanged = useCallback((_e: any) => {
    const api = gridRef.current?.api; if (!api) return;
    const updated: WeekRow[] = [];
    api.forEachNodeAfterFilterAndSort((node) => { updated.push(compute(node.data)); });
    setRowData(updated);
    save(updated);
  }, [compute, save]);

  const numCol = (field: keyof WeekRow, headerName: string): ColDef<WeekRow> => ({
    field, headerName, editable: true, type: 'rightAligned', width: 130,
    valueParser: (p) => (p.newValue === '' || p.newValue == null) ? null : Number(p.newValue),
    valueFormatter: (p) => (p.value == null || isNaN(p.value)) ? '' : currency.format(Number(p.value)),
  });

  const pctCol = (field: keyof WeekRow, headerName: string): ColDef<WeekRow> => ({
    field, headerName, editable: false, width: 120,
    valueFormatter: (p) => (p.value == null || isNaN(p.value)) ? '' : `${(Number(p.value) * 100).toFixed(1)}%`,
  });

  const cols = useMemo<ColDef<WeekRow>[]>(() => ([
    { field: 'week_start', headerName: 'Week start', pinned: 'left', width: 120 },
    numCol('leads', 'Leads'),
    numCol('marketing', 'Marketing'),
    numCol('quotes', 'Quotes'),
    numCol('sales', 'Sales'),
    numCol('transactions', 'Transactions'),
    numCol('revenue', 'Revenue'),
    numCol('cos', 'COS'),
    numCol('payroll_direct', 'Payroll (Direct)'),
    numCol('payroll_admin', 'Payroll (Admin)'),
    numCol('owners_pay', "Owner's Pay"),
    numCol('opex', 'OPEX'),
    numCol('capex', 'CAPEX'),
    { field: 'notes', headerName: 'Notes', editable: true, width: 200 },
    pctCol('conv_rate', 'Conv %'),
    { field: 'atv', headerName: 'ATV', editable: false, width: 110, valueFormatter: (p) => (p.value == null) ? '' : currency.format(Number(p.value)) },
    numCol('gst_collected_week', 'GST Collected'),
    numCol('gst_paid_week', 'GST Paid'),
    numCol('gst_payable_week', 'GST Payable'),
    numCol('gross_profit_week', 'Gross Profit'),
    numCol('net_profit_week', 'Net Profit'),
    pctCol('net_profit_pct_week', 'Net %'),
  ]), []);

  return (
    <AppLayout>
      <Card className="interactive">
        <CardHeader>
          <CardTitle>Quarter Tracker</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="ag-theme-quartz" style={{ height: 540, width: '100%' }}>
            <AgGridReact
              ref={gridRef}
              rowData={rowData}
              columnDefs={cols}
              ensureDomOrder
              defaultColDef={{ sortable: true, resizable: true, suppressHeaderMenuButton: true }}
              animateRows
              undoRedoCellEditing
              singleClickEdit
              onCellValueChanged={onCellValueChanged}
            />
          </div>
          <p className="text-xs text-muted-foreground mt-2">Tips: Use Tab/Enter to move, paste from Excel/Sheets directly, Ctrl+Z to undo.</p>
        </CardContent>
      </Card>
    </AppLayout>
  );
}
