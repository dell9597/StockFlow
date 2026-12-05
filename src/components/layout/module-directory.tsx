"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Search } from "lucide-react";
import { modules } from "@/lib/modules";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Card } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { EmptyState } from "@/components/states/empty-state";
export function ModuleDirectory() {
  const [search, setSearch] = useState("");
  const [group, setGroup] = useState("");
  const items = modules.filter(
    (item) =>
      (!group || item.group === group) &&
      (item.name + " " + item.description).toLowerCase().includes(search.trim().toLowerCase()),
  );
  return (
    <Card className="gap-0 overflow-hidden py-0">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border p-5">
        <h2 className="text-lg font-semibold">Workspace modules</h2>
        <div className="flex w-full flex-wrap gap-2 sm:w-auto">
          <div className="relative min-w-36 flex-1">
            <Search
              aria-hidden
              size={16}
              className="absolute top-2.5 left-3 text-muted-foreground"
            />
            <Input
              aria-label="Search modules"
              placeholder="Search modules"
              className="pl-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <NativeSelect
            aria-label="Module group"
            value={group}
            onChange={(e) => setGroup(e.target.value)}
          >
            {["", "Catalog", "Operations", "Workspace"].map((value) => (
              <NativeSelectOption key={value} value={value}>
                {value || "All groups"}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </div>
      </div>
      {items.length ? (
        <Table aria-label="Workspace modules">
          <TableHeader>
            <TableRow className="bg-muted/60">
              <TableHead className="pl-5">Module</TableHead>
              <TableHead className="hidden md:table-cell">Description</TableHead>
              <TableHead>Group</TableHead>
              <TableHead>
                <span className="sr-only">Open module</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map(({ name, icon: Icon, description, href, group }) => (
              <TableRow key={href}>
                <TableCell className="py-3 pl-5">
                  <Link
                    href={href}
                    className="flex items-center gap-3 font-medium hover:text-primary"
                  >
                    <span className="grid size-8 place-items-center rounded-md border border-border bg-background">
                      <Icon size={16} />
                    </span>
                    {name}
                  </Link>
                </TableCell>
                <TableCell className="hidden whitespace-normal text-muted-foreground md:table-cell">
                  {description}
                </TableCell>
                <TableCell>
                  <Badge variant="secondary">{group}</Badge>
                </TableCell>
                <TableCell>
                  <Link
                    href={href}
                    aria-label={`Open ${name}`}
                    className="grid size-8 place-items-center rounded-md text-muted-foreground hover:bg-accent"
                  >
                    <ArrowUpRight size={16} />
                  </Link>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      ) : (
        <EmptyState title="ไม่พบโมดูล" description="ลองเปลี่ยนคำค้นหาหรือเลือกกลุ่มอื่น" />
      )}
    </Card>
  );
}
