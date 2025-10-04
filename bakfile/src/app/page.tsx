
import { getLeaveData, getEmployees } from "@/lib/data";
import { AppHeader } from "@/components/app-header";
import { Dashboard } from "@/components/dashboard";
import { QuickActions } from "@/components/quick-actions";
import { LeaveRequestsTable } from "@/components/leave-requests-table";
import { Card } from "@/components/ui/card";
import { CompanyLeaveChart } from "@/components/company-leave-chart";
import type { User, LeavePolicy } from "@/lib/types";
import { getCurrentUser } from "@/app/actions";
import { redirect } from 'next/navigation';

export default async function Home() {
  const currentUser = await getCurrentUser();

  if (!currentUser) {
    redirect('/login');
    return null;
  }

  const {
    leaveRequests,
    employees,
    currentUserLeaveBalances,
    companyLeaveSummary,
    currentUserName,
    currentUserEmail,
    admins,
    leavePolicy,
  } = await getLeaveData(currentUser, currentUser.isAdmin || false);

  const currentUserEmployee = employees.find(
    (e) => e.email === currentUser.email
  );

  const availablePositionLevels = [
    ...Object.keys(leavePolicy.staff),
    ...Object.keys(leavePolicy.manager)
  ].sort();

  return (
    <div className="flex min-h-screen w-full flex-col">
      <AppHeader
        userName={currentUserName}
        userEmail={currentUserEmail ?? ""}
        isAdmin={currentUser.isAdmin}
        userPhotoURL={currentUser.photoURL}
      />

      <main className="flex-grow container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col gap-4">
          <Dashboard
            userBalances={currentUserLeaveBalances}
            currentUserEmployee={currentUserEmployee}
            isAdmin={currentUser.isAdmin}
            availablePositionLevels={availablePositionLevels}
          />

          <Card>
            <QuickActions
              isAdmin={currentUser.isAdmin || false}
              allEmployees={employees}
              currentUser={currentUser}
              admins={admins}
              leavePolicy={leavePolicy}
            />
          </Card>

          {currentUser.isAdmin && (
            <CompanyLeaveChart
              summary={companyLeaveSummary}
              leaveRequests={leaveRequests}
              employees={employees}
              className="mb-4"
            />
          )}

          <LeaveRequestsTable
            initialRequests={leaveRequests}
            isAdmin={currentUser.isAdmin || false}
            currentUserName={currentUserName}
            allEmployees={employees}
          />
        </div>
      </main>
      <footer className="text-center text-sm text-muted-foreground py-4 mt-10">
        © Copyright {new Date().getFullYear()} Busisoft (Thailand) Company
        Limited. All rights reserved.
      </footer>
    </div>
  );
}
