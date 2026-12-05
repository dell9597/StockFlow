import { Inbox } from "lucide-react";
export function EmptyState({ title, description }: { title: string; description: string }) {
  return (
    <div className="grid justify-items-center gap-2 px-5 py-14 text-center">
      <span className="mb-2 grid size-12 place-items-center rounded-xl bg-secondary text-primary">
        <Inbox aria-hidden size={23} />
      </span>
      <h2 className="font-semibold">{title}</h2>
      <p className="max-w-md text-sm text-muted-foreground">{description}</p>
    </div>
  );
}
