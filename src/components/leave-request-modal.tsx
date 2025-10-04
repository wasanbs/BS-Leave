
"use client";

import { useEffect, useState } from "react";
import { format } from "date-fns";
import { Calendar as CalendarIcon } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { submitLeaveRequest } from "@/app/actions";
import type { User, Employee, LeaveRequest } from "@/lib/types";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { Calendar } from "./ui/calendar";
import { cn } from "@/lib/utils";

interface LeaveRequestModalProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  currentUser: User;
  isAdmin: boolean;
  allEmployees: Employee[];
  requestToEdit?: LeaveRequest | null;
}

export function LeaveRequestModal({
  isOpen,
  setIsOpen,
  currentUser,
  isAdmin,
  allEmployees,
  requestToEdit,
}: LeaveRequestModalProps) {
  const [startDate, setStartDate] = useState<Date | undefined>();
  const [endDate, setEndDate] = useState<Date | undefined>();
  const [isHalfDay, setIsHalfDay] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedEmployeeData, setSelectedEmployeeData] = useState<string | undefined>(undefined);
  const { toast } = useToast();

  const isEditing = !!requestToEdit;

  const currentUserDataString = JSON.stringify({ name: currentUser.name, email: currentUser.email });

  useEffect(() => {
    if (isOpen) {
      if (isEditing && requestToEdit) {
        setStartDate(new Date(requestToEdit.startDate));
        setEndDate(new Date(requestToEdit.endDate));
        const periodIsHalfDay = requestToEdit.period === "เช้า" || requestToEdit.period === "บ่าย";
        setIsHalfDay(periodIsHalfDay);
        const employeeData = JSON.stringify({ name: requestToEdit.employeeName, email: requestToEdit.employeeEmail });
        setSelectedEmployeeData(employeeData);
      } else {
        // Reset for new request
        setStartDate(undefined);
        setEndDate(undefined);
        setIsHalfDay(false);
        setSelectedEmployeeData(currentUserDataString);
      }
    }
  }, [isOpen, isEditing, requestToEdit, currentUserDataString]);


  const handlePeriodChange = (value: string) => {
    const periodIsHalfDay = value === "เช้า" || value === "บ่าย";
    setIsHalfDay(periodIsHalfDay);
    if (periodIsHalfDay && startDate) {
      setEndDate(startDate);
    }
  };

  const handleStartDateChange = (date: Date | undefined) => {
    setStartDate(date);
    if (isHalfDay) {
      setEndDate(date);
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsLoading(true);

    const formData = new FormData(event.currentTarget);
    if (isEditing && requestToEdit) {
      formData.append('id', requestToEdit.id);
    }
    // Append dates in the correct format
    if (startDate) {
        formData.append('startDate', format(startDate, 'yyyy-MM-dd'));
    }
    if (endDate) {
        formData.append('endDate', format(endDate, 'yyyy-MM-dd'));
    }
    
    const result = await submitLeaveRequest(formData);
    
    setIsLoading(false);

    if (result?.success) {
      toast({
        title: "สำเร็จ",
        description: result.message,
      });
      if (result.aiSuggestion) {
        toast({
            variant: "destructive",
            title: "ข้อควรระวังจาก AI",
            description: result.aiSuggestion,
            duration: 9000,
        });
      }
      setIsOpen(false);
    } else {
      let description = result?.message ?? 'เกิดข้อผิดพลาดที่ไม่รู้จัก';
      if (result?.aiSuggestion) {
        description = result.aiSuggestion;
      }
      toast({
        variant: "destructive",
        title: "ผิดพลาด",
        description: description,
        duration: 9000,
      });
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent 
        className="sm:max-w-[425px]"
        onInteractOutside={(e) => {
            e.preventDefault();
        }}
      >
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle className="text-center text-2xl font-bold text-primary">
              {isEditing ? 'แก้ไขข้อมูลวันลา' : 'ลงบันทึกวันลา'}
            </DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label className="text-right">
                ชื่อพนักงาน
              </Label>
              {isAdmin ? (
                <Select 
                  name="employeeData" 
                  required
                  value={selectedEmployeeData}
                  onValueChange={setSelectedEmployeeData}
                >
                  <SelectTrigger className="col-span-3 bg-white">
                    <SelectValue placeholder="เลือกพนักงาน" />
                  </SelectTrigger>
                  <SelectContent>
                    {allEmployees
                      .filter(emp => !emp.isResigned)
                      .map(emp => (
                        <SelectItem key={emp.id} value={JSON.stringify({ name: emp.name, email: emp.email })}>
                          {emp.name}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              ) : (
                <>
                  <input
                    defaultValue={currentUser.name || ""}
                    className="col-span-3 bg-gray-100 border-gray-300 rounded-md p-2 text-sm"
                    readOnly
                  />
                  <input type="hidden" name="employeeData" value={currentUserDataString} />
                </>
              )}
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label className="text-right">
                ประเภทการลา
              </Label>
              <Select name="leaveType" required defaultValue={isEditing ? requestToEdit?.leaveType : undefined}>
                <SelectTrigger className="col-span-3 bg-white">
                  <SelectValue placeholder="เลือกประเภท" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ลาพักร้อน">ลาพักร้อน</SelectItem>
                  <SelectItem value="ลากิจ">ลากิจ</SelectItem>
                  <SelectItem value="ลาป่วย">ลาป่วย</SelectItem>
                </SelectContent>
              </Select>
            </div>
             <div className="grid grid-cols-4 items-center gap-4">
                <Label className="text-right">
                    ช่วงเวลา
                </Label>
                <Select name="period" defaultValue={isEditing ? requestToEdit?.period : "ทั้งวัน"} onValueChange={handlePeriodChange} required>
                    <SelectTrigger className="col-span-3 bg-white">
                    <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                    <SelectItem value="ทั้งวัน">ทั้งวัน</SelectItem>
                    <SelectItem value="เช้า">เช้า</SelectItem>
                    <SelectItem value="บ่าย">บ่าย</SelectItem>
                    </SelectContent>
                </Select>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
                <Label className="text-right">
                    ลาวันที่
                </Label>
                <Popover>
                    <PopoverTrigger asChild>
                    <Button
                        variant={"outline"}
                        className={cn(
                        "col-span-3 justify-start text-left font-normal bg-white",
                        !startDate && "text-muted-foreground"
                        )}
                    >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {startDate ? format(startDate, "dd/MM/yyyy") : <span>เลือกวันที่</span>}
                    </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                    <Calendar
                        mode="single"
                        selected={startDate}
                        onSelect={handleStartDateChange}
                        initialFocus
                      />
                    </PopoverContent>
                </Popover>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label className="text-right">
                ถึงวันที่
              </Label>
              <Popover>
                    <PopoverTrigger asChild>
                    <Button
                        variant={"outline"}
                        disabled={isHalfDay}
                        className={cn(
                        "col-span-3 justify-start text-left font-normal bg-white",
                        !endDate && "text-muted-foreground"
                        )}
                    >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {endDate ? format(endDate, "dd/MM/yyyy") : <span>เลือกวันที่</span>}
                    </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                    <Calendar
                        mode="single"
                        selected={endDate}
                        onSelect={setEndDate}
                        disabled={(date) =>
                            startDate ? date < startDate : false
                        }
                        initialFocus
                      />
                    </PopoverContent>
                </Popover>
            </div>
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="secondary">
                ยกเลิก
              </Button>
            </DialogClose>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? "กำลังบันทึก..." : (isEditing ? "อัปเดตข้อมูล" : "บันทึกข้อมูล")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
