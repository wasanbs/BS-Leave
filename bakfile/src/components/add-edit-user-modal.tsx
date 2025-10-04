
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
import { useToast } from "@/hooks/use-toast";
import type { Employee } from "@/lib/types";
import { manageUser } from "@/app/actions";

interface AddEditUserModalProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  employeeToEdit?: Employee | null;
  onUserUpdate: () => void;
}

export function AddEditUserModal({ isOpen, setIsOpen, employeeToEdit, onUserUpdate }: AddEditUserModalProps) {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
      name: '',
      email: '',
      position: '',
      hireDate: '',
      password: '',
      confirmPassword: ''
  });

  const isEditing = !!employeeToEdit;

  useEffect(() => {
    if (isOpen) {
      if (isEditing && employeeToEdit) {
        setFormData({
            name: employeeToEdit.name,
            email: employeeToEdit.email,
            position: employeeToEdit.position,
            hireDate: employeeToEdit.hireDate,
            password: '',
            confirmPassword: ''
        });
      } else {
        setFormData({
            name: '',
            email: '',
            position: '',
            hireDate: '',
            password: '',
            confirmPassword: ''
        });
      }
    }
  }, [isOpen, employeeToEdit, isEditing]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const { name, value } = e.target;
      setFormData(prev => ({ ...prev, [name]: value }));
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      toast({
        variant: "destructive",
        title: "ผิดพลาด",
        description: "รหัสผ่านและการยืนยันรหัสผ่านไม่ตรงกัน",
      });
      return;
    }
    if (!isEditing && !formData.password) {
        toast({
            variant: "destructive",
            title: "ผิดพลาด",
            description: "กรุณากรอกรหัสผ่าน",
        });
        return;
    }

    setIsLoading(true);
    
    const formPayload = new FormData();
    formPayload.append('action', isEditing ? 'edit' : 'add');
    formPayload.append('name', formData.name);
    formPayload.append('email', formData.email);
    formPayload.append('position', formData.position);
    formPayload.append('hireDate', formData.hireDate);
    if (isEditing) {
        formPayload.append('originalEmail', employeeToEdit.email);
    }
    if (formData.password) {
        formPayload.append('password', formData.password);
    }

    const result = await manageUser(formPayload);
    setIsLoading(false);

    if (result.success) {
      toast({
        title: "สำเร็จ",
        description: result.message,
      });
      onUserUpdate();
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
      <DialogContent className="sm:max-w-md">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle className="text-center text-2xl font-bold text-primary">
              {isEditing ? 'แก้ไขพนักงาน' : 'เพิ่มพนักงานใหม่'}
            </DialogTitle>
            <DialogDescription className="text-center">
              {isEditing ? `คุณกำลังแก้ไขข้อมูลของ ${employeeToEdit?.name}` : 'สร้างบัญชีพนักงานและผู้ใช้สำหรับเข้าระบบ'}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4 max-h-[60vh] overflow-y-auto px-2">
            <div className="space-y-2">
              <Label htmlFor="name">ชื่อ</Label>
              <Input id="name" name="name" value={formData.name} onChange={handleChange} required className="bg-white" />
            </div>
             <div className="space-y-2">
              <Label htmlFor="email">อีเมล / ชื่อผู้ใช้</Label>
              <Input id="email" name="email" value={formData.email} onChange={handleChange} required className="bg-white" />
            </div>
             <div className="space-y-2">
              <Label htmlFor="position">ตำแหน่ง</Label>
              <Input id="position" name="position" value={formData.position} onChange={handleChange} required className="bg-white" />
            </div>
             <div className="space-y-2">
              <Label htmlFor="hireDate">วันที่เริ่มงาน</Label>
              <Input id="hireDate" name="hireDate" type="date" value={formData.hireDate} onChange={handleChange} required className="bg-white" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">
                รหัสผ่าน {isEditing && '(เว้นว่างไว้หากไม่ต้องการเปลี่ยน)'}
              </Label>
              <Input
                id="password"
                name="password"
                type="password"
                value={formData.password}
                onChange={handleChange}
                required={!isEditing}
                className="bg-white"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirmPassword">ยืนยันรหัสผ่าน</Label>
              <Input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                value={formData.confirmPassword}
                onChange={handleChange}
                required={!isEditing || !!formData.password}
                className="bg-white"
              />
            </div>
          </div>
          <DialogFooter className="pt-4 border-t">
            <DialogClose asChild>
              <Button type="button" variant="secondary">
                ยกเลิก
              </Button>
            </DialogClose>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? 'กำลังบันทึก...' : (isEditing ? 'บันทึกการเปลี่ยนแปลง' : 'เพิ่มพนักงาน')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
