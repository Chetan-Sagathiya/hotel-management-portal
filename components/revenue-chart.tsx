"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { AreaChart, Area, XAxis, YAxis, ResponsiveContainer, Tooltip } from "recharts"

const data = [
  { date: "Jan 1", room_revenue: 4200, misc_revenue: 800, total_revenue: 5000 },
  { date: "Jan 2", room_revenue: 3800, misc_revenue: 750, total_revenue: 4550 },
  { date: "Jan 3", room_revenue: 4500, misc_revenue: 900, total_revenue: 5400 },
  { date: "Jan 4", room_revenue: 4100, misc_revenue: 820, total_revenue: 4920 },
  { date: "Jan 5", room_revenue: 4800, misc_revenue: 950, total_revenue: 5750 },
  { date: "Jan 6", room_revenue: 4300, misc_revenue: 880, total_revenue: 5180 },
  { date: "Jan 7", room_revenue: 4600, misc_revenue: 920, total_revenue: 5520 },
]

export function RevenueChart() {
  return (
    <Card className="border-gray-800 bg-gray-900">
      <CardHeader>
        <CardTitle>Revenue Trends</CardTitle>
        <CardDescription>Daily revenue breakdown for the past week</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-[350px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data}>
              <defs>
                <linearGradient id="totalGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#4ade80" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#4ade80" stopOpacity={0.1} />
                </linearGradient>
                <linearGradient id="roomGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#a78bfa" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#a78bfa" stopOpacity={0.1} />
                </linearGradient>
                <linearGradient id="miscGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#60a5fa" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#60a5fa" stopOpacity={0.1} />
                </linearGradient>
              </defs>
              <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "#9ca3af" }} />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 12, fill: "#9ca3af" }}
                tickFormatter={(value) => `$${value}`}
              />
              <Tooltip
                content={({ active, payload, label }) => {
                  if (active && payload && payload.length) {
                    return (
                      <div className="rounded-lg border border-gray-800 bg-gray-900 p-3 shadow-lg">
                        <p className="font-medium text-white">{label}</p>
                        {payload.map((entry, index) => (
                          <p key={index} className="text-sm text-gray-400">
                            {entry.name === "room_revenue"
                              ? "Room Revenue"
                              : entry.name === "misc_revenue"
                                ? "Misc Revenue"
                                : "Total Revenue"}
                            : ${entry.value.toLocaleString()}
                          </p>
                        ))}
                      </div>
                    )
                  }
                  return null
                }}
              />
              <Area
                type="monotone"
                dataKey="total_revenue"
                stackId="1"
                stroke="#4ade80"
                strokeWidth={2}
                fill="url(#totalGradient)"
              />
              <Area
                type="monotone"
                dataKey="room_revenue"
                stackId="2"
                stroke="#a78bfa"
                strokeWidth={2}
                fill="url(#roomGradient)"
              />
              <Area
                type="monotone"
                dataKey="misc_revenue"
                stackId="3"
                stroke="#60a5fa"
                strokeWidth={2}
                fill="url(#miscGradient)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}
