
"use client";

import { useState, useEffect } from "react";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { updateEmployee } from "@/app/actions";
import type { Employee } from "@/lib/types";

interface EditEmployeeModalProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  employee: Employee;
  availablePositionLevels: string[];
}

export function EditEmployeeModal({ isOpen, setIsOpen, employee, availablePositionLevels }: EditEmployeeModalProps) {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState(employee);

  useEffect(() => {
    // When the modal is opened, sync the form data with the employee prop
    setFormData(employee);
  }, [employee, isOpen]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (value: string) => {
    setFormData(prev => ({ ...prev, positionLevel: value }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsLoading(true);

    const formPayload = new FormData();
    formPayload.append('id', String(formData.id));
    formPayload.append('name', formData.name);
    formPayload.append('email', formData.email);
    formPayload.append('position', formData.position);
    formPayload.append('positionLevel', formData.positionLevel);
    formPayload.append('hireDate', formData.hireDate);
    formPayload.append('leaveCarryOver', String(formData.leaveCarryOver));
    formPayload.append('originalEmail', employee.email);

    const result = await updateEmployee(formPayload);
    
    setIsLoading(false);

    if (result.success) {
      toast({
        title: "สำเร็จ",
        description: result.message,
      });
      setIsOpen(false);
      // Force a page reload to update the session correctly
      window.location.reload();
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
        className="sm:max-w-md"
        onInteractOutside={(e) => {
          e.preventDefault();
        }}
      >
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle className="text-center text-2xl font-bold text-primary">
              แก้ไขข้อมูลพนักงาน
            </DialogTitle>
            <DialogDescription className="text-center">
              คุณกำลังแก้ไขข้อมูลของ: {employee.name}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4 max-h-[60vh] overflow-y-auto px-2">
            <div className="space-y-2">
              <Label htmlFor="name">ชื่อพนักงาน</Label>
              <Input id="name" name="name" value={formData.name} onChange={handleChange} required className="bg-white" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">อีเมล</Label>
              <Input id="email" name="email" type="email" value={formData.email} onChange={handleChange} required className="bg-white" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="position">แผนก/ตำแหน่ง</Label>
              <Input id="position" name="position" value={formData.position} onChange={handleChange} required className="bg-white" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="positionLevel">ระดับตำแหน่ง (Level)</Label>
               <Select name="positionLevel" value={formData.positionLevel} onValueChange={handleSelectChange} required>
                <SelectTrigger id="positionLevel" className="bg-white">
                  <SelectValue placeholder="เลือกระดับตำแหน่ง" />
                </SelectTrigger>
                <SelectContent>
                  {availablePositionLevels.map((level) => (
                    <SelectItem key={level} value={level}>
                      {level}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
             <div className="space-y-2">
              <Label htmlFor="hireDate">วันที่เริ่มงาน</Label>
              <Input id="hireDate" name="hireDate" type="date" value={formData.hireDate} onChange={handleChange} required className="bg-white" />
            </div>
             <div className="space-y-2">
              <Label htmlFor="leaveCarryOver">วันลาพักร้อนยกยอด</Label>
              <Input id="leaveCarryOver" name="leaveCarryOver" type="number" step="0.5" value={formData.leaveCarryOver} onChange={handleChange} required className="bg-white" />
            </div>
          </div>
          <DialogFooter className="pt-4 border-t">
            <DialogClose asChild>
              <Button type="button" variant="secondary">
                ยกเลิก
              </Button>
            </DialogClose>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? "กำลังบันทึก..." : "บันทึกการเปลี่ยนแปลง"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
