"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip } from "recharts"

const data = [
  { method: "Visa", amount: 28450, transactions: 156, color: "#a78bfa" },
  { method: "MasterCard", amount: 15230, transactions: 89, color: "#f87171" },
  { method: "Amex", amount: 7890, transactions: 34, color: "#4ade80" },
  { method: "Discover", amount: 3420, transactions: 18, color: "#fbbf24" },
  { method: "Franchise", amount: 2150, transactions: 12, color: "#60a5fa" },
]

export function PaymentMethodChart() {
  return (
    <Card className="border-gray-800 bg-gray-900">
      <CardHeader>
        <CardTitle>Payment Methods</CardTitle>
        <CardDescription>Transaction amounts by payment method</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-[350px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <XAxis dataKey="method" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "#9ca3af" }} />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 12, fill: "#9ca3af" }}
                tickFormatter={(value) => `$${value}`}
              />
              <Tooltip
                content={({ active, payload, label }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload
                    return (
                      <div className="rounded-lg border border-gray-800 bg-gray-900 p-3 shadow-lg">
                        <p className="font-medium text-white">{label}</p>
                        <p className="text-sm text-gray-400">Amount: ${data.amount.toLocaleString()}</p>
                        <p className="text-sm text-gray-400">Transactions: {data.transactions}</p>
                      </div>
                    )
                  }
                  return null
                }}
              />
              <Bar dataKey="amount" fill={(entry) => entry.color || "#a78bfa"} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}
