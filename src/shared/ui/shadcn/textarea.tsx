import * as React from "react"
import { cn } from "cn"

/*
 * Textarea shadcn/ui di-theme ulang mengikuti Input museum-zine:
 * garis tinta 2.5px, sudut tegas, fokus outline biru listrik.
 */
function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex min-h-[46px] w-full resize-y rounded-none border-[2.5px] border-foreground bg-background px-[11px] py-[10px] text-[.92rem] leading-[1.5] font-semibold text-foreground transition-[background-color,box-shadow] duration-[.12s] outline-none placeholder:font-medium placeholder:text-zine-ink-placeholder hover:bg-zine-field-cream focus:border-foreground focus:bg-card focus:outline-[3px] focus:outline-solid focus:outline-offset-2 focus:outline-ring disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:bg-zine-field-pink",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
