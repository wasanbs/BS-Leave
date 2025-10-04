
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
import { Textarea } from "./ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { updateLeavePolicyAction } from "@/app/actions";
import type { LeavePolicy } from "@/lib/types";

interface LeavePolicyModalProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  policy: LeavePolicy;
}

export function LeavePolicyModal({ isOpen, setIsOpen, policy }: LeavePolicyModalProps) {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [policyJson, setPolicyJson] = useState("");

  useEffect(() => {
    if (isOpen) {
      setPolicyJson(JSON.stringify(policy, null, 2));
    }
  }, [policy, isOpen]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsLoading(true);

    try {
        // Basic JSON validation before submitting
        JSON.parse(policyJson);
    } catch (error) {
        toast({
            variant: "destructive",
            title: "JSON ไม่ถูกต้อง",
            description: "กรุณาตรวจสอบรูปแบบของ JSON",
        });
        setIsLoading(false);
        return;
    }

    const formData = new FormData();
    formData.append('policy', policyJson);

    const result = await updateLeavePolicyAction(formData);
    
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
        className="sm:max-w-lg"
        onInteractOutside={(e) => e.preventDefault()}
      >
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle className="text-center text-2xl font-bold text-primary">
              แก้ไขกฎการคำนวณวันลา
            </DialogTitle>
            <DialogDescription className="text-center">
              แก้ไขข้อมูล JSON เพื่อปรับเปลี่ยนกฎการให้วันลาพักร้อน
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <Textarea 
              name="policy"
              value={policyJson}
              onChange={(e) => setPolicyJson(e.target.value)}
              rows={15}
              className="bg-gray-50 font-mono text-sm"
            />
          </div>
          <DialogFooter className="pt-4 border-t">
            <DialogClose asChild>
              <Button type="button" variant="secondary">
                ยกเลิก
              </Button>
            </DialogClose>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? "กำลังบันทึก..." : "บันทึกกฎ"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
