import { useForm } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { Button } from "@/components/ui/button";
import {
  ProductFieldError,
  productSchema,
  type Product,
  type ProductInput,
  type Category,
} from "./types";
const fields = [
  ["name", "Product name"],
  ["sku", "SKU"],
  ["price", "Price (THB)"],
  ["cost", "Cost (THB)"],
  ["stock", "Stock"],
  ["minStock", "Minimum stock"],
  ["imageUrl", "Image URL"],
] as const;

export function ProductForm({
  product,
  categories,
  onSave,
}: {
  product?: Product;
  categories: Category[];
  onSave: (input: ProductInput) => Promise<void>;
}) {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ProductInput>({
    defaultValues: {
      sku: "",
      name: "",
      description: "",
      categoryId: "",
      status: "Active",
      stock: 0,
      minStock: 0,
      imageUrl: "",
      ...product,
      price: (product?.price ?? 0) / 100,
      cost: (product?.cost ?? 0) / 100,
    },
  });
  const submit = handleSubmit(async (value) => {
    const asMinor = (amount: number) => {
      const minor = Math.round(amount * 100);
      return Number.isFinite(amount) && Math.abs(amount * 100 - minor) < 1e-7 ? minor : NaN;
    };
    const parsed = productSchema.safeParse({
      ...value,
      price: asMinor(value.price),
      cost: asMinor(value.cost),
    });
    if (!parsed.success) {
      for (const issue of parsed.error.issues)
        setError(
          issue.path[0] as keyof ProductInput,
          { message: issue.message },
          { shouldFocus: true },
        );
      return;
    }
    try {
      await onSave(parsed.data);
    } catch (error) {
      setError(
        error instanceof ProductFieldError ? error.field : "root",
        { message: error instanceof Error ? error.message : "บันทึกไม่สำเร็จ" },
        { shouldFocus: true },
      );
    }
  });
  return (
    <form noValidate onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
      {fields.map(([key, label]) => {
        const numeric = ["price", "cost", "stock", "minStock"].includes(key);
        return (
          <label key={key} className="grid gap-1 text-sm font-medium">
            {label}
            <Input
              readOnly={key === "stock" && !!product}
              title={key === "stock" && product ? "Adjust stock in Inventory" : undefined}
              aria-invalid={!!errors[key]}
              aria-label={label}
              type={numeric ? "number" : key === "imageUrl" ? "url" : "text"}
              min={numeric ? 0 : undefined}
              step={key === "price" || key === "cost" ? "0.01" : numeric ? 1 : undefined}
              {...register(key, numeric ? { valueAsNumber: true } : {})}
            />
            {errors[key] && (
              <span role="alert" className="text-destructive">
                {errors[key].message}
              </span>
            )}
          </label>
        );
      })}
      <label className="grid gap-1 text-sm font-medium">
        Category
        <NativeSelect
          aria-label="Category"
          aria-invalid={!!errors.categoryId}
          {...register("categoryId")}
        >
          <option value="">Select category</option>
          {categories.map((c) => (
            <option value={c.id} key={c.id}>
              {c.name}
            </option>
          ))}
        </NativeSelect>
        {errors.categoryId && (
          <span role="alert" className="text-destructive">
            {errors.categoryId.message}
          </span>
        )}
      </label>
      <label className="grid gap-1 text-sm font-medium">
        Status
        <NativeSelect aria-label="Status" {...register("status")}>
          <option>Active</option>
          <option>Inactive</option>
        </NativeSelect>
      </label>
      <label className="grid gap-1 text-sm font-medium sm:col-span-2">
        Description
        <textarea className="rounded-md border p-2" rows={2} {...register("description")} />
      </label>
      {errors.root && (
        <p role="alert" className="text-destructive">
          {errors.root.message}
        </p>
      )}
      <Button disabled={isSubmitting} className="sm:col-span-2">
        {isSubmitting ? "Saving…" : "Save product"}
      </Button>
    </form>
  );
}
