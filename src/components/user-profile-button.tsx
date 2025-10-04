
"use client"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar"
import { Button } from "./ui/button"
import { doSignOut } from "@/app/actions";
import { LogOut } from "lucide-react";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { useState, useEffect } from "react";
import { Skeleton } from "./ui/skeleton";

interface UserProfileButtonProps {
    name: string;
    email: string;
    imageUrl?: string | null;
    size?: "normal" | "small";
}

export function UserProfileButton({ name, email, imageUrl, size = "normal" }: UserProfileButtonProps) {
    const [isMounted, setIsMounted] = useState(false);

    useEffect(() => {
        setIsMounted(true);
    }, []);

    const fallback = name ? name.charAt(0).toUpperCase() : 'U';

    const sizeClasses = {
        normal: {
            button: "h-10 w-10",
            avatar: "h-10 w-10 text-sm",
            skeleton: "h-10 w-10",
        },
        small: {
            button: "h-8 w-8",
            avatar: "h-8 w-8 text-xs",
            skeleton: "h-8 w-8",
        }
    }
    
    // On the server and during initial client render, show a skeleton
    // to prevent hydration mismatch.
    if (!isMounted) {
        return <Skeleton className={cn("rounded-full", sizeClasses[size].skeleton)} />;
    }

    if (!name || !email) {
        return (
            <Link href="/login" passHref>
                 <Button variant="outline">Login</Button>
            </Link>
        )
    }

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" className={cn("relative rounded-full", sizeClasses[size].button)}>
                    <Avatar className={cn("overflow-visible", sizeClasses[size].avatar)}>
                        {imageUrl && <AvatarImage src={imageUrl} alt={name} />}
                        <AvatarFallback className="bg-primary-foreground text-primary font-bold">
                            <span className="truncate">{fallback}</span>
                        </AvatarFallback>
                    </Avatar>
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56" align="end" forceMount>
                <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                        <p className="text-sm font-medium leading-none text-foreground truncate">{name}</p>
                        <p className="text-xs leading-none text-muted-foreground">{email}</p>
                    </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <form action={async () => {
                    await doSignOut();
                }}>
                    <DropdownMenuItem asChild>
                         <button type="submit" className="w-full text-left flex items-center cursor-pointer">
                            <LogOut className="mr-2 h-4 w-4" />
                            <span>ออกจากระบบ</span>
                        </button>
                    </DropdownMenuItem>
                </form>
            </DropdownMenuContent>
        </DropdownMenu>
    )
}

    