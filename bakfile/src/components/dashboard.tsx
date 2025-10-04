
"use client";

import React, { useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { Employee } from "@/lib/types";
import { Plane, Briefcase, BedDouble, UserCheck, Cake, CalendarClock, ChevronsUp, Pencil, Plus, Minus, Equal, Info } from "lucide-react";
import { EditEmployeeModal } from "./edit-employee-modal";
import { Button } from "./ui/button";

interface DashboardProps {
  userBalances: {
    annualGranted: number;
    annualUsed: number;
    annualRemaining: number;
    personalGranted: number;
    personalUsed: number;
    personalRemaining: number;
    sickGranted: number;
    sickUsed: number;
    sickRemaining: number;
    leaveCarryOver: number;
  };
  currentUserEmployee?: Employee;
  isAdmin?: boolean;
  availablePositionLevels: string[];
}

const AnnualLeaveDetailCard = ({ balances }: { balances: DashboardProps['userBalances'] }) => (
    <div className="p-3 rounded-lg bg-blue-100 text-blue-800">
        <div className="flex items-center gap-2 font-bold text-lg mb-2">
            <Plane className="h-5 w-5" />
            <span>พักร้อน</span>
        </div>
        <div className="space-y-1 text-sm font-medium">
            <div className="flex justify-between items-center">
                <span className="flex items-center gap-1"><Info className="h-3 w-3" />สิทธิ์ปีนี้:</span>
                <span>{balances.annualGranted.toFixed(1)} วัน</span>
            </div>
            <div className="flex justify-between items-center">
                <span className="flex items-center gap-1"><ChevronsUp className="h-3 w-3" />ยกยอด:</span>
                <span>{balances.leaveCarryOver.toFixed(1)} วัน</span>
            </div>
             <hr className="border-blue-200 my-1" />
            <div className="flex justify-between items-center font-bold">
                 <span className="flex items-center gap-1"><Plus className="h-3 w-3" />รวม:</span>
                <span>{(balances.annualGranted + balances.leaveCarryOver).toFixed(1)} วัน</span>
            </div>
            <div className="flex justify-between items-center">
                <span className="flex items-center gap-1"><Minus className="h-3 w-3" />ใช้ไป:</span>
                <span>{balances.annualUsed.toFixed(1)} วัน</span>
            </div>
             <hr className="border-blue-200 my-1" />
            <div className="flex justify-between items-center text-base font-bold mt-2">
                 <span className="flex items-center gap-1"><Equal className="h-3 w-3" />คงเหลือ:</span>
                <span>{balances.annualRemaining.toFixed(1)} วัน</span>
            </div>
        </div>
    </div>
);


const LeaveBalanceRow = ({
    icon,
    label,
    granted,
    used,
    remaining,
    colorClass
} : {
    icon: React.ElementType,
    label: string,
    granted: number,
    used: number,
    remaining: number,
    colorClass: string,
}) => (
    <div className={`p-3 rounded-lg ${colorClass}`}>
        <div className="flex items-center gap-2 font-bold text-lg mb-1">
            {React.createElement(icon, { className: "h-5 w-5"})}
            <span>{label}</span>
        </div>
        <div className="flex justify-between items-center text-sm font-medium">
            <span>สิทธิ์: {granted.toFixed(1)}</span>
            <span>ใช้ไป: {used.toFixed(1)}</span>
            <span className="text-base font-bold">คงเหลือ: {remaining.toFixed(1)}</span>
        </div>
    </div>
);


export function Dashboard({
  userBalances,
  currentUserEmployee,
  isAdmin,
  availablePositionLevels,
}: DashboardProps) {
  const [isEditModalOpen, setEditModalOpen] = useState(false);

  if (!currentUserEmployee) {
    return null; // or a loading state
  }

  const hireDate = currentUserEmployee?.hireDate ? new Date(currentUserEmployee.hireDate).toLocaleDateString('th-TH', { year: 'numeric', month: 'long', day: 'numeric' }) : "ไม่ได้ระบุ";

  const displayPosition = `${currentUserEmployee?.position || "ไม่ได้ระบุ"} (${currentUserEmployee?.positionLevel || 'N/A'})`;


  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="text-3xl font-bold text-primary text-center">
            ภาพรวมการลา
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              <Card className="col-span-1 md:col-span-1 lg:col-span-1">
              <CardHeader className="flex flex-row items-center justify-center">
                  <CardTitle className="text-xl font-bold text-primary">ยอดวันลาของคุณ (ปีนี้)</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                  <AnnualLeaveDetailCard balances={userBalances} />
                  
                  <LeaveBalanceRow
                      icon={Briefcase}
                      label="ลากิจ"
                      granted={userBalances.personalGranted}
                      used={userBalances.personalUsed}
                      remaining={userBalances.personalRemaining}
                      colorClass="bg-yellow-100 text-yellow-800"
                  />
                  <LeaveBalanceRow
                      icon={BedDouble}
                      label="ลาป่วย"
                      granted={userBalances.sickGranted}
                      used={userBalances.sickUsed}
                      remaining={userBalances.sickRemaining}
                      colorClass="bg-orange-100 text-orange-800"
                  />
              </CardContent>
              </Card>
              
              <Card className="col-span-1 md:col-span-1 lg:col-span-2">
                <CardHeader className="flex flex-row items-center justify-center">
                    <CardTitle className="text-xl font-bold text-primary flex items-center justify-center gap-2">
                    {isAdmin ? (
                        <Button
                        variant="ghost"
                        onClick={() => setEditModalOpen(true)}
                        className="text-xl font-bold text-primary p-1 h-auto hover:bg-primary/10"
                        >
                        <UserCheck className="text-green-600 h-6 w-6" />
                        <span>สถานะพนักงาน</span>
                        <Pencil className="h-4 w-4 ml-1 opacity-70" />
                        </Button>
                    ) : (
                        <>
                        <UserCheck className="text-green-600" />
                        <span>สถานะพนักงาน</span>
                        </>
                    )}
                    </CardTitle>
                </CardHeader>
              <CardContent className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
                  <div className="flex flex-col items-center justify-center p-4 rounded-lg bg-indigo-50 border border-indigo-200">
                      <Briefcase className="h-8 w-8 text-indigo-500 mb-2"/>
                      <p className="text-sm text-indigo-700">ตำแหน่ง</p>
                      <p className="font-semibold text-lg text-indigo-900">{displayPosition}</p>
                  </div>
                  <div className="flex flex-col items-center justify-center p-4 rounded-lg bg-teal-50 border border-teal-200">
                      <CalendarClock className="h-8 w-8 text-teal-500 mb-2"/>
                      <p className="text-sm text-teal-700">วันที่เริ่มงาน</p>
                      <p className="font-semibold text-lg text-teal-900">{hireDate}</p>
                  </div>
                  <div className="flex flex-col items-center justify-center p-4 rounded-lg bg-pink-50 border border-pink-200">
                      <Cake className="h-8 w-8 text-pink-500 mb-2"/>
                      <p className="text-sm text-pink-700">อายุงาน</p>
                      <p className="font-semibold text-lg text-pink-900">{currentUserEmployee?.workDuration || "ไม่ได้ระบุ"}</p>
                  </div>
                  {isAdmin && (
                      <div className="col-span-full flex flex-col items-center justify-center p-4 rounded-lg bg-purple-50 border border-purple-200">
                          <p className="font-semibold text-lg text-purple-900">คุณมีสิทธิ์เป็นผู้ดูแลระบบ</p>
                      </div>
                  )}
              </CardContent>
              </Card>
          </div>
        </CardContent>
      </Card>
      {isAdmin && currentUserEmployee && (
        <EditEmployeeModal 
          isOpen={isEditModalOpen}
          setIsOpen={setEditModalOpen}
          employee={currentUserEmployee}
          availablePositionLevels={availablePositionLevels}
        />
      )}
    </>
  );
}
