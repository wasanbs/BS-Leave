
"use client";

import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import type { ConductItem } from "@/lib/types";

interface ConductItemModalProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  onSave: (topicId: string, item: ConductItem) => void;
  itemToEdit?: ConductItem | { id: string; text: string };
  topicId: string;
  isNewTopic?: boolean;
}

export function ConductItemModal({ isOpen, setIsOpen, onSave, itemToEdit, topicId, isNewTopic = false }: ConductItemModalProps) {
  const [text, setText] = useState("");

  useEffect(() => {
    if (itemToEdit) {
      setText(itemToEdit.text);
    } else {
      setText("");
    }
  }, [itemToEdit, isOpen]);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (text.trim()) {
      onSave(topicId, {
        id: itemToEdit?.id || `item-${Date.now()}`,
        text: text.trim(),
      });
      setIsOpen(false);
    }
  };

  const title = isNewTopic 
    ? "สร้างหัวข้อใหม่" 
    : itemToEdit?.text 
      ? "แก้ไขรายการ" 
      : "เพิ่มรายการใหม่";
  
  const label = isNewTopic ? "ชื่อหัวข้อ" : "เนื้อหารายการ";

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle className="text-center text-2xl font-bold text-primary">{title}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="conduct-text">{label}</Label>
              <Textarea
                id="conduct-text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                required
                className="bg-white min-h-[120px]"
                rows={isNewTopic ? 1 : 4}
              />
            </div>
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="secondary">
                ยกเลิก
              </Button>
            </DialogClose>
            <Button type="submit">บันทึก</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
