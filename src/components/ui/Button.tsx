import React from "react";
import { clsx } from "clsx";
export function Button({ children, className, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button className={clsx("rounded-full bg-espresso px-5 py-3 text-sm font-medium text-parchment transition duration-500 ease-mass hover:-translate-y-0.5 active:scale-[0.98]", className)} {...props}>{children}</button>;
}
