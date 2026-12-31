import { LoaderCircle } from "lucide-react";
import logoLong from "@/assets/LOGO-FPMS_Long.png";

interface LoadingScreenProps {
  message: string;
}

export function LoadingScreen({ message }: LoadingScreenProps) {
  return (
    <main
      role="status"
      aria-atomic="true"
      className="flex min-h-[100svh] items-center justify-center bg-background px-6 py-10 text-foreground"
    >
      <div className="flex flex-col items-center text-center">
        <img src={logoLong} alt="" className="h-auto w-36 max-w-[65vw]" />
        <span className="mt-8 flex size-10 items-center justify-center rounded-full bg-primary/10 motion-safe:animate-spin motion-reduce:animate-none">
          <LoaderCircle aria-hidden="true" className="size-5 text-primary" />
        </span>
        <p className="mt-4 text-sm text-muted-foreground">{message}</p>
      </div>
    </main>
  );
}
