
import { AppHeader } from "@/components/app-header";
import { getCurrentUser } from "@/app/actions";
import { getConductData, isAdmin } from "@/lib/data";
import { ConductClientPage } from "@/components/conduct-client-page";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollText } from "lucide-react";
import { redirect } from 'next/navigation';

export default async function ConductPage() {
    const currentUser = await getCurrentUser();

    if (!currentUser?.email) {
        redirect('/login');
        return null;
    }
    
    const { topics } = await getConductData();
    const userIsAdmin = await isAdmin(currentUser.email);

    return (
        <div className="flex min-h-screen w-full flex-col">
            <AppHeader
                userName={currentUser.name || "User"}
                userEmail={currentUser.email}
                isAdmin={userIsAdmin}
                userPhotoURL={currentUser.photoURL}
            />
            <main className="flex-grow container mx-auto px-4 sm:px-6 lg:px-8 py-8">
                 <Card className="w-full max-w-4xl mx-auto">
                    <CardHeader className="text-center">
                        <div className="flex justify-center items-center gap-4 mb-2">
                             <ScrollText className="h-10 w-10 text-primary"/>
                            <CardTitle className="text-4xl font-bold text-primary">
                                ข้อปฏิบัติพนักงาน
                            </CardTitle>
                        </div>
                        <CardDescription className="text-lg text-muted-foreground">
                            แต่ละองค์กรมีข้อระเบียบปฏิบัติ แนวทางการดำเนินงานเป็นของตนเองเรียกว่า Corporate Culture หรือที่เรียกกันว่าวัฒนธรรมองค์กร ของเราก็มีด้วยเช่นกัน นอกเหนือจากกฎระเบียบในคู่มือพนักงาน Business Ethics แล้ว ในส่วนนี้จะพูดถึงสิ่งที่ต้องยึดถือปฏิบัติเพิ่มเติมให้ตรงกัน การเข้ามาทำงานที่ออฟฟิศเพื่อให้เกิดการปฏิสัมพันธ์โต้ตอบแลกเปลี่ยนความคิดเห็นเผื่อทีว่าจะได้เกิดไอเดียใหม่ๆ ขึ้นมาได้
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                       <ConductClientPage initialTopics={topics} isAdmin={userIsAdmin} />
                    </CardContent>
                </Card>
            </main>
        </div>
    );
}
