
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
import { Textarea } from "./ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { updateAdmins } from "@/app/actions";
import { useState, useEffect } from "react";
import { Users } from "lucide-react";

interface AdminManagementModalProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  admins: string[];
}

export function AdminManagementModal({ isOpen, setIsOpen, admins }: AdminManagementModalProps) {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [adminList, setAdminList] = useState(admins.join("\n"));

  useEffect(() => {
    // This ensures the textarea updates if the `admins` prop changes
    // from the server, for example, after an update.
    setAdminList(admins.join("\n"));
  }, [admins, isOpen]);


  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsLoading(true);
    const formData = new FormData(event.currentTarget);
    const result = await updateAdmins(formData);
    setIsLoading(false);

    if (result.success) {
      toast({
        title: "สำเร็จ",
        description: "อัปเดตรายชื่อแอดมินเรียบร้อยแล้ว",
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
              จัดการสิทธิ์ผู้ดูแลระบบ
            </DialogTitle>
             <DialogDescription className="text-center">
                เพิ่มหรือลบอีเมลของผู้ดูแลระบบ
              </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
             <div>
                <h3 className="font-medium mb-2 flex items-center gap-2"><Users />รายชื่อแอดมินปัจจุบัน:</h3>
                <Textarea 
                name="admins"
                rows={6}
                className="bg-gray-50"
                value={adminList}
                onChange={(e) => setAdminList(e.target.value)}
                placeholder="กรอกอีเมลแอดมิน โดยใช้ , หรือขึ้นบรรทัดใหม่ในการแบ่ง"
                />
                <p className="text-xs text-muted-foreground mt-1">
                (กรอกอีเมลโดยคั่นด้วยเครื่องหมาย , หรือขึ้นบรรทัดใหม่)
                </p>
            </div>
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="secondary">
                ยกเลิก
              </Button>
            </DialogClose>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? 'กำลังบันทึก...' : 'บันทึกรายชื่อแอดมิน'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
