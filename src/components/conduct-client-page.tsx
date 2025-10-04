
"use client";

import { useState } from "react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Plus, Trash2, Pencil } from "lucide-react";
import { ConductItemModal } from "./conduct-item-modal";
import type { ConductTopic, ConductItem } from "@/lib/types";
import { saveConductTopics } from "@/app/actions";
import { useToast } from "@/hooks/use-toast";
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

interface ConductClientPageProps {
  initialTopics: ConductTopic[];
  isAdmin: boolean;
}

export function ConductClientPage({ initialTopics, isAdmin }: ConductClientPageProps) {
  const [topics, setTopics] = useState<ConductTopic[]>(initialTopics);
  const [isModalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<{ topicId: string; item: ConductItem | { id: string, text: string } } | null>(null);
  const [editingTopicId, setEditingTopicId] = useState<string | null>(null);
  const { toast } = useToast();

  const handleSave = async (updatedTopics: ConductTopic[]) => {
    const formData = new FormData();
    formData.append('topics', JSON.stringify(updatedTopics, null, 2));

    const result = await saveConductTopics(formData);
    if (result.success) {
      toast({ title: "สำเร็จ", description: "บันทึกข้อมูลข้อปฏิบัติเรียบร้อยแล้ว" });
    } else {
      toast({ variant: "destructive", title: "ผิดพลาด", description: result.message });
      // Revert on failure
      setTopics(topics);
    }
  };
  
  const openModalForNewItem = (topicId: string) => {
    setEditingItem({ topicId, item: { id: `item-${Date.now()}`, text: "" } });
    setModalOpen(true);
  };

  const openModalForEditItem = (topicId: string, item: ConductItem) => {
    setEditingItem({ topicId, item });
    setModalOpen(true);
  };
  
  const openModalForNewTopic = () => {
    setEditingTopicId(`topic-${Date.now()}`);
    setModalOpen(true);
  };
  
  const handleSaveItem = (topicId: string, item: ConductItem) => {
    const updatedTopics = [...topics];
    const topicIndex = updatedTopics.findIndex(t => t.id === topicId);
    if (topicIndex === -1) { // New Topic
       updatedTopics.push({ id: topicId, title: item.text, items: [] });
    } else { // Existing Topic
        const itemIndex = updatedTopics[topicIndex].items.findIndex(i => i.id === item.id);
        if (itemIndex > -1) {
            updatedTopics[topicIndex].items[itemIndex] = item;
        } else {
            updatedTopics[topicIndex].items.push(item);
        }
    }
    setTopics(updatedTopics);
    handleSave(updatedTopics);
  };
  
  const handleDeleteItem = (topicId: string, itemId: string) => {
     const updatedTopics = topics.map(topic => {
      if (topic.id === topicId) {
        return { ...topic, items: topic.items.filter(item => item.id !== itemId) };
      }
      return topic;
    });
    setTopics(updatedTopics);
    handleSave(updatedTopics);
  };

  const handleDeleteTopic = (topicId: string) => {
    const updatedTopics = topics.filter(topic => topic.id !== topicId);
    setTopics(updatedTopics);
    handleSave(updatedTopics);
  }

  return (
    <div>
        {isAdmin && (
            <div className="flex justify-end mb-4">
                <Button onClick={openModalForNewTopic}>
                    <Plus className="mr-2 h-4 w-4" /> เพิ่มหัวข้อใหม่
                </Button>
            </div>
        )}
      <Accordion type="multiple" className="w-full" defaultValue={topics.map(t => t.id)}>
        {topics.map((topic) => (
          <AccordionItem key={topic.id} value={topic.id}>
            <AccordionTrigger className="text-xl font-semibold hover:no-underline group">
                <div className="flex items-center justify-between w-full">
                    <span>{topic.title}</span>
                    {isAdmin && (
                        <div className="flex items-center gap-2 mr-4 opacity-0 group-hover:opacity-100 transition-opacity">
                             <Button size="icon" variant="ghost" className="h-8 w-8" onClick={(e) => { e.stopPropagation(); openModalForNewItem(topic.id); }}>
                                <Plus className="h-4 w-4" />
                            </Button>
                             <AlertDialog>
                                <AlertDialogTrigger asChild>
                                     <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive" onClick={(e) => e.stopPropagation()}>
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                    <AlertDialogHeader>
                                    <AlertDialogTitle>ยืนยันการลบหัวข้อ</AlertDialogTitle>
                                    <AlertDialogDescription>
                                        คุณแน่ใจหรือไม่ว่าต้องการลบหัวข้อ &quot;{topic.title}&quot; และรายการทั้งหมดข้างใน?
                                    </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                    <AlertDialogCancel onClick={(e) => e.stopPropagation()}>ยกเลิก</AlertDialogCancel>
                                    <AlertDialogAction onClick={(e) => { e.stopPropagation(); handleDeleteTopic(topic.id) }}>
                                        ยืนยัน
                                    </AlertDialogAction>
                                    </AlertDialogFooter>
                                </AlertDialogContent>
                            </AlertDialog>
                        </div>
                    )}
                </div>
            </AccordionTrigger>
            <AccordionContent>
              <ul className="space-y-3 pl-6 pr-2">
                {topic.items.map((item) => (
                    <li key={item.id} className="group flex justify-between items-center p-3 rounded-md bg-muted/50">
                        <span className="text-base">{item.text}</span>
                        {isAdmin && (
                            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                               <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => openModalForEditItem(topic.id, item)}>
                                    <Pencil className="h-4 w-4"/>
                                </Button>
                                <AlertDialog>
                                    <AlertDialogTrigger asChild>
                                        <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive">
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </AlertDialogTrigger>
                                    <AlertDialogContent>
                                        <AlertDialogHeader>
                                        <AlertDialogTitle>ยืนยันการลบ</AlertDialogTitle>
                                        <AlertDialogDescription>
                                            คุณแน่ใจหรือไม่ว่าต้องการลบรายการนี้?
                                        </AlertDialogDescription>
                                        </AlertDialogHeader>
                                        <AlertDialogFooter>
                                        <AlertDialogCancel>ยกเลิก</AlertDialogCancel>
                                        <AlertDialogAction onClick={() => handleDeleteItem(topic.id, item.id)}>
                                            ยืนยัน
                                        </AlertDialogAction>
                                        </AlertDialogFooter>
                                    </AlertDialogContent>
                                </AlertDialog>
                            </div>
                        )}
                    </li>
                ))}
                 {topic.items.length === 0 && (
                    <li className="text-center text-muted-foreground py-4">
                        ไม่มีรายการในหัวข้อนี้
                    </li>
                 )}
              </ul>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>

      {isAdmin && (isModalOpen || editingTopicId) && (
        <ConductItemModal
            isOpen={isModalOpen || !!editingTopicId}
            setIsOpen={(open) => {
                if (!open) {
                    setModalOpen(false);
                    setEditingItem(null);
                    setEditingTopicId(null);
                }
            }}
            itemToEdit={editingItem?.item}
            topicId={editingItem?.topicId ?? editingTopicId!}
            onSave={handleSaveItem}
            isNewTopic={!!editingTopicId}
        />
      )}
    </div>
  );
}
