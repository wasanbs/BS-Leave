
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
import { useToast } from "@/hooks/use-toast";
import { getEmployees } from "@/app/actions";
import type { Employee } from "@/lib/types";
import { PlusCircle, Pencil, Trash2 } from "lucide-react";
import { AddEditUserModal } from "./add-edit-user-modal";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { manageUser } from "@/app/actions";

interface UserManagementModalProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}

export function UserManagementModal({ isOpen, setIsOpen }: UserManagementModalProps) {
  const { toast } = useToast();
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubModalOpen, setSubModalOpen] = useState(false);
  const [employeeToEdit, setEmployeeToEdit] = useState<Employee | null>(null);

  const fetchEmployeesAndRefresh = async () => {
    setIsLoading(true);
    try {
      // Don't reload the whole window, just fetch the new list
      const employeeList = await getEmployees();
      setEmployees(employeeList.filter(e => !e.isResigned));
      window.location.reload(); // Still need to reload to force session update
    } catch (error) {
      toast({ variant: "destructive", title: "ผิดพลาด", description: "ไม่สามารถโหลดรายชื่อพนักงานได้" });
    } finally {
      setIsLoading(false);
    }
  };

  const fetchEmployees = async () => {
    setIsLoading(true);
    try {
      const employeeList = await getEmployees();
      setEmployees(employeeList.filter(e => !e.isResigned));
    } catch (error) {
      toast({ variant: "destructive", title: "ผิดพลาด", description: "ไม่สามารถโหลดรายชื่อพนักงานได้" });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchEmployees();
    }
  }, [isOpen]);

  const handleOpenAddModal = () => {
    setEmployeeToEdit(null);
    setSubModalOpen(true);
  };

  const handleOpenEditModal = (employee: Employee) => {
    setEmployeeToEdit(employee);
    setSubModalOpen(true);
  };
  
  const handleDeleteUser = async (email: string, name: string) => {
    const formData = new FormData();
    formData.append('action', 'delete');
    // These fields are needed to satisfy the schema, even if not used directly for delete logic
    formData.append('email', email);
    formData.append('name', name);
    formData.append('position', 'dummy');
    formData.append('hireDate', '2000-01-01');

    const result = await manageUser(formData);

    if (result.success) {
      toast({ title: "สำเร็จ", description: result.message });
      fetchEmployees(); // Refresh the list without reloading the whole page
    } else {
      toast({ variant: "destructive", title: "ผิดพลาด", description: result.message });
    }
  };

  return (
    <>
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-center text-2xl font-bold text-primary">
              จัดการพนักงานและผู้ใช้
            </DialogTitle>
            <DialogDescription className="text-center">
              เพิ่ม, แก้ไข หรือลบข้อมูลพนักงานและบัญชีผู้ใช้
            </DialogDescription>
          </DialogHeader>
          <div className="py-4 max-h-[60vh] overflow-y-auto px-2 space-y-2">
            <Button onClick={handleOpenAddModal} className="w-full mb-4">
                <PlusCircle className="mr-2 h-4 w-4" /> เพิ่มพนักงานใหม่
            </Button>
            {isLoading ? (
              <p className="text-center">กำลังโหลด...</p>
            ) : (
              <div className="space-y-2">
                {employees.map((employee) => (
                  <div key={employee.email} className="flex items-center justify-between p-3 rounded-lg bg-muted/50 border">
                    <div>
                        <p className="font-medium">{employee.name}</p>
                        <p className="text-xs text-muted-foreground">{employee.email}</p>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button variant="ghost" size="icon" onClick={() => handleOpenEditModal(employee)}>
                        <Pencil className="h-4 w-4 text-blue-600" />
                      </Button>
                       <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="icon" disabled={employee.email.toLowerCase() === 'admin'}>
                                <Trash2 className="h-4 w-4 text-red-600" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>ยืนยันการลบ</AlertDialogTitle>
                              <AlertDialogDescription>
                                คุณแน่ใจหรือไม่ว่าต้องการลบพนักงาน "{employee.name}"? การกระทำนี้จะลบบัญชีผู้ใช้และข้อมูลทั้งหมดของพนักงานคนนี้
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>ยกเลิก</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleDeleteUser(employee.email, employee.name)}>
                                ยืนยัน
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          <DialogFooter className="pt-4 border-t">
            <DialogClose asChild>
              <Button type="button" variant="secondary">
                ปิด
              </Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      <AddEditUserModal
        isOpen={isSubModalOpen}
        setIsOpen={setSubModalOpen}
        employeeToEdit={employeeToEdit}
        onUserUpdate={fetchEmployeesAndRefresh}
      />
    </>
  );
}
