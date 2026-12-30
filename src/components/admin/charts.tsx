"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type Point = { name: string; value: number };

function Chart({ title, data, empty }: { title: string; data: Point[]; empty: string }) {
  const hasData = data.some((d) => d.value > 0);
  return (
    <Card>
      <CardHeader><CardTitle>{title}</CardTitle></CardHeader>
      <CardContent>
        {hasData ? (
          <div className="h-60" role="img" aria-label={`${title}: ${data.map((d) => `${d.name} ${d.value}`).join(", ")}`}>
            <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 400, height: 240 }}>
              <BarChart data={data} margin={{ left: -20 }}>
                <CartesianGrid vertical={false} stroke="#e4e6ea" />
                <XAxis dataKey="name" tickLine={false} axisLine={false} fontSize={12} />
                <YAxis allowDecimals={false} tickLine={false} axisLine={false} fontSize={12} />
                <Tooltip cursor={{ fill: "#f2f3f5" }} formatter={(v) => [v, "Enquiries"]} />
                <Bar dataKey="value" fill="#e2611f" radius={[4, 4, 0, 0]} maxBarSize={48} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">{empty}</p>
        )}
      </CardContent>
    </Card>
  );
}

export function EnquiryCharts({ monthly, statuses }: { monthly: Point[]; statuses: Point[] }) {
  return (
    <div className="mt-4 grid gap-4 xl:grid-cols-2">
      <Chart title="Enquiries by month" data={monthly} empty="No enquiries in the last six months." />
      <Chart title="Enquiries by status" data={statuses} empty="No enquiries yet." />
    </div>
  );
}
