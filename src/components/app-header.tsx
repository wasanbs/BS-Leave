
"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { Shield, BookUser, CalendarDays } from "lucide-react";
import { Badge } from "./ui/badge";
import { UserProfileButton } from "./user-profile-button";
import { LiveClock } from "./live-clock";
import { cn } from "@/lib/utils";
import { Button } from "./ui/button";

interface AppHeaderProps {
  userName: string;
  userEmail: string;
  isAdmin?: boolean;
  userPhotoURL?: string | null;
}

export function AppHeader({ userName, userEmail, isAdmin = false, userPhotoURL }: AppHeaderProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkIsMobile = () => {
      setIsMobile(window.innerWidth < 768); // md breakpoint
    };

    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };

    checkIsMobile();
    window.addEventListener("resize", checkIsMobile);
    window.addEventListener("scroll", handleScroll);

    return () => {
      window.removeEventListener("resize", checkIsMobile);
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const isShrunk = isScrolled || isMobile;

  return (
    <header
      className={cn(
        "bg-primary text-white transition-all duration-300 ease-in-out z-50",
        isShrunk 
          ? "sticky top-0 left-0 right-0 py-0.5 shadow-lg" 
          : "relative py-4 shadow-lg rounded-b-2xl"
      )}
      style={{ backgroundColor: "#4A90E2" }}
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
        <div className="flex items-center gap-3 flex-shrink min-w-0">
          <a href="https://busisoft.co.th/" target="_blank" rel="noopener noreferrer">
             <Image
              src="https://busisoft.co.th/wp-content/uploads/2020/11/logo.png"
              alt="Busisoft Logo"
              height={isShrunk ? 28 : 44}
              width={isShrunk ? 100 : 150}
              className={cn("object-contain transition-all duration-300 w-auto", 
                isShrunk ? "h-[28px]" : "h-[44px]"
              )}
              data-ai-hint="company logo"
              style={{
                filter: "brightness(0) invert(1) drop-shadow(0 1px 1px rgb(0 0 0 / 0.4))",
              }}
            />
          </a>
          <Link href="/">
            <div
              className="font-headline"
              style={{
                filter: "drop-shadow(0 1px 1px rgb(0 0 0 / 0.4))",
              }}
            >
              <h1 className={cn(
                  "font-bold tracking-wide text-white leading-tight transition-all duration-300 whitespace-nowrap",
                  isShrunk ? "text-base" : "text-xl md:text-2xl"
                )}>
                Busisoft Leave Portal
              </h1>
            </div>
          </Link>
          <div className="hidden md:flex items-center gap-1 ml-4 border-l border-white/30 pl-4">
              <Link href="/conduct" passHref>
                <Button asChild variant="ghost" size="sm" className="text-white hover:bg-white/20 hover:text-white">
                  <a><BookUser className="mr-2 h-4 w-4"/>
                  ข้อปฏิบัติ</a>
                </Button>
              </Link>
              <Link href="/holidays" passHref>
                 <Button asChild variant="ghost" size="sm" className="text-white hover:bg-white/20 hover:text-white">
                  <a><CalendarDays className="mr-2 h-4 w-4" />
                  วันหยุด</a>
                </Button>
              </Link>
          </div>
        </div>
        <div className="flex items-center gap-2 sm:gap-4">
           <LiveClock isScrolled={isShrunk} />
           <UserProfileButton name={userName} email={userEmail} imageUrl={userPhotoURL} size={isShrunk ? "small" : "normal"} />
        </div>
      </div>
       <div className="md:hidden flex items-center justify-around gap-1 px-2 border-t border-white/20 bg-primary">
          <Link href="/conduct" passHref>
            <Button asChild variant="ghost" size="sm" className="text-white hover:bg-white/20 hover:text-white w-full h-auto py-1">
              <a><BookUser className="mr-2 h-4 w-4"/>
              ข้อปฏิบัติ</a>
            </Button>
          </Link>
          <div className="h-6 w-px bg-white/30"></div>
          <Link href="/holidays" passHref>
             <Button asChild variant="ghost" size="sm" className="text-white hover:bg-white/20 hover:text-white w-full h-auto py-1">
              <a><CalendarDays className="mr-2 h-4 w-4" />
              วันหยุด</a>
            </Button>
          </Link>
      </div>
    </header>
  );
}
