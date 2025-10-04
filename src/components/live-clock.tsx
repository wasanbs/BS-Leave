
"use client";

import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { Skeleton } from './ui/skeleton';

export function LiveClock({ isScrolled }: { isScrolled?: boolean }) {
  const [time, setTime] = useState<Date | null>(null);

  useEffect(() => {
    // Set initial time on mount (client-side only)
    setTime(new Date());

    const timerId = setInterval(() => {
      setTime(new Date());
    }, 1000);

    return () => {
      clearInterval(timerId);
    };
  }, []);

  const formatDate = (date: Date) => {
    const dateOptions: Intl.DateTimeFormatOptions = {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    };
    return date.toLocaleDateString('th-TH', dateOptions);
  };

  const formatShortDate = (date: Date) => {
    const shortDateOptions: Intl.DateTimeFormatOptions = {
      weekday: 'short',
      year: '2-digit',
      month: 'short',
      day: 'numeric',
    };
    return date.toLocaleDateString('th-TH', shortDateOptions);
  }

  const formatTime = (date: Date) => {
      const timeOptions: Intl.DateTimeFormatOptions = {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
    };
    return date.toLocaleTimeString('th-TH', timeOptions);
  }
  
  // Render a skeleton while the time is being set on the client to avoid hydration mismatch
  if (!time) {
      return (
          <div className="flex flex-col items-end gap-1">
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-5 w-20" />
          </div>
      )
  }

  return (
    <div className={cn(
      "flex text-white/90 transition-all duration-300 flex-col items-end",
      )}
      style={{ filter: 'drop-shadow(0 1px 1px rgb(0 0 0 / 0.4))' }}
      >
      <div className={cn(
          "font-medium tracking-wide whitespace-nowrap transition-all duration-300",
          isScrolled ? "text-xs" : "text-sm"
        )}>
        <span className="hidden sm:block">{formatDate(time)}</span>
        <span className="block sm:hidden">{formatShortDate(time)}</span>
      </div>
      <div className={cn(
        "font-mono font-bold whitespace-nowrap transition-all duration-300",
         isScrolled ? "text-base" : "text-lg"
        )}>
        {formatTime(time)}
      </div>
    </div>
  );
}
