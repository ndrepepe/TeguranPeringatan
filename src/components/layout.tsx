"use client";

import React from 'react';
import { cn } from '@/lib/utils';

interface LayoutProps extends React.HTMLAttributes<HTMLDivElement> {}
interface LayoutHeaderProps extends React.HTMLAttributes<HTMLDivElement> {}
interface LayoutMainProps extends React.HTMLAttributes<HTMLDivElement> {}
interface LayoutFooterProps extends React.HTMLAttributes<HTMLDivElement> {}

export function Layout({ className, ...props }: LayoutProps) {
  return (
    <div className={cn("flex flex-col min-h-screen", className)} {...props} />
  );
}

export function LayoutHeader({ className, ...props }: LayoutHeaderProps) {
  return (
    <header
      className={cn(
        "sticky top-0 z-40 w-full border-b bg-background px-4 py-2 flex items-center justify-between",
        className
      )}
      {...props}
    />
  );
}

export function LayoutMain({ className, ...props }: LayoutMainProps) {
  return (
    <main className={cn("flex-1 container mx-auto py-6", className)} {...props} />
  );
}

export function LayoutFooter({ className, ...props }: LayoutFooterProps) {
  return (
    <footer
      className={cn(
        "border-t bg-background px-4 py-4 text-center text-sm text-muted-foreground",
        className
      )}
      {...props}
    />
  );
}