
'use server';

/**
 * @fileOverview A Genkit flow to check for leave request issues.
 *
 * - leaveOverdraftChecker - A function that checks if a leave request will result in an overdraft or conflict with company events.
 * - leaveOverdraftCheckerFlow - The Genkit flow implementation.
 */

import {ai} from '@/ai/genkit';
import {z} from 'zod';
import { getLeaveData, getEmployees } from '@/lib/data';
import { getLeaveRequestsRaw } from '@/lib/data-access';

// Mock company events data
const companyEvents = [
    { name: "Company Town Hall", date: "2024-12-20" },
    { name: "Project Deadline", date: "2024-11-15" },
];

const LeaveOverdraftInputSchema = z.object({
    leaveType: z.enum(['ลาพักร้อน', 'ลากิจ', 'ลาป่วย']),
    startDate: z.string(),
    endDate: z.string(),
    period: z.enum(["ทั้งวัน", "เช้า", "บ่าย"]),
    employeeName: z.string(),
});

const LeaveOverdraftOutputSchema = z.object({
    overdraft: z.boolean(),
    conflict: z.boolean(),
    reason: z.string().optional(),
});

export type LeaveOverdraftInput = z.infer<typeof LeaveOverdraftInputSchema>;
export type LeaveOverdraftOutput = z.infer<typeof LeaveOverdraftOutputSchema>;

export async function leaveOverdraftChecker(input: LeaveOverdraftInput): Promise<LeaveOverdraftOutput> {
  return leaveOverdraftCheckerFlow(input);
}

const leaveOverdraftCheckerFlow = ai.defineFlow(
  {
    name: 'leaveOverdraftCheckerFlow',
    inputSchema: LeaveOverdraftInputSchema,
    outputSchema: LeaveOverdraftOutputSchema,
  },
  async (request) => {
    const employees = await getEmployees();
    const employee = employees.find(e => e.name === request.employeeName);
    
    if (!employee || !employee.email) {
        return { overdraft: false, conflict: false, reason: "ไม่พบข้อมูลพนักงาน" };
    }

    const user = { name: employee.name, email: employee.email };
    // Pass false for isAdmin since we are checking for a specific user.
    const { currentUserLeaveBalances } = await getLeaveData(user, false);

    let duration = (new Date(request.endDate).getTime() - new Date(request.startDate).getTime()) / (1000 * 60 * 60 * 24) + 1;
    if (request.period !== 'ทั้งวัน') {
      duration = 0.5;
    }

    let overdraft = false;
    let reason = "";

    if (request.leaveType === 'ลาพักร้อน' && currentUserLeaveBalances.annualLeaveRemaining < duration) {
      overdraft = true;
      reason += `คุณกำลังขอลาพักร้อน ${duration} วัน แต่เหลือวันลาเพียง ${currentUserLeaveBalances.annualLeaveRemaining.toFixed(1)} วัน อาจทำให้วันลาของคุณติดลบ`;
    }
    if (request.leaveType === 'ลากิจ' && currentUserLeaveBalances.personalLeaveRemaining < duration) {
        overdraft = true;
        reason += `คุณกำลังขอลากิจ ${duration} วัน แต่เหลือวันลาเพียง ${currentUserLeaveBalances.personalLeaveRemaining.toFixed(1)} วัน อาจทำให้วันลาของคุณติดลบ`;
    }

    let conflict = false;
    const requestStartDate = new Date(request.startDate);
    const requestEndDate = new Date(request.endDate);

    for (const event of companyEvents) {
        const eventDate = new Date(event.date);
        if (eventDate >= requestStartDate && eventDate <= requestEndDate) {
            conflict = true;
            reason += `${reason ? " นอกจากนี้," : ""} ช่วงเวลาที่คุณขอลาตรงกับกิจกรรมของบริษัท: ${event.name} ในวันที่ ${event.date}.`;
            break;
        }
    }

    return {
        overdraft,
        conflict,
        reason: reason || undefined,
    }
  }
);
