"use client"

import * as React from "react"
import { cn } from "cn"

/*
 * Label shadcn/ui di-theme ulang: mono uppercase kecil, tinta penuh,
 * sesuai label formulir museum-zine. FieldLabel mewarisi gaya ini.
 */
function Label({ className, ...props }: React.ComponentProps<"label">) {
  return (
    <label
      data-slot="label"
      className={cn(
        "font-mono text-[.63rem] leading-[1.45] font-semibold tracking-[.05em] text-foreground uppercase select-none group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-50 peer-disabled:cursor-not-allowed peer-disabled:opacity-50",
        className
      )}
      {...props}
    />
  )
}

export { Label }
