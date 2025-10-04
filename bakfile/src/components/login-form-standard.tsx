
"use client";

import { useFormStatus } from "react-dom";
import { loginAction, doSignIn } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription, AlertTitle } from "./ui/alert";
import { AlertCircle, LogIn } from "lucide-react";
import { useActionState, useState } from "react";
import { useSearchParams } from 'next/navigation';

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className="w-full font-bold transition-all duration-300 shadow-md mt-2" disabled={pending}>
       {pending ? "กำลังเข้าสู่ระบบ..." : "เข้าสู่ระบบ"}
       {!pending && <LogIn className="ml-2 h-4 w-4" />}
    </Button>
  );
}

const GoogleIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid" viewBox="0 0 256 262" {...props}>
        <path fill="#4285F4" d="M255.878 133.451c0-10.734-.871-18.567-2.756-26.686H130.55v48.448h71.947c-1.45 12.04-9.283 30.172-26.69 42.356l-.244 1.622 38.755 30.023 2.685.268c22.692-21.036 35.89-53.377 35.89-91.829z"/>
        <path fill="#34A853" d="M130.55 261.1c35.248 0 64.839-11.605 86.453-31.622l-41.196-31.913c-11.024 7.688-25.82 13.055-45.257 13.055-34.523 0-63.824-22.773-74.269-54.25l-1.531.13-40.298 31.187-.527 1.465C35.34 221.722 79.81 261.1 130.55 261.1z"/>
        <path fill="#FBBC05" d="M56.281 156.37c-2.756-8.123-4.351-16.827-4.351-25.82 0-8.994 1.595-17.697 4.206-25.82l-.073-1.73L15.26 71.312l-1.475.446C3.048 89.199 0 109.517 0 130.55s3.048 41.351 13.785 58.79l42.5-33.01z"/>
        <path fill="#EB4335" d="M130.55 50.479c19.231 0 34.421 8.053 42.636 15.631l36.844-35.974C195.245 12.91 165.798 0 130.55 0 79.81 0 35.34 39.378 13.785 71.751l42.5 33.01c10.445-31.477 39.746-54.25 74.265-54.25z"/>
    </svg>
)

export function StandardLoginForm() {
  const [loginState, loginFormAction] = useActionState(loginAction, undefined);
  const [isGoogleLoading, setGoogleLoading] = useState(false);
  const searchParams = useSearchParams();
  const error = searchParams.get("error");
  const formError = loginState;

  const handleGoogleSignIn = async () => {
    setGoogleLoading(true);
    await doSignIn("google");
    setGoogleLoading(false);
  };

  return (
    <div className="grid gap-6">
      {(error || (formError && !formError.success)) && (
        <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>{error ? "การเข้าสู่ระบบผิดพลาด" : "เข้าสู่ระบบไม่สำเร็จ"}</AlertTitle>
            <AlertDescription>
                {error === "AccessDenied" 
                 ? "อีเมลของคุณไม่มีสิทธิ์เข้าถึงแอปพลิเคชันนี้" 
                 : formError?.message || "กรุณาตรวจสอบข้อมูลและลองอีกครั้ง"}
            </AlertDescription>
        </Alert>
      )}

      <Button
        variant="outline"
        type="button"
        onClick={handleGoogleSignIn}
        className="w-full bg-white text-gray-700 shadow-md hover:bg-gray-50 font-semibold transition-all duration-300"
        disabled={isGoogleLoading}
      >
        {isGoogleLoading ? (
          "กำลังเปลี่ยนเส้นทาง..."
        ) : (
          <>
            <GoogleIcon className="mr-2 h-4 w-4" /> เข้าสู่ระบบด้วย Google
          </>
        )}
      </Button>

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-white/90 backdrop-blur-sm px-2 text-muted-foreground">
            หรือ
          </span>
        </div>
      </div>

      <form action={loginFormAction} className="grid gap-4">
        <div className="grid gap-2">
          <Label htmlFor="email">อีเมล หรือ ชื่อผู้ใช้</Label>
          <Input id="email" name="email" type="text" placeholder="name@example.com หรือ admin" required className="bg-white/80" />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="password">รหัสผ่าน</Label>
          <Input id="password" name="password" type="password" required className="bg-white/80" />
        </div>
        <SubmitButton />
      </form>
    </div>
  );
}
