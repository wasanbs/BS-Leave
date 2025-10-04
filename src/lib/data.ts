
'use server';

import { differenceInYears, differenceInMonths } from 'date-fns';
import type { Employee, LeaveRequest, CompanyLeaveSummary, User, LeavePolicy, Holiday, ConductTopic, SystemUser } from './types';
import { 
    getEmployeesRaw, 
    getLeaveRequestsRaw, 
    getAdminsRaw, 
    getLeavePolicyRaw, 
    getHolidaysRaw, 
    getConductTopicsRaw, 
    getUsersRaw,
    addLeaveRequestRaw,
    updateLeaveRequestRaw,
    deleteLeaveRequestRaw,
    addEmployeeRaw,
    updateEmployeeByDocId,
    getEmployeeByEmail,
    writeAdmins,
    writeLeavePolicy,
    writeConductTopics,
    writeUserRaw,
    deleteUserRaw,
} from './data-access';

// --- Helper Functions ---
async function getAnnualLeaveGranted(positionLevel: string, workDurationInYears: number): Promise<number> {
    const policy = await getLeavePolicyRaw();
    
    const levelType = positionLevel.charAt(0).toUpperCase();

    let rules: Record<string, { minYears: number; days: number }> | undefined;
    if (levelType === 'S') {
        rules = policy.staff;
    } else if (levelType === 'M') {
        rules = policy.manager;
    }

    if (rules && rules[positionLevel]) {
        return rules[positionLevel].days;
    }
    
    return policy.default; 
}


// --- Data Fetching Functions ---

export async function getEmployees(): Promise<Employee[]> {
    const employeesRaw = await getEmployeesRaw();
    return employeesRaw.map(emp => {
        const hireDate = new Date(emp.hireDate);
        let workDuration = "N/A";
        let workDurationInYears = 0;

        if (emp.hireDate && !isNaN(hireDate.getTime())) {
            const now = new Date();
            workDurationInYears = differenceInYears(now, hireDate);
            const totalMonths = differenceInMonths(now, hireDate);
            const years = Math.floor(totalMonths / 12);
            const months = totalMonths % 12;
            workDuration = `${years} ปี ${months} เดือน`;
        }

        return { 
            ...emp, 
            workDuration, 
            workDurationInYears 
        };
    });
}

export async function getAdmins(): Promise<string[]> {
    return getAdminsRaw();
}

export async function isAdmin(email: string | undefined): Promise<boolean> {
    if (!email) return false;
    const admins = await getAdmins();
    return admins.includes(email.toLowerCase());
}

export async function getHolidays(): Promise<{ holidays: Holiday[] }> {
    const holidays = await getHolidaysRaw();
    return { holidays };
}

export async function getConductData(): Promise<{ topics: ConductTopic[] }> {
    const topics = await getConductTopicsRaw();
    return { topics };
}

export async function getUsers(): Promise<SystemUser[]> {
    return getUsersRaw();
}


export async function getLeaveData(currentUser: User | null, isAdminFlag: boolean) {
  const [employees, leaveRequests, allAdmins, leavePolicy] = await Promise.all([
    getEmployees(),
    getLeaveRequestsRaw(),
    getAdmins(),
    getLeavePolicyRaw(),
  ]);

  const emptyBalance = {
      annualGranted: 0, annualUsed: 0, annualRemaining: 0,
      personalGranted: 0, personalUsed: 0, personalRemaining: 0,
      sickGranted: 0, sickUsed: 0, sickRemaining: 0,
      leaveCarryOver: 0,
  };

  const emptyCompanySummary: CompanyLeaveSummary = { totalAnnualLeaveGranted: 0, totalAnnualLeaveUsed: 0, totalAnnualLeaveRemaining: 0, totalPersonalLeaveGranted: 0, totalPersonalLeaveUsed: 0, totalPersonalLeaveRemaining: 0, totalSickLeaveGranted: 0, totalSickLeaveUsed: 0, totalSickLeaveRemaining: 0 };
  
  if (!currentUser || !currentUser.email) {
      return {
          leaveRequests: [], employees: [],
          currentUserLeaveBalances: emptyBalance,
          companyLeaveSummary: emptyCompanySummary,
          currentUserName: "Guest",
          currentUserEmail: "",
          admins: [],
          leavePolicy: {} as LeavePolicy,
      };
  }
  
  const currentUserEmail = currentUser.email.toLowerCase();
  const currentEmployee = employees.find(e => e.email.toLowerCase() === currentUserEmail);

  const currentUserLeaveBalances = await (async () => {
        if (!currentEmployee) return emptyBalance;
        
        const currentYear = new Date().getFullYear();
        const userRequestsThisYear = leaveRequests.filter(r => 
            r.employeeEmail.toLowerCase() === currentUserEmail &&
            new Date(r.startDate).getFullYear() === currentYear
        );
        
        const annualGranted = await getAnnualLeaveGranted(currentEmployee.positionLevel, currentEmployee.workDurationInYears);
        const usedAnnual = userRequestsThisYear.filter(r => r.leaveType === 'ลาพักร้อน').reduce((sum, r) => sum + r.duration, 0);
        const usedPersonal = userRequestsThisYear.filter(r => r.leaveType === 'ลากิจ').reduce((sum, r) => sum + r.duration, 0);
        const usedSick = userRequestsThisYear.filter(r => r.leaveType === 'ลาป่วย').reduce((sum, r) => sum + r.duration, 0);

        return {
          annualGranted: annualGranted,
          annualUsed: usedAnnual,
          annualRemaining: (annualGranted + currentEmployee.leaveCarryOver) - usedAnnual,
          personalGranted: 6,
          personalUsed: usedPersonal,
          personalRemaining: 6 - usedPersonal,
          sickGranted: 30,
          usedSick: usedSick,
          sickRemaining: 30 - usedSick,
          leaveCarryOver: currentEmployee.leaveCarryOver,
        };
      })();

  let companyLeaveSummary: CompanyLeaveSummary = { ...emptyCompanySummary };

  if (isAdminFlag) {
     const currentYear = new Date().getFullYear();
     const requestsThisYear = leaveRequests.filter(r => new Date(r.startDate).getFullYear() === currentYear);

    for (const emp of employees.filter(e => !e.isResigned)) {
      const annualGranted = await getAnnualLeaveGranted(emp.positionLevel, emp.workDurationInYears);
      companyLeaveSummary.totalAnnualLeaveGranted += (annualGranted + emp.leaveCarryOver);
      companyLeaveSummary.totalPersonalLeaveGranted += 6;
      companyLeaveSummary.totalSickLeaveGranted += 30;
    }

    requestsThisYear.forEach(req => {
        const employee = employees.find(e => e.email.toLowerCase() === req.employeeEmail.toLowerCase());
        if (employee && !employee.isResigned) {
            if (req.leaveType === 'ลาพักร้อน') companyLeaveSummary.totalAnnualLeaveUsed += req.duration;
            if (req.leaveType === 'ลากิจ') companyLeaveSummary.totalPersonalLeaveUsed += req.duration;
            if (req.leaveType === 'ลาป่วย') companyLeaveSummary.totalSickLeaveUsed += req.duration;
        }
    });
    
    companyLeaveSummary.totalAnnualLeaveRemaining = companyLeaveSummary.totalAnnualLeaveGranted - companyLeaveSummary.totalAnnualLeaveUsed;
    companyLeaveSummary.totalPersonalLeaveRemaining = companyLeaveSummary.totalPersonalLeaveGranted - companyLeaveSummary.totalPersonalLeaveUsed;
    companyLeaveSummary.totalSickLeaveRemaining = companyLeaveSummary.totalSickLeaveGranted - companyLeaveSummary.totalSickLeaveUsed;
  }
  
  const sortedLeaveRequests = [...leaveRequests]
    .map(req => {
        const emp = employees.find(e => e.email.toLowerCase() === req.employeeEmail.toLowerCase());
        return {...req, isResigned: emp?.isResigned || false };
    })
    .sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime());
  
  return { 
    leaveRequests: sortedLeaveRequests, 
    employees, 
    currentUserLeaveBalances, 
    companyLeaveSummary, 
    currentUserName: currentUser.name || "User",
    currentUserEmail,
    admins: allAdmins,
    leavePolicy,
  };
}


// --- Data Mutation Functions ---

export async function addLeaveRequest(formData: Omit<LeaveRequest, 'id' | 'status' | 'duration'>) {
    const startDate = new Date(formData.startDate);
    const endDate = new Date(formData.endDate);

    if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) return { success: false, message: 'รูปแบบวันที่ไม่ถูกต้อง' };
    if (endDate < startDate) return { success: false, message: 'วันที่สิ้นสุดต้องไม่มาก่อนวันที่เริ่มต้น' };
    
    let duration = 0;
    if (formData.period !== 'ทั้งวัน') {
        duration = 0.5;
    } else {
        const diffTime = Math.abs(endDate.getTime() - startDate.getTime());
        duration = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    }
    
    const newLeaveRequestData = {
        ...formData,
        employeeEmail: formData.employeeEmail.toLowerCase(),
        duration: duration,
        status: 'อนุมัติ', // Auto-approve for now
    };

    await addLeaveRequestRaw(newLeaveRequestData);
    return { success: true, message: 'บันทึกข้อมูลวันลาเรียบร้อยแล้ว!' };
}

export async function updateLeaveRequest(id: string, formData: Omit<LeaveRequest, 'id' | 'status' | 'duration'>) {
    const startDate = new Date(formData.startDate);
    const endDate = new Date(formData.endDate);

    if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) return { success: false, message: 'รูปแบบวันที่ไม่ถูกต้อง' };
    if (endDate < startDate) return { success: false, message: 'วันที่สิ้นสุดต้องไม่มาก่อนวันที่เริ่มต้น' };

    let duration = 0;
    if (formData.period !== 'ทั้งวัน') {
        duration = 0.5;
    } else {
        const diffTime = Math.abs(endDate.getTime() - startDate.getTime());
        duration = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    }

    const updatedRequestData = {
        ...formData,
        employeeEmail: formData.employeeEmail.toLowerCase(),
        duration: duration,
    };

    await updateLeaveRequestRaw(id, updatedRequestData);
    return { success: true, message: 'อัปเดตข้อมูลวันลาเรียบร้อยแล้ว!' };
}

interface EmployeeAndUserData {
    name: string;
    email: string;
    position: string;
    hireDate: string;
    password?: string;
    originalEmail?: string;
}

export async function addOrUpdateEmployeeAndUser(data: EmployeeAndUserData, isNew: boolean) {
    const targetEmail = data.email.toLowerCase();
    const originalEmail = (data.originalEmail || data.email).toLowerCase();

    // Check for email conflicts
    const existingEmployee = await getEmployeeByEmail(targetEmail);
    if (existingEmployee && existingEmployee.email !== originalEmail) {
        return { success: false, message: `มีอีเมล ${data.email} ในระบบแล้ว` };
    }
    
    if (isNew) {
        // --- ADD ---
        const newEmployee = {
            id: new Date().getTime(), // Still using timestamp for simplicity, can be improved
            name: data.name,
            email: targetEmail,
            position: data.position,
            positionLevel: 'S1', // Default
            isResigned: false,
            hireDate: data.hireDate,
            leaveCarryOver: 0,
        };
        await addEmployeeRaw(newEmployee);
        await writeUserRaw(targetEmail, { password: data.password! });
    } else {
        // --- EDIT ---
        const employeeToUpdate = await getEmployeeByEmail(originalEmail);
        if (!employeeToUpdate) {
            return { success: false, message: 'ไม่พบพนักงานที่ต้องการแก้ไข' };
        }
        
        // Update employee
        await updateEmployeeByDocId(employeeToUpdate.docId, { name: data.name, email: targetEmail, position: data.position, hireDate: data.hireDate });
        
        // Update user: requires deleting old and creating new if email changes
        if (targetEmail !== originalEmail) {
             const users = await getUsersRaw();
             const user = users.find(u => u.email === originalEmail);
             const password = data.password || user?.password || 'defaultPassword123';
             await writeUserRaw(targetEmail, { password });
             await deleteUserRaw(originalEmail);
        } else if (data.password) {
             await writeUserRaw(targetEmail, { password: data.password });
        }
    }
    
    return { success: true, message: isNew ? 'เพิ่มพนักงานเรียบร้อยแล้ว' : 'อัปเดตข้อมูลพนักงานเรียบร้อยแล้ว' };
}

export async function updateEmployee(
  id: number,
  employeeData: Partial<Omit<Employee, 'id' | 'workDuration' | 'workDurationInYears' | 'isResigned'>>,
  originalEmail: string
) {
    const newEmail = employeeData.email ? employeeData.email.toLowerCase() : originalEmail.toLowerCase();
    
    // Check if the new email is already taken by another employee
    const existingByNewEmail = await getEmployeeByEmail(newEmail);
    if (existingByNewEmail && existingByNewEmail.email !== originalEmail.toLowerCase()) {
        return { success: false, message: `อีเมล ${newEmail} ถูกใช้แล้ว` };
    }

    const employeeToUpdate = await getEmployeeByEmail(originalEmail);
     if (!employeeToUpdate) {
        return { success: false, message: 'ไม่พบพนักงานที่ต้องการแก้ไข' };
    }

    // Merge new data with existing data
    const updatedEmployee = {
        ...employeeToUpdate,
        ...employeeData,
        email: newEmail,
    };
    
    await updateEmployeeByDocId(employeeToUpdate.docId, updatedEmployee);

    // Also update the corresponding user's email if it changed
    if (newEmail !== originalEmail.toLowerCase()) {
        const users = await getUsers();
        const user = users.find(u => u.email === originalEmail.toLowerCase());
        if (user) {
            await writeUserRaw(newEmail, { password: user.password });
            await deleteUserRaw(originalEmail.toLowerCase());
        }
    }
    
    return { 
      success: true, 
      message: 'อัปเดตข้อมูลพนักงานเรียบร้อยแล้ว',
    };
}


export async function resignEmployee(employeeEmail: string) {
    const lowerCaseEmail = employeeEmail.toLowerCase();
    
    if (lowerCaseEmail === 'admin') {
        return { success: false, message: 'ไม่สามารถลบผู้ใช้ admin ได้' };
    }

    const employeeToResign = await getEmployeeByEmail(lowerCaseEmail);

    if (!employeeToResign) {
        return { success: false, message: 'ไม่พบพนักงานด้วยอีเมลที่ระบุ' };
    }

    await updateEmployeeByDocId(employeeToResign.docId, { isResigned: true });
    
    const admins = await getAdminsRaw();
    const updatedAdmins = admins.filter(adminEmail => adminEmail.toLowerCase() !== lowerCaseEmail);
    
    if (admins.length > updatedAdmins.length) {
        await writeAdmins(updatedAdmins);
    }

    return { success: true, message: `อัปเดตสถานะลาออกของ ${employeeEmail} เรียบร้อยแล้ว` };
}

export async function deleteUserAndEmployee(email: string) {
    const lowerCaseEmail = email.toLowerCase();
     if (lowerCaseEmail === 'admin') {
        return { success: false, message: 'ไม่สามารถลบผู้ใช้ admin ได้' };
    }
    
    const employeeToDelete = await getEmployeeByEmail(lowerCaseEmail);
    if (!employeeToDelete) {
        return { success: false, message: 'ไม่พบพนักงานด้วยอีเมลที่ระบุ' };
    }

    await db.collection(EMPLOYEES_COLLECTION).doc(employeeToDelete.docId).delete();
    await deleteUserRaw(lowerCaseEmail);

    const admins = await getAdmins();
    const updatedAdmins = admins.filter(adminEmail => adminEmail.toLowerCase() !== lowerCaseEmail);
    if (admins.length > updatedAdmins.length) {
        await writeAdmins(updatedAdmins);
    }

    return { success: true, message: `ลบพนักงาน ${email} ออกจากระบบเรียบร้อยแล้ว` };
}

export async function deleteLeaveRequest(id: string) {
    await deleteLeaveRequestRaw(id);
    return { success: true, message: 'ลบข้อมูลเรียบร้อยแล้ว' };
}

export async function updateAdmins(adminEmails: string[]) {
    // Make sure 'admin' user is always in the list
    const lowercasedEmails = adminEmails.map(e => e.toLowerCase());
    if (!lowercasedEmails.includes('admin')) {
        lowercasedEmails.push('admin');
    }
    await writeAdmins(lowercasedEmails);
    
    return { success: true, message: "อัปเดตรายชื่อแอดมินเรียบร้อยแล้ว" };
}

export async function updateLeavePolicy(policy: LeavePolicy) {
    await writeLeavePolicy(policy);
    return { success: true, message: "อัปเดตกฎการลาเรียบร้อยแล้ว" };
}

export async function updateConductTopics(topics: ConductTopic[]) {
    await writeConductTopics(topics);
    return { success: true, message: "บันทึกข้อปฏิบัติเรียบร้อยแล้ว" };
}

    