"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
  DialogDescription,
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
import type { Employee } from "@/lib/types";
import { resignEmployee } from "@/app/actions";
import { useState } from "react";

interface ResignEmployeeModalProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  employees: Employee[];
}

export function ResignEmployeeModal({
  isOpen,
  setIsOpen,
  employees,
}: ResignEmployeeModalProps) {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsLoading(true);

    const formData = new FormData(event.currentTarget);
    const result = await resignEmployee(formData);
    
    setIsLoading(false);

    if (result.success) {
      toast({
        title: "สำเร็จ",
        description: result.message,
      });
      setIsOpen(false);
    } else {
      toast({
        variant: "destructive",
        title: "ผิดพลาด",
        description: result.message,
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
              จัดการพนักงานลาออก
            </DialogTitle>
            <DialogDescription className="text-center">
              เลือกพนักงานเพื่ออัปเดตสถานะเป็น &quot;ลาออก&quot;
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="employeeEmail">อีเมลพนักงาน</Label>
              <Select name="employeeEmail" required>
                <SelectTrigger className="bg-white">
                  <SelectValue placeholder="เลือกพนักงาน" />
                </SelectTrigger>
                <SelectContent>
                  {employees.map((emp) => (
                    <SelectItem key={emp.id} value={emp.email}>
                      {emp.name} ({emp.email})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="secondary">
                ยกเลิก
              </Button>
            </DialogClose>
            <Button type="submit" variant="destructive" disabled={isLoading}>
              {isLoading ? "กำลังบันทึก..." : "ยืนยันสถานะลาออก"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
