
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  PlusCircle,
  UserPlus,
  UserMinus,
  ShieldCheck,
  BookMarked,
  Users,
} from "lucide-react";
import { LeaveRequestModal } from "./leave-request-modal";
import { ResignEmployeeModal } from "./resign-employee-modal";
import { AdminManagementModal } from "./admin-management-modal";
import type { Employee, User, LeavePolicy } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import { CardContent, CardHeader, CardTitle } from "./ui/card";
import { LeavePolicyModal } from "./leave-policy-modal";
import { UserManagementModal } from "./user-management-modal";


interface QuickActionsProps {
  isAdmin: boolean;
  allEmployees: Employee[];
  currentUser: User;
  admins: string[];
  leavePolicy: LeavePolicy;
}

export function QuickActions({ isAdmin, allEmployees, currentUser, admins, leavePolicy }: QuickActionsProps) {
  const [isLeaveModalOpen, setLeaveModalOpen] = useState(false);
  const [isResignEmployeeModalOpen, setResignEmployeeModalOpen] = useState(false);
  const [isAdminManagementModalOpen, setAdminManagementModalOpen] = useState(false);
  const [isLeavePolicyModalOpen, setLeavePolicyModalOpen] = useState(false);
  const [isUserManagementModalOpen, setUserManagementModalOpen] = useState(false);

  const { toast } = useToast();

  return (
    <>
      <CardHeader>
        <CardTitle className="text-xl font-bold text-primary text-center">
          การดำเนินการด่วน
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 justify-center">
          <Button onClick={() => setLeaveModalOpen(true)} className="font-bold">
            <PlusCircle className="mr-2 h-4 w-4" /> ลงวันลา
          </Button>
          {isAdmin && (
            <>
              <Button
                variant="secondary"
                className="bg-cyan-100 text-cyan-800 hover:bg-cyan-200 font-bold"
                onClick={() => setUserManagementModalOpen(true)}
              >
                <Users className="mr-2 h-4 w-4" /> จัดการพนักงาน
              </Button>
              <Button
                variant="destructive"
                onClick={() => setResignEmployeeModalOpen(true)}
                className="font-bold"
              >
                <UserMinus className="mr-2 h-4 w-4" /> จัดการลาออก
              </Button>
              <Button
                variant="secondary"
                className="bg-purple-100 text-purple-800 hover:bg-purple-200 font-bold"
                onClick={() => setAdminManagementModalOpen(true)}
              >
                <ShieldCheck className="mr-2 h-4 w-4" /> จัดการแอดมิน
              </Button>
              <Button
                variant="secondary"
                className="bg-teal-100 text-teal-800 hover:bg-teal-200 font-bold"
                onClick={() => setLeavePolicyModalOpen(true)}
              >
                <BookMarked className="mr-2 h-4 w-4" /> แก้ไขกฎการลา
              </Button>
            </>
          )}
        </div>
      </CardContent>

      <LeaveRequestModal
        isOpen={isLeaveModalOpen}
        setIsOpen={setLeaveModalOpen}
        currentUser={currentUser}
        isAdmin={isAdmin}
        allEmployees={allEmployees}
      />
      {isAdmin && (
        <>
          <ResignEmployeeModal
            isOpen={isResignEmployeeModalOpen}
            setIsOpen={setResignEmployeeModalOpen}
            employees={allEmployees.filter((e) => !e.isResigned)}
          />
          <AdminManagementModal
            isOpen={isAdminManagementModalOpen}
            setIsOpen={setAdminManagementModalOpen}
            admins={admins}
          />
           <UserManagementModal
            isOpen={isUserManagementModalOpen}
            setIsOpen={setUserManagementModalOpen}
          />
          <LeavePolicyModal
            isOpen={isLeavePolicyModalOpen}
            setIsOpen={setLeavePolicyModalOpen}
            policy={leavePolicy}
          />
        </>
      )}
    </>
  );
}
