"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts"

const data = [
  { name: "Occupied", value: 128, color: "#4ade80" },
  { name: "Available", value: 19, color: "#60a5fa" },
  { name: "Out of Order", value: 3, color: "#f87171" },
]

export function RoomStatusChart() {
  return (
    <Card className="border-gray-800 bg-gray-900">
      <CardHeader>
        <CardTitle>Room Status Overview</CardTitle>
        <CardDescription>Current distribution of room availability</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-[350px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={data} cx="50%" cy="50%" innerRadius={70} outerRadius={110} paddingAngle={5} dataKey="value">
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload
                    return (
                      <div className="rounded-lg border border-gray-800 bg-gray-900 p-3 shadow-lg">
                        <p className="font-medium text-white">{data.name}</p>
                        <p className="text-sm text-gray-400">{data.value} rooms</p>
                      </div>
                    )
                  }
                  return null
                }}
              />
              <Legend
                layout="horizontal"
                verticalAlign="bottom"
                align="center"
                wrapperStyle={{ paddingTop: "20px" }}
                iconType="circle"
                formatter={(value) => <span className="text-gray-300">{value}</span>}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}
