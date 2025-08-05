import { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { TrendingUp, TrendingDown } from "lucide-react"

interface MetricData {
  roomsSold: { value: string; change: string; trend: "up" | "down" | "neutral" }
  otherRevenue: { value: string; change: string; trend: "up" | "down" | "neutral" }
  revpar: { value: string; change: string; trend: "up" | "down" | "neutral" }
  compRooms: { value: string; change: string; trend: "up" | "down" | "neutral" }
  grossRevenue: { value: string; change: string; trend: "up" | "down" | "neutral" }
  occupancy: { value: string; change: string; trend: "up" | "down" | "neutral" }
  noShow: { value: string; change: string; trend: "up" | "down" | "neutral" }
  roomRevenue: { value: string; change: string; trend: "up" | "down" | "neutral" }
  adr: { value: string; change: string; trend: "up" | "down" | "neutral" }
  ooo: { value: string; change: string; trend: "up" | "down" | "neutral" }
}

export function MetricsCards() {
  const [selectedPeriod, setSelectedPeriod] = useState<"daily" | "mtd" | "ytd">("daily")
  const [metricsData, setMetricsData] = useState<Record<"daily" | "mtd" | "ytd", MetricData>>({
    daily: {
      roomsSold: { value: "", change: "", trend: "neutral" },
      otherRevenue: { value: "", change: "", trend: "neutral" },
      revpar: { value: "", change: "", trend: "neutral" },
      compRooms: { value: "", change: "", trend: "neutral" },
      grossRevenue: { value: "", change: "", trend: "neutral" },
      occupancy: { value: "", change: "", trend: "neutral" },
      noShow: { value: "", change: "", trend: "neutral" },
      roomRevenue: { value: "", change: "", trend: "neutral" },
      adr: { value: "", change: "", trend: "neutral" },
      ooo: { value: "", change: "", trend: "neutral" },
    },
    mtd: {
      roomsSold: { value: "", change: "", trend: "neutral" },
      otherRevenue: { value: "", change: "", trend: "neutral" },
      revpar: { value: "", change: "", trend: "neutral" },
      compRooms: { value: "", change: "", trend: "neutral" },
      grossRevenue: { value: "", change: "", trend: "neutral" },
      occupancy: { value: "", change: "", trend: "neutral" },
      noShow: { value: "", change: "", trend: "neutral" },
      roomRevenue: { value: "", change: "", trend: "neutral" },
      adr: { value: "", change: "", trend: "neutral" },
      ooo: { value: "", change: "", trend: "neutral" },
    },
    ytd: {
      roomsSold: { value: "", change: "", trend: "neutral" },
      otherRevenue: { value: "", change: "", trend: "neutral" },
      revpar: { value: "", change: "", trend: "neutral" },
      compRooms: { value: "", change: "", trend: "neutral" },
      grossRevenue: { value: "", change: "", trend: "neutral" },
      occupancy: { value: "", change: "", trend: "neutral" },
      noShow: { value: "", change: "", trend: "neutral" },
      roomRevenue: { value: "", change: "", trend: "neutral" },
      adr: { value: "", change: "", trend: "neutral" },
      ooo: { value: "", change: "", trend: "neutral" },
    },
  })

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/hotel-metrics-report/?hotel_name=Sleep Inn Ocala&period=${selectedPeriod}`);

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();

        // Map the API response to the component's data structure
        const mappedData = {
          roomsSold: { value: data.rooms_sold.toString(), change: "", trend: "neutral" },
          otherRevenue: { value: `$${data.misc_revenue.toFixed(2)}`, change: "", trend: "neutral" },
          revpar: { value: `$${data.rev_par.toFixed(2)}`, change: "", trend: "neutral" },
          compRooms: { value: "0", change: "", trend: "neutral" }, // Not provided in API response
          grossRevenue: { value: `$${data.total_revenue.toFixed(2)}`, change: "", trend: "neutral" },
          occupancy: { value: `${data.occ_percent.toFixed(1)}%`, change: "", trend: "neutral" },
          noShow: { value: data.no_show_rooms.toString(), change: "", trend: "neutral" },
          roomRevenue: { value: `$${data.rooms_revenue.toFixed(2)}`, change: "", trend: "neutral" },
          adr: { value: `$${data.adr.toFixed(2)}`, change: "", trend: "neutral" },
          ooo: { value: data.out_of_order_rooms.toString(), change: "", trend: "neutral" },
        };

        // Update the metricsData state with the mapped data
        setMetricsData(prevData => ({
          ...prevData,
          [selectedPeriod]: mappedData
        }));
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };

    fetchData();
  }, [selectedPeriod]);

  const currentData = metricsData[selectedPeriod];

  const metricCards = [
    {
      title: "Rooms Sold",
      value: currentData.roomsSold.value,
      change: currentData.roomsSold.change,
      trend: currentData.roomsSold.trend,
      borderColor: "border-l-green-500",
    },
    {
      title: "Other Revenue",
      value: currentData.otherRevenue.value,
      change: currentData.otherRevenue.change,
      trend: currentData.otherRevenue.trend,
      borderColor: "border-l-green-500",
    },
    {
      title: "RevPAR",
      value: currentData.revpar.value,
      change: currentData.revpar.change,
      trend: currentData.revpar.trend,
      borderColor: "border-l-green-500",
    },
    {
      title: "Comp Rooms",
      value: currentData.compRooms.value,
      change: currentData.compRooms.change,
      trend: currentData.compRooms.trend,
      borderColor: "border-l-green-500",
    },
    {
      title: "Gross Revenue",
      value: currentData.grossRevenue.value,
      change: currentData.grossRevenue.change,
      trend: currentData.grossRevenue.trend,
      borderColor: "border-l-teal-500",
    },
    {
      title: "Occupancy",
      value: currentData.occupancy.value,
      change: currentData.occupancy.change,
      trend: currentData.occupancy.trend,
      borderColor: "border-l-red-500",
    },
    {
      title: "No Show",
      value: currentData.noShow.value,
      change: currentData.noShow.change,
      trend: currentData.noShow.trend,
      borderColor: "border-l-teal-500",
    },
    {
      title: "Room Revenue",
      value: currentData.roomRevenue.value,
      change: currentData.roomRevenue.change,
      trend: currentData.roomRevenue.trend,
      borderColor: "border-l-blue-500",
    },
    {
      title: "ADR",
      value: currentData.adr.value,
      change: currentData.adr.change,
      trend: currentData.adr.trend,
      borderColor: "border-l-yellow-500",
    },
    {
      title: "OOO",
      value: currentData.ooo.value,
      change: currentData.ooo.change,
      trend: currentData.ooo.trend,
      borderColor: "border-l-blue-500",
    },
  ]

  return (
    <div className="space-y-6">
      {/* Tab Navigation - Positioned at top left like in the image */}
      <div className="flex items-center gap-1">
        <button
          onClick={() => setSelectedPeriod("daily")}
          className={`px-4 py-2 text-sm font-medium transition-all duration-200 ${
            selectedPeriod === "daily"
              ? "bg-blue-600 text-white rounded-t-lg border-b-2 border-blue-600"
              : "bg-gray-700 text-gray-300 hover:bg-gray-600 hover:text-white rounded-t-lg"
          }`}
        >
          Daily
        </button>
        <button
          onClick={() => setSelectedPeriod("mtd")}
          className={`px-4 py-2 text-sm font-medium transition-all duration-200 ${
            selectedPeriod === "mtd"
              ? "bg-blue-600 text-white rounded-t-lg border-b-2 border-blue-600"
              : "bg-gray-700 text-gray-300 hover:bg-gray-600 hover:text-white rounded-t-lg"
          }`}
        >
          MTD
        </button>
        <button
          onClick={() => setSelectedPeriod("ytd")}
          className={`px-4 py-2 text-sm font-medium transition-all duration-200 ${
            selectedPeriod === "ytd"
              ? "bg-blue-600 text-white rounded-t-lg border-b-2 border-blue-600"
              : "bg-gray-700 text-gray-300 hover:bg-gray-600 hover:text-white rounded-t-lg"
          }`}
        >
          YTD
        </button>
      </div>

      {/* Metrics Cards Grid - Matching the layout from the image */}
      <div className="grid gap-4 grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
        {metricCards.map((metric, index) => (
          <Card
            key={`${selectedPeriod}-${metric.title}-${index}`}
            className={`border-gray-800 bg-gray-900 hover:bg-gray-800/80 transition-all duration-200 border-l-4 ${metric.borderColor}`}
          >
            <CardContent className="p-4">
              <div className="space-y-2">
                {/* Title */}
                <p className="text-xs font-medium text-gray-400 uppercase tracking-wide">{metric.title}</p>

                {/* Value */}
                <div className="flex items-center justify-between">
                  <p className="text-lg font-bold text-white">{metric.value}</p>

                  {/* Change Badge - Only show if there's a change value */}
                  {metric.change && metric.trend !== "neutral" && (
                    <Badge
                      variant="outline"
                      className={`text-xs px-1.5 py-0.5 ${
                        metric.trend === "up"
                          ? "text-green-400 border-green-400 bg-green-900/20"
                          : "text-red-400 border-red-400 bg-red-900/20"
                      }`}
                    >
                      {metric.trend === "up" && <TrendingUp className="h-2.5 w-2.5 mr-0.5" />}
                      {metric.trend === "down" && <TrendingDown className="h-2.5 w-2.5 mr-0.5" />}
                      {metric.change}
                    </Badge>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
