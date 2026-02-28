import { cn } from "@/lib/utils"

function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      className={cn(
        "bg-gradient-to-r from-zinc-800/50 via-zinc-700/50 to-zinc-800/50 backdrop-blur-sm rounded-md",
        "animate-[pulse_1.5s_ease-in-out_infinite]",
        "bg-[length:200%_100%]",
        className
      )}
      style={{
        animation: 'breathing 1.5s ease-in-out infinite'
      }}
      {...props}
    />
  )
}

export { Skeleton }
