import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

/*
 * Badge shadcn/ui (Base UI useRender) di-theme ulang sebagai "tape label"
 * museum-zine: tempelan miring, garis tebal, bayangan offset keras.
 * `transform` sengaja ditulis sebagai properti CSS agar override kontekstual
 * landing (`.note-strip .badge`) tetap menggantinya seperti prototipe.
 */
const badgeVariants = cva(
  "badge inline-flex w-fit shrink-0 items-center justify-center gap-1 rounded-none border-2 border-foreground px-2 py-[5px] font-mono text-[.6rem] leading-[1.2] font-bold tracking-[.09em] whitespace-nowrap uppercase shadow-[2px_2px_0_var(--color-ink)] transition-all [transform:rotate(1.5deg)] focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-dashed [&>svg]:pointer-events-none [&>svg]:size-3",
  {
    variants: {
      tone: {
        yellow: "bg-primary text-primary-foreground",
        magenta: "bg-zine-magenta text-zine-paper",
        blue: "bg-zine-blue text-background",
        green: "bg-zine-green text-foreground",
        orange: "bg-zine-orange text-foreground",
        ink: "bg-foreground text-primary",
        cream: "bg-background text-foreground",
      },
    },
    defaultVariants: {
      tone: "yellow",
    },
  }
)

function Badge({
  className,
  tone = "yellow",
  render,
  ...props
}: useRender.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return useRender({
    defaultTagName: "span",
    props: mergeProps<"span">(
      {
        className: cn(badgeVariants({ tone }), className),
      },
      props
    ),
    render,
    state: {
      slot: "badge",
      tone,
    },
  })
}

export { Badge, badgeVariants }
