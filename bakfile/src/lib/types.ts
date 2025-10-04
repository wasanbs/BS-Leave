
export interface Employee {
  id: number;
  name: string;
  email: string;
  position: string; // e.g., "Engineer", "Manager"
  positionLevel: string; // e.g., "S1", "M2"
  isResigned: boolean;
  hireDate: string;
  workDuration: string;
  workDurationInYears: number;
  leaveCarryOver: number;
}

export interface LeaveRequest {
  id: string;
  employeeName: string;
  employeeEmail: string;
  leaveType: "ลาพักร้อน" | "ลากิจ" | "ลาป่วย";
  startDate: string;
  endDate: string;
  period: "ทั้งวัน" | "เช้า" | "บ่าย";
  duration: number;
  status: "อนุมัติ" | "รออนุมัติ" | "ไม่อนุมัติ";
  isResigned?: boolean;
}

export interface LeaveBalance {
  annualGranted: number;
  annualUsed: number;
  annualRemaining: number;
  personalGranted: number;
  personalUsed: number;
  personalRemaining: number;
  sickGranted: number;
  sickUsed: number;
  sickRemaining: number;
  leaveCarryOver: number;
}

export interface CompanyLeaveSummary {
  totalAnnualLeaveUsed: number;
  totalAnnualLeaveGranted: number;
  totalAnnualLeaveRemaining: number;
  totalPersonalLeaveUsed: number;
  totalPersonalLeaveGranted: number;
  totalPersonalLeaveRemaining: number;
  totalSickLeaveUsed: number;
  totalSickLeaveGranted: number;
  totalSickLeaveRemaining: number;
}

export interface User {
  id?: string;
  name?: string | null;
  email?: string | null;
  image?: string | null;
  photoURL?: string | null;
  isAdmin?: boolean;
}

export interface SystemUser {
  email: string;
  password?: string;
}

export type ChartConfig = {
  [k in string]: {
    label?: React.ReactNode
    icon?: React.ComponentType
  } & (
    | { color?: string; theme?: never }
    | { color?: never; theme: Record<string, string> }
  )
}

export interface LeavePolicyRule {
    minYears: number;
    days: number;
}

export interface LeavePolicy {
    staff: Record<string, LeavePolicyRule>;
    manager: Record<string, LeavePolicyRule>;
    default: number;
}

export interface Holiday {
    date: string;
    name: string;
}

export interface ConductItem {
    id: string;
    text: string;
}

export interface ConductTopic {
    id: string;
    title: string;
    items: ConductItem[];
}
