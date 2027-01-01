import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"
import { cn } from "cn"

/*
 * Input shadcn/ui (Base UI Input) di-theme ulang: kotak tinta 2.5px, sudut
 * tegas, latar krem, fokus outline biru listrik, invalid magenta.
 */
function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(
        "flex h-auto w-full min-w-0 rounded-none border-[2.5px] border-foreground bg-background px-[11px] py-[10px] text-[.92rem] leading-[1.4] font-semibold text-foreground transition-[background-color,box-shadow] duration-[.12s] outline-none file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:font-medium placeholder:text-zine-ink-placeholder hover:bg-zine-field-cream focus:border-foreground focus:bg-card focus:outline-[3px] focus:outline-solid focus:outline-offset-2 focus:outline-ring disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:bg-zine-field-pink",
        type === "date" && "min-h-[42px]",
        className
      )}
      {...props}
    />
  )
}

export { Input }
