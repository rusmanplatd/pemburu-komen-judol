import { ReactNode } from "react";

interface CodeProps {
  children: ReactNode;
  className?: string;
}

export function Code({ children, className }: CodeProps) {
  return (
    <pre className={`bg-muted p-4 rounded-md text-sm overflow-x-auto ${className || ""}`}>
      <code className="block whitespace-pre">{children}</code>
    </pre>
  );
} 