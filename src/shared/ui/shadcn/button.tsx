import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

/*
 * Button shadcn/ui (Base UI) yang di-theme ulang untuk museum-zine:
 * garis tinta tebal, sudut tegas, bayangan offset keras, teks uppercase.
 * Semua warna/font berasal dari token semantic → @theme inline (globals.css).
 * Hook class `btn` + `btn--*` dipertahankan untuk aturan kontekstual fitur
 * (mis. `.mobile-actions .btn`, `.tool-card--live .btn`).
 */
const shadowBase =
  "shadow-[var(--btn-shadow-x,5px)_var(--btn-shadow-y,5px)_0_var(--btn-shadow-color,var(--color-ink))]"
const shadowHover =
  "hover:shadow-[var(--btn-shadow-hover-x,7px)_var(--btn-shadow-hover-y,7px)_0_var(--btn-shadow-color,var(--color-ink))]"
const shadowYellow = "[--btn-shadow-color:var(--color-accent-yellow)]"
const hoverLift = "hover:-translate-x-0.5 hover:-translate-y-0.5"

const variantClasses = {
  default: `bg-primary text-primary-foreground ${shadowBase} ${hoverLift} hover:bg-zine-yellow-hover hover:text-primary-foreground ${shadowHover}`,
  ink: `${shadowYellow} bg-foreground text-background ${shadowBase} ${hoverLift} hover:bg-[var(--color-ink-max)] hover:text-background ${shadowHover}`,
  magenta: `bg-zine-magenta text-zine-paper ${shadowBase} ${hoverLift} hover:bg-zine-magenta-hover hover:text-zine-paper ${shadowHover}`,
  ghost: `border-foreground bg-transparent text-foreground ${shadowBase} ${hoverLift} hover:bg-primary hover:text-primary-foreground ${shadowHover}`,
  outline: `border-foreground bg-background text-foreground ${shadowBase} ${hoverLift} hover:bg-primary hover:text-primary-foreground ${shadowHover}`,
  dashed: `border-foreground border-dashed bg-primary text-primary-foreground ${shadowBase} ${hoverLift} hover:bg-zine-yellow-hover hover:text-primary-foreground ${shadowHover}`,
  onDark: `border-background bg-transparent text-background ${shadowBase} ${hoverLift} hover:border-foreground hover:bg-primary hover:text-primary-foreground ${shadowHover}`,
  tool: `mb-[3px] border-[2.5px] border-foreground bg-card text-foreground ${shadowBase} hover:-translate-x-px hover:-translate-y-px hover:bg-zine-magenta hover:text-zine-paper ${shadowHover}`,
  link: "border-0 bg-transparent font-mono text-[.7rem] leading-[1.45] font-bold tracking-[.05em] text-primary underline underline-offset-[3px] shadow-none hover:bg-transparent hover:text-background hover:shadow-none active:translate-x-0 active:translate-y-0 active:shadow-none",
} as const

const sizeClasses = {
  small:
    "border-[2.5px] px-[13px] py-[9px] text-[.68rem] [--btn-shadow-x:3px] [--btn-shadow-y:3px] [--btn-shadow-hover-x:5px] [--btn-shadow-hover-y:5px] hover:-translate-x-px hover:-translate-y-px",
  medium:
    "px-[18px] py-3 [--btn-shadow-x:5px] [--btn-shadow-y:5px] [--btn-shadow-hover-x:7px] [--btn-shadow-hover-y:7px] hover:-translate-x-0.5 hover:-translate-y-0.5",
  large:
    "px-6 py-4 text-[.88rem] [--btn-shadow-x:6px] [--btn-shadow-y:6px] [--btn-shadow-hover-x:8px] [--btn-shadow-hover-y:8px] hover:-translate-x-0.5 hover:-translate-y-0.5",
  icon: "size-9 p-0 [--btn-shadow-x:2px] [--btn-shadow-y:2px] [--btn-shadow-hover-x:3px] [--btn-shadow-hover-y:3px] hover:-translate-x-px hover:-translate-y-px",
} as const

const buttonVariants = cva(
  "btn group/button inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-none border-solid border-[3px] border-transparent bg-clip-border text-center font-sans text-[.78rem] leading-[1.15] font-extrabold tracking-[.05em] whitespace-nowrap uppercase no-underline transition-[transform,box-shadow,background-color,color] duration-[.12s] ease-out select-none active:translate-x-[3px] active:translate-y-[3px] active:shadow-[2px_2px_0_var(--btn-shadow-color,var(--color-ink))] disabled:pointer-events-none disabled:cursor-not-allowed disabled:translate-x-0 disabled:translate-y-0 disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:flex-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: variantClasses.default,
        primary: variantClasses.default,
        accent: variantClasses.default,
        secondary: variantClasses.ink,
        ink: variantClasses.ink,
        destructive: variantClasses.magenta,
        magenta: variantClasses.magenta,
        ghost: variantClasses.ghost,
        outline: variantClasses.outline,
        dashed: variantClasses.dashed,
        onDark: variantClasses.onDark,
        tool: variantClasses.tool,
        link: variantClasses.link,
      },
      size: {
        small: sizeClasses.small,
        sm: sizeClasses.small,
        xs: sizeClasses.small,
        medium: sizeClasses.medium,
        default: sizeClasses.medium,
        large: sizeClasses.large,
        lg: sizeClasses.large,
        icon: sizeClasses.icon,
        "icon-xs": sizeClasses.icon,
        "icon-sm": sizeClasses.icon,
        "icon-lg": sizeClasses.icon,
      },
    },
    compoundVariants: [
      {
        variant: "dashed",
        size: ["medium", "default"],
        class: "px-3.5 py-[11px] text-[.72rem]",
      },
      {
        variant: "link",
        size: ["small", "sm", "xs", "medium", "default"],
        class: "border-0 px-0 py-0",
      },
    ],
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
