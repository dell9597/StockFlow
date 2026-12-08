"use client";
import { useState } from "react";
import { api } from "@/lib/api";
import { affected, useWrite } from "@/lib/api-hooks";
import type { Category } from "@/features/products/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogDescription, DialogTitle, DialogContent } from "@/components/ui/dialog";
import { Feedback, Listing, useList } from "./list";
export function Categories() {
  const list = useList<Category>("categories", "categories");
  const [edit, set] = useState<{ method: "POST" | "DELETE" | "PATCH"; item?: Category } | null>(
    null,
  );
  const [notice, tell] = useState("");
  const write = useWrite(
    async (name: string) => {
      if (!edit) throw Error("Choose a category");
      return api("categories" + (edit.item ? "/" + edit.item.id : ""), {
        method: edit.method,
        body: edit.method === "DELETE" ? undefined : { name },
      });
    },
    affected.categories,
    () => {
      set(null);
      tell("บันทึกหมวดหมู่แล้ว");
    },
  );
  function open(v: NonNullable<typeof edit>) {
    write.reset();
    tell("");
    set(v);
  }
  return (
    <>
      <Feedback notice={notice} />
      <Listing
        list={list}
        title="Categories"
        headers={["Category", "Actions"]}
        actions={<Button onClick={() => open({ method: "POST" })}>Add category</Button>}
        cells={(item) => [
          item.name,
          <div key="actions" className="flex gap-2">
            <Button variant="outline" onClick={() => open({ method: "PATCH", item })}>
              Rename
            </Button>
            <Button variant="ghost" onClick={() => open({ method: "DELETE", item })}>
              Delete
            </Button>
          </div>,
        ]}
      />
      <Dialog
        open={!!edit}
        onOpenChange={(v) => {
          if (!v && !write.isPending) set(null);
        }}
      >
        {edit && (
          <DialogContent>
            <DialogTitle>
              {edit.method === "DELETE"
                ? "Delete category"
                : edit.method === "POST"
                  ? "Add category"
                  : "Rename category"}
            </DialogTitle>
            <DialogDescription>{edit.item?.name ?? "Category details"}</DialogDescription>
            <form
              className="grid gap-3"
              onSubmit={(e) => {
                e.preventDefault();
                write.mutate(String(new FormData(e.currentTarget).get("name") ?? "").trim());
              }}
            >
              {edit.method !== "DELETE" && (
                <label>
                  Category name
                  <Input name="name" required maxLength={200} defaultValue={edit.item?.name} />
                </label>
              )}
              <Feedback error={write.error} notice="" />
              <Button disabled={write.isPending}>
                {edit.method === "DELETE" ? "Confirm delete" : "Save category"}
              </Button>
            </form>
          </DialogContent>
        )}
      </Dialog>
    </>
  );
}
