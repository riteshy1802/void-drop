"use client"

import { Suspense } from "react";
import { MetricsGrid } from "../metrics/MetricsGrid";

interface MainLayoutProps{
    children: React.ReactNode
}

export function MainLayout({children} : MainLayoutProps){
    return (
        <>
            {children}
            <Suspense fallback={<div className="h-screen" />}>
                <MetricsGrid />
            </Suspense>
        </>
    )
}