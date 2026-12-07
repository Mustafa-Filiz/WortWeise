import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

type PageContainerProps = ComponentProps<"main">;

export function PageContainer({
  children,
  className,
  ...props
}: PageContainerProps) {
  return (
    <main
      className={cn("w-full px-6 py-8 sm:px-8 sm:py-10 lg:px-10", className)}
      {...props}
    >
      <div className="mx-auto w-full max-w-7xl">{children}</div>
    </main>
  );
}
