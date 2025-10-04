
"use client"

import * as React from "react"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { PieChart, Pie, Cell, Tooltip } from 'recharts';
import type { CompanyLeaveSummary, LeaveRequest, ChartConfig } from "@/lib/types"
import { Plane, Briefcase, BedDouble } from "lucide-react"
import { Skeleton } from "./ui/skeleton";

const chartConfig = {
  annual: {
    label: "ลาพักร้อน",
    color: "hsl(var(--chart-1))",
    icon: Plane,
  },
  personal: {
    label: "ลากิจ",
    color: "hsl(var(--chart-2))",
    icon: Briefcase,
  },
  sick: {
    label: "ลาป่วย",
    color: "hsl(var(--chart-3))",
    icon: BedDouble,
  },
} satisfies ChartConfig

type LeaveTypeKey = keyof typeof chartConfig;

interface CompanyLeaveChartProps extends React.ComponentProps<typeof Card> {
    summary: CompanyLeaveSummary;
    leaveRequests: LeaveRequest[];
}

const SummaryBox = ({ type, summary, onClick, isSelected }: { type: LeaveTypeKey, summary: CompanyLeaveSummary, onClick: (type: LeaveTypeKey) => void, isSelected: boolean }) => {
    const data = chartConfig[type];
    const value = (summary[`total${type.charAt(0).toUpperCase() + type.slice(1)}LeaveUsed` as keyof CompanyLeaveSummary] as number).toFixed(1);

    return (
        <button onClick={() => onClick(type)} className="w-full text-left">
            <div className={`p-4 rounded-lg flex justify-between items-center transition-all hover:shadow-md hover:-translate-y-0.5 cursor-pointer ${isSelected ? 'shadow-lg -translate-y-0.5' : ''}`} style={{ backgroundColor: `${data.color}20` }}>
                <div className="flex items-center gap-3 font-bold text-lg" style={{ color: data.color }}>
                    {React.createElement(data.icon, { className: "h-6 w-6" })}
                    <span>{data.label}</span>
                </div>
                <div className="text-right">
                    <div className="font-bold text-xl" style={{ color: data.color }}>
                        {value}
                        <span className="text-sm ml-1.5">วัน</span>
                    </div>
                </div>
            </div>
        </button>
    )
}

const RADIAN = Math.PI / 180;
const renderCustomizedLabel = (props: { cx: number; cy: number; midAngle: number; innerRadius: number; outerRadius: number; percent: number; }) => {
  const { cx, cy, midAngle, innerRadius, outerRadius, percent } = props;
  if (percent === 0) return null;
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);

  return (
    <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" className="text-xs font-bold" style={{textShadow: '0 0 3px black'}}>
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  );
};


export function CompanyLeaveChart({
  summary,
  leaveRequests,
  className,
  ...props
}: CompanyLeaveChartProps) {
  const [selectedType, setSelectedType] = React.useState<LeaveTypeKey | null>(null);
  const [isClient, setIsClient] = React.useState(false);

  React.useEffect(() => {
    setIsClient(true);
  }, []);


  const handleBoxClick = (type: LeaveTypeKey) => {
    setSelectedType(prev => prev === type ? null : type);
  }
  
  const pieChartData = React.useMemo(() => [
    { name: 'ลาพักร้อน', value: summary.totalAnnualLeaveUsed, color: chartConfig.annual.color },
    { name: 'ลากิจ', value: summary.totalPersonalLeaveUsed, color: chartConfig.personal.color },
    { name: 'ลาป่วย', value: summary.totalSickLeaveUsed, color: chartConfig.sick.color },
  ].filter(item => item.value > 0), [summary]);

  const totalLeaveUsed = summary.totalAnnualLeaveUsed + summary.totalPersonalLeaveUsed + summary.totalSickLeaveUsed;

  const detailedLeaveData = React.useMemo(() => {
    if (!selectedType) return [];
    
    const leaveTypeMapping = {
        annual: "ลาพักร้อน",
        personal: "ลากิจ",
        sick: "ลาป่วย",
    };
    const selectedLeaveTypeText = leaveTypeMapping[selectedType];
    
    const requestsForType = leaveRequests.filter(req => req.leaveType === selectedLeaveTypeText);
    
    const employeeLeaveTotals = requestsForType.reduce((acc, req) => {
        if (!acc[req.employeeName]) {
            acc[req.employeeName] = { total: 0, email: req.employeeEmail };
        }
        acc[req.employeeName].total += req.duration;
        return acc;
    }, {} as Record<string, { total: number; email: string }>);
    
    const maxDays = Math.max(...Object.values(employeeLeaveTotals).map(d => d.total), 1);

    return Object.entries(employeeLeaveTotals)
        .map(([name, data]) => ({
            name,
            email: data.email,
            days: data.total,
            percentage: maxDays > 0 ? (data.total / maxDays) * 100 : 0
        }))
        .sort((a, b) => b.days - a.days);

  }, [selectedType, leaveRequests]);


  return (
    <Card className={className} {...props}>
      <CardHeader>
        <CardTitle className="text-xl font-bold text-primary text-center">
          ภาพรวมการลาของบริษัท
        </CardTitle>
        <CardDescription className="text-center">
             {selectedType ? `รายละเอียดผู้ลา: ${chartConfig[selectedType].label}` : 'คลิกที่ Chart หรือกล่องข้อมูลเพื่อดูรายละเอียด'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {!isClient ? (
          <div className="flex flex-col md:flex-row items-center gap-6">
            <Skeleton className="h-[250px] w-full md:w-1/3 rounded-full" />
            <div className="w-full md:w-2/3 space-y-3">
              <Skeleton className="h-[76px] w-full" />
              <Skeleton className="h-[76px] w-full" />
              <Skeleton className="h-[76px] w-full" />
            </div>
          </div>
        ) : (
        <div className="flex flex-col md:flex-row items-start gap-6">
          
          <div className="w-full md:w-1/3 flex items-center justify-center">
            {totalLeaveUsed > 0 ? (
              <PieChart width={250} height={250}>
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'white',
                    borderRadius: '0.5rem',
                    borderColor: '#e2e8f0',
                  }}
                />
                <Pie
                  data={pieChartData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={renderCustomizedLabel}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                  onClick={(data) => {
                    const typeMap: { [key: string]: LeaveTypeKey } = { 'ลาพักร้อน': 'annual', 'ลากิจ': 'personal', 'ลาป่วย': 'sick' };
                    handleBoxClick(typeMap[data.name]);
                  }}
                >
                  {pieChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} className="cursor-pointer" />
                  ))}
                </Pie>
              </PieChart>
            ) : (
              <div className="flex items-center justify-center h-full text-muted-foreground">ไม่มีข้อมูลการลา</div>
            )}
          </div>
          
          <div className="w-full md:w-2/3">
            {selectedType ? (
                <div className="w-full flex flex-col">
                  <div className="w-full mb-4">
                     <SummaryBox type={selectedType} summary={summary} onClick={handleBoxClick} isSelected={true} />
                  </div>
                  <div className="flex-grow space-y-2 max-h-[250px] overflow-y-auto pr-2">
                    {detailedLeaveData.length > 0 ? (
                        detailedLeaveData.map(d => (
                            <div key={d.name} className="flex items-center text-sm space-x-2 py-1">
                                <span className="font-medium w-[100px] truncate">{d.name}</span>
                                <span className="text-xs text-muted-foreground w-[180px] truncate">({d.email})</span>
                                <div className="flex-grow h-4 bg-muted rounded-full overflow-hidden">
                                    <div className="h-full rounded-full" style={{ width: `${d.percentage}%`, backgroundColor: chartConfig[selectedType as LeaveTypeKey].color }}></div>
                                </div>
                                <span className="font-semibold w-[80px] text-right">{d.days.toFixed(1)} วัน</span>
                            </div>
                        ))
                    ) : (
                        <div className="text-center text-muted-foreground py-10">
                            ไม่มีข้อมูลการลาประเภทนี้
                        </div>
                    )}
                  </div>
                </div>
            ) : (
                <div className="space-y-3">
                    {(['annual', 'personal', 'sick'] as LeaveTypeKey[]).map(type => (
                      <SummaryBox key={type} type={type} summary={summary} onClick={handleBoxClick} isSelected={selectedType === type} />
                    ))}
                </div>
            )}
          </div>

        </div>
        )}
      </CardContent>
    </Card>
  )
}
