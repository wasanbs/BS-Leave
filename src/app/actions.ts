
"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import {
  addOrUpdateEmployeeAndUser,
  updateLeaveRequest as dbUpdateLeaveRequest,
  addLeaveRequest as dbAddLeaveRequest,
  deleteLeaveRequest as dbDeleteLeaveRequest,
  resignEmployee as dbResignEmployee,
  getEmployees as dbGetEmployees,
  updateAdmins as dbUpdateAdmins,
  updateEmployee as dbUpdateEmployee,
  updateLeavePolicy as dbUpdateLeavePolicy,
  updateConductTopics as dbUpdateConductTopics,
  isAdmin,
  deleteUserAndEmployee,
} from "@/lib/data";
import { getLeaveRequestsRaw } from "@/lib/data-access";
import { leaveOverdraftChecker } from "@/ai/flows/leave";
import type { LeaveRequest, User, LeavePolicy, ConductTopic } from "@/lib/types";
import { auth, signIn, signOut } from "@/auth";

export async function loginAction(formData: FormData): Promise<{ success: boolean; message: string; }> {
  try {
    await signIn("credentials", formData);
    // If signIn is successful, Next.js will redirect, so this part might not be reached.
    // However, if it throws an error, the catch block will handle it.
    return { success: true, message: "Login successful" };
  } catch (error) {
    if (error instanceof Error && error.message.includes("CredentialsSignin")) {
      return { success: false, message: "อีเมล/ชื่อผู้ใช้ หรือรหัสผ่านไม่ถูกต้อง" };
    }
    // For other errors, re-throw them or handle them as needed.
    // It's often better to not expose internal error details to the client.
    console.error("Login Error:", error);
    return { success: false, message: "An unexpected error occurred." };
  }
}

export async function doSignIn(
  provider: string,
  options?: { redirectTo?: string;[key: string]: string }
) {
  await signIn(provider, options);
}

export async function doSignOut() {
    await signOut({redirectTo: "/login"});
}


const leaveRequestSchema = z.object({
  id: z.string().optional(),
  employeeData: z.string().min(1, "ต้องระบุพนักงาน"),
  leaveType: z.enum(["ลาพักร้อน", "ลากิจ", "ลาป่วย"]),
  startDate: z.string().min(1, "ต้องระบุวันที่เริ่มต้น"),
  endDate: z.string().min(1, "ต้องระบุวันที่สิ้นสุด"),
  period: z.enum(["ทั้งวัน", "เช้า", "บ่าย"]),
});

export async function submitLeaveRequest(formData: FormData) {
  const rawData = Object.fromEntries(formData.entries());

  const validatedFields = leaveRequestSchema.safeParse(rawData);
  if (!validatedFields.success) {
    return {
      success: false,
      message: "ข้อมูลไม่ถูกต้อง",
      errors: validatedFields.error.flatten().fieldErrors,
    };
  }

  const { id, employeeData, ...leaveData } = validatedFields.data;
  const { name: employeeName, email: employeeEmail } = JSON.parse(employeeData);
  
  const finalData = {
    ...leaveData,
    employeeName,
    employeeEmail,
  };
  
  let aiSuggestionMessage: string | undefined = undefined;
  try {
    const aiSuggestion = await leaveOverdraftChecker(finalData);

    if (aiSuggestion.overdraft || aiSuggestion.conflict) {
        aiSuggestionMessage = aiSuggestion.reason;
    }
  } catch (error) {
    console.warn("AI check failed, skipping. Error:", error);
  }

  try {
    let result;
    if (id) {
      result = await dbUpdateLeaveRequest(id, finalData as Omit<LeaveRequest, 'id' | 'status' | 'duration'>);
    } else {
      result = await dbAddLeaveRequest(finalData as Omit<LeaveRequest, 'id' | 'status' | 'duration'>);
    }

    if (result.success && aiSuggestionMessage) {
        return {
            ...result,
            message: "บันทึกข้อมูลสำเร็จ แต่มีข้อควรระวัง",
            aiSuggestion: aiSuggestionMessage
        };
    }

    revalidatePath("/");
    revalidatePath("/conduct");
    return result;
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "เกิดข้อผิดพลาดในการบันทึกข้อมูล";
    return { success: false, message: errorMessage };
  }
}

export async function deleteLeaveRequest(id: string) {
  try {
    const result = await dbDeleteLeaveRequest(id);
    revalidatePath("/");
    return result;
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "เกิดข้อผิดพลาดในการลบคำขอ";
    return { success: false, message: errorMessage };
  }
}

export async function resignEmployee(formData: FormData) {
    const rawData = Object.fromEntries(formData.entries());
    const validatedFields = z.object({ employeeEmail: z.string().email() }).safeParse(rawData);

    if (!validatedFields.success) {
        return { success: false, message: "ข้อมูลไม่ถูกต้อง" };
    }
    
    try {
        const result = await dbResignEmployee(validatedFields.data.employeeEmail);
        revalidatePath("/");
        revalidatePath("/conduct");
        return result;
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "เกิดข้อผิดพลาดในการดำเนินการ";
        return { success: false, message: errorMessage };
    }
}


export async function exportLeaveRequestsToCsv() {
    try {
        const requests = await getLeaveRequestsRaw();
        if (!requests.length) {
            return { success: false, message: "ไม่มีข้อมูลให้ Export" };
        }

        const headers = [
            "ID", "Employee Name", "Employee Email", "Leave Type", 
            "Start Date", "End Date", "Period", "Duration", "Status"
        ];
        
        const csvRows = [
            headers.join(','), 
            ...requests.map(req => [
                `"${req.id}"`,
                `"${req.employeeName}"`,
                `"${req.employeeEmail}"`,
                `"${req.leaveType}"`,
                `"${req.startDate}"`,
                `"${req.endDate}"`,
                `"${req.period}"`,
                req.duration,
                `"${req.status}"`
            ].join(','))
        ];
        
        const csvContent = csvRows.join('\n');
        
        return { success: true, csvContent: csvContent, message: "สร้างไฟล์ CSV สำเร็จ" };
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "เกิดข้อผิดพลาดในการ Export";
        return { success: false, message: errorMessage };
    }
}

export async function getCurrentUser(): Promise<User | null> {
  const session = await auth();
  if (!session?.user?.email) {
    return null;
  }
  const user = session.user;

  // Handle special case for admin user
  if (user.email.toLowerCase() === 'admin') {
    return {
      name: 'Admin',
      email: 'admin',
      photoURL: user.image,
      isAdmin: true,
    };
  }
  
  const employees = await getEmployees();
  const employee = employees.find(e => e.email.toLowerCase() === user.email!.toLowerCase());

  // If the logged-in user is not found in the employee list, treat as unauthorized.
  if (!employee || employee.isResigned) {
    return null;
  }

  const userIsAdmin = await isAdmin(user.email);

  return {
    name: employee.name,
    email: user.email,
    photoURL: user.image,
    isAdmin: userIsAdmin,
  };
}

export async function getEmployees() {
  return await dbGetEmployees();
}

const adminManagementSchema = z.object({
  admins: z.string(),
});

export async function updateAdmins(formData: FormData) {
  const rawData = Object.fromEntries(formData.entries());
  const validatedFields = adminManagementSchema.safeParse(rawData);

  if (!validatedFields.success) {
      return { success: false, message: "ข้อมูลไม่ถูกต้อง" };
  }
  
  const adminEmails = validatedFields.data.admins
    .split(/[\n,]+/)
    .map(email => email.trim().toLowerCase())
    .filter(email => email);

  try {
      const result = await dbUpdateAdmins(adminEmails);
      revalidatePath("/");
      revalidatePath("/conduct");
      return result;
  } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "เกิดข้อผิดพลาดในการอัปเดตรายชื่อแอดมิน";
      return { success: false, message: errorMessage };
  }
}

const employeeUpdateSchema = z.object({
  id: z.preprocess((val) => Number(val), z.number()),
  originalEmail: z.string().email(),
  name: z.string().min(1, "ต้องระบุชื่อ"),
  email: z.string().email("รูปแบบอีเมลไม่ถูกต้อง"),
  position: z.string().min(1, "ต้องระบุตำแหน่ง"),
  positionLevel: z.string().min(1, "ต้องระบุระดับตำแหน่ง"),
  hireDate: z.string().min(1, "ต้องระบุวันที่เริ่มงาน"),
  leaveCarryOver: z.preprocess((val) => Number(val), z.number().min(0, "ต้องไม่ติดลบ")),
});


export async function updateEmployee(formData: FormData) {
  const rawData = Object.fromEntries(formData.entries());
  const validatedFields = employeeUpdateSchema.safeParse(rawData);

  if (!validatedFields.success) {
    console.error("Validation Errors:", validatedFields.error.flatten().fieldErrors);
    return { success: false, message: "ข้อมูลไม่ถูกต้อง" };
  }
  
  const { id, originalEmail, ...employeeData } = validatedFields.data;

  try {
    const result = await dbUpdateEmployee(id, employeeData, originalEmail);
    // No revalidate, let client handle refresh to update session
    return result;
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "เกิดข้อผิดพลาดในการอัปเดตข้อมูลพนักงาน";
    return { success: false, message: errorMessage };
  }
}

const leavePolicySchema = z.string().transform((val, ctx) => {
    try {
        return JSON.parse(val) as LeavePolicy;
    } catch {
        ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Invalid JSON format",
        });
        return z.NEVER;
    }
});

export async function updateLeavePolicyAction(formData: FormData) {
    const rawData = { policy: formData.get('policy') };
    const validatedFields = leavePolicySchema.safeParse(rawData.policy);
    
    if (!validatedFields.success) {
        return { success: false, message: "ข้อมูล Policy ไม่ถูกต้อง" };
    }

    try {
        const result = await dbUpdateLeavePolicy(validatedFields.data);
        revalidatePath("/");
        return result;
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "เกิดข้อผิดพลาดในการอัปเดตกฎการลา";
        return { success: false, message: errorMessage };
    }
}

const conductTopicsSchema = z.string().transform((val, ctx) => {
    try {
        return JSON.parse(val) as ConductTopic[];
    } catch {
        ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Invalid JSON format for conduct topics",
        });
        return z.NEVER;
    }
});

export async function saveConductTopics(formData: FormData) {
    const rawData = { topics: formData.get('topics') };
    const validatedFields = conductTopicsSchema.safeParse(rawData.topics);

    if (!validatedFields.success) {
        return { success: false, message: "ข้อมูลข้อปฏิบัติไม่ถูกต้อง" };
    }
    
    try {
        const result = await dbUpdateConductTopics(validatedFields.data);
        revalidatePath("/conduct");
        return result;
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "เกิดข้อผิดพลาดในการบันทึกข้อปฏิบัติ";
        return { success: false, message: errorMessage };
    }
}

const userManagementSchema = z.object({
  action: z.enum(['add', 'edit', 'delete']),
  originalEmail: z.string().optional(),
  name: z.string().min(1, 'ต้องระบุชื่อ'),
  email: z.string().email("รูปแบบอีเมลไม่ถูกต้อง"),
  password: z.string().optional(),
  position: z.string().min(1, "ต้องระบุตำแหน่ง"),
  hireDate: z.string().min(1, "ต้องระบุวันที่เริ่มงาน"),
});


export async function manageUser(formData: FormData) {
  const rawData = Object.fromEntries(formData.entries());
  const validatedFields = userManagementSchema.safeParse(rawData);
  
  if (!validatedFields.success) {
    console.log(validatedFields.error.flatten().fieldErrors);
    return { success: false, message: "ข้อมูลไม่ถูกต้อง", errors: validatedFields.error.flatten().fieldErrors };
  }
  
  const { action, ...data } = validatedFields.data;

  try {
    if (action === 'add' || action === 'edit') {
       if (action === 'add' && (!data.password || data.password.length < 6)) {
         return { success: false, message: "รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร" };
       }
       if (action === 'edit' && data.password && data.password.length < 6) {
         return { success: false, message: "รหัสผ่านใหม่ต้องมีอย่างน้อย 6 ตัวอักษร" };
       }
       
       const result = await addOrUpdateEmployeeAndUser(data, action === 'add');
       // Do not revalidate, let client handle refresh
       return result;
    }

    if (action === 'delete') {
       if (data.email.toLowerCase() === 'admin') {
         return { success: false, message: 'ไม่สามารถลบผู้ใช้ admin ได้' };
       }
       const result = await deleteUserAndEmployee(data.email);
       // Do not revalidate, let client handle refresh
       return result;
    }

    return { success: false, message: 'การดำเนินการไม่ถูกต้อง' };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "เกิดข้อผิดพลาดในการจัดการผู้ใช้";
    return { success: false, message: errorMessage };
  }
}
