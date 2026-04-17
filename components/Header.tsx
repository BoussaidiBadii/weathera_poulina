'use client';

import { useState, useEffect } from 'react';

export function Header() {
  const [dateTime, setDateTime] = useState<string>('');

  useEffect(() => {
    // Update date and time every second
    const updateTime = () => {
      const now = new Date();
      const formatted = now.toLocaleString('en-US', {
        weekday: 'long',
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });
      setDateTime(formatted);
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);

    return () => clearInterval(interval);
  }, []);

  return (
    <header className="border-b border-border bg-background/80 backdrop-blur-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold text-foreground tracking-tight">
              Polina Weather Dashboard
            </h1>
            <p className="text-muted-foreground mt-2 text-sm sm:text-base">
              Real-time monitoring of depot locations
            </p>
          </div>
          <div className="text-right">
            <p className="text-muted-foreground text-xs sm:text-sm font-mono">
              {dateTime || 'Loading...'}
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
