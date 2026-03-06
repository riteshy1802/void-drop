"use client"
import { useAppSelector } from "@/store/hooks";

function TabButton({ active, onClick, icon, label }: any) {
    const isSecret = useAppSelector((state) => state.privacy.isSecret);
    return (
        <button
            onClick={onClick}
            className={`flex-1 flex cursor-pointer items-center justify-center gap-2 py-2 sm:py-3 border-2 font-bold text-xs transition-all
        ${active
                    ? (isSecret ? "bg-[#FF007A] border-[#FF007A] text-white" : "bg-white border-white text-black")
                    : "bg-transparent border-white/20 text-white/50 hover:border-white/50"}`}
        >
            {icon} {label}
        </button>
    );
}

export default TabButton;