"use client"

import { Toggle as TogglePrimitive } from "@base-ui/react/toggle"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

/*
 * Toggle shadcn/ui (Base UI Toggle) di-theme ulang sebagai chip museum-zine:
 * tempelan kecil bersudut tegas, garis tinta 2.5px, bayangan offset 2px,
 * keadaan tertekan (aria-pressed) berwarna kuning.
 */
const toggleVariants = cva(
  "group/toggle inline-flex shrink-0 cursor-pointer items-center justify-center gap-1 rounded-none border-[2.5px] border-solid border-foreground bg-card px-[10px] py-[6px] font-mono text-[.62rem] leading-[1.35] font-bold tracking-[.04em] whitespace-nowrap text-foreground uppercase shadow-[2px_2px_0_var(--color-ink)] transition-[transform,box-shadow,background-color] duration-[.12s] ease-out outline-none hover:-translate-x-px hover:-translate-y-px hover:bg-background hover:shadow-[3px_3px_0_var(--color-ink)] focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-dashed disabled:pointer-events-none disabled:opacity-50 aria-pressed:bg-primary aria-pressed:text-primary-foreground data-[state=on]:bg-primary [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "",
        outline: "border-foreground bg-card",
      },
      size: {
        default: "",
        sm: "",
        lg: "",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Toggle({
  className,
  variant = "default",
  size = "default",
  ...props
}: TogglePrimitive.Props & VariantProps<typeof toggleVariants>) {
  return (
    <TogglePrimitive
      data-slot="toggle"
      className={cn(toggleVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Toggle, toggleVariants }
