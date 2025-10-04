
import { AppHeader } from "@/components/app-header";
import { getCurrentUser } from "@/app/actions";
import { getHolidays, isAdmin } from "@/lib/data";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar } from "lucide-react";
import { redirect } from 'next/navigation';

export default async function HolidaysPage() {
    const currentUser = await getCurrentUser();

    if (!currentUser?.email) {
        redirect('/login');
        return null;
    }

    const { holidays } = await getHolidays();
    const userIsAdmin = await isAdmin(currentUser.email);

    const currentYear = new Date().getFullYear();
    const holidaysForCurrentYear = holidays.filter(h => new Date(h.date).getFullYear() === currentYear);

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('th-TH', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    }

    return (
        <div className="flex min-h-screen w-full flex-col">
            <AppHeader
                userName={currentUser.name || "User"}
                userEmail={currentUser.email}
                isAdmin={userIsAdmin}
                userPhotoURL={currentUser.photoURL}
            />
            <main className="flex-grow container mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <Card className="w-full max-w-3xl mx-auto">
                    <CardHeader className="text-center">
                         <div className="flex justify-center items-center gap-4 mb-2">
                            <Calendar className="h-10 w-10 text-primary"/>
                            <CardTitle className="text-4xl font-bold text-primary">
                                วันหยุดตามประเพณี {currentYear + 543}
                            </CardTitle>
                        </div>
                        <CardDescription className="text-lg text-muted-foreground">
                            อ้างอิงตามประกาศวันหยุดตามประเพณีของสถาบันการเงินจากธนาคารแห่งประเทศไทย
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {holidaysForCurrentYear.map((holiday) => (
                                <div key={holiday.date} className="flex items-center justify-between p-4 rounded-lg bg-muted/50 border">
                                    <div className="font-semibold text-lg">{holiday.name}</div>
                                    <div className="text-md text-muted-foreground">{formatDate(holiday.date)}</div>
                                </div>
                            ))}
                            {holidaysForCurrentYear.length === 0 && (
                                <p className="text-center text-muted-foreground py-8">
                                    ไม่พบข้อมูลวันหยุดสำหรับปี {currentYear + 543}
                                </p>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </main>
        </div>
    );
}
