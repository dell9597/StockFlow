import { CircleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
export function ErrorState({ onRetry, message }: { onRetry: () => void; message?: string }) {
  return (
    <section
      role="alert"
      className="grid justify-items-center gap-3 rounded-xl border border-border bg-white p-8 text-center"
    >
      <CircleAlert aria-hidden className="text-destructive" />
      <h2 className="font-semibold">โหลดหน้าไม่สำเร็จ</h2>
      {message && <p>{message}</p>}
      <Button onClick={onRetry}>ลองอีกครั้ง</Button>
    </section>
  );
}
