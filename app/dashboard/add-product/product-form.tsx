"use client"

import { useForm } from "react-hook-form"
import { zProductSchema, ProductSchema, carCategories } from "@/types/product-schema"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import Tiptap from "./tiptap"
import { zodResolver } from "@hookform/resolvers/zod"
import { useAction } from "next-safe-action/hooks"
import { createProduct } from "@/lib/actions/create-product"
import { useRouter, useSearchParams } from "next/navigation"
import { toast } from "sonner"
import { getProduct } from "@/lib/actions/get-products"
import { TbCurrencyDollar } from "react-icons/tb"
import { useEffect } from "react"

const categoryLabels: Record<(typeof carCategories)[number], string> = {
  all: "No category",
  sedan: "Sedan",
  suv: "SUV",
  truck: "Truck",
}

export default function ProductForm() {
  const form = useForm<zProductSchema>({
    resolver: zodResolver(ProductSchema),
    defaultValues: {
      title: "",
      trim: "",
      description: "",
      price: 0,
      category: "all",
    },
    mode: "onChange",
  })

  const router = useRouter()
  const searchParams = useSearchParams()
  const editMode = searchParams?.get("id")

  // Edit mode: load the car and fill the form
  useEffect(() => {
    if (!editMode) return
    const productID = parseInt(editMode)
    if (!Number.isInteger(productID)) {
      toast.error("Invalid product")
      router.push("/dashboard/products")
      return
    }

    let cancelled = false
    ;(async () => {
      const data = await getProduct(productID)
      if (cancelled) return
      if (data.error || !data.success) {
        toast.error(data.error ?? "Product not found")
        router.push("/dashboard/products")
        return
      }
      const p = data.success
      form.setValue("title", p.title)
      form.setValue("trim", p.trim ?? "")
      form.setValue("description", p.description)
      form.setValue("price", p.price)
      form.setValue("category", p.category ?? "all")
      form.setValue("id", productID)
    })()

    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editMode])

  const { execute, status } = useAction(createProduct, {
    onSuccess: (data) => {
      toast.dismiss()
      if (data?.data?.error) {
        toast.error(data.data.error)
      }
      if (data?.data?.success) {
        toast.success(data.data.success)
        router.push("/dashboard/products")
      }
    },
    onError: () => {
      toast.dismiss()
      toast.error("Something went wrong")
    },
    onExecute: () => {
      toast.loading(editMode ? "Saving car..." : "Creating car...")
    },
  })

  function onSubmit(values: zProductSchema) {
    execute(values)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{editMode ? "Edit Car" : "Add a Car"}</CardTitle>
        <CardDescription>
          {editMode
            ? "Make changes to this car"
            : "Add the car first, then add its colors from the products list"}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {/* Title + trim */}
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Model</FormLabel>
                    <FormControl>
                      <Input placeholder="Model 3" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="trim"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Trim (optional)</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Performance"
                        {...field}
                        value={field.value ?? ""}
                      />
                    </FormControl>
                    <FormDescription>
                      Each trim is its own car, because each has its own price.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Description */}
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Tiptap val={field.value} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Price */}
            <FormField
              control={form.control}
              name="price"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Base price</FormLabel>
                  <FormControl>
                    <div className="flex items-center gap-2">
                      <TbCurrencyDollar
                        size={36}
                        className="p-2 bg-muted rounded-md"
                      />
                      <Input
                        {...field}
                        value={field.value || ""}
                        type="number"
                        inputMode="decimal"
                        placeholder="Price in USD"
                        step="0.01"
                        min={0}
                        onChange={(e) =>
                          field.onChange(
                            e.target.value === "" ? 0 : parseFloat(e.target.value)
                          )
                        }
                      />
                    </div>
                  </FormControl>
                  <FormDescription>
                    The price with the standard color. Paid colors add their own
                    extra cost on top.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Body type */}
            <FormField
              control={form.control}
              name="category"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Body type</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a body type" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {carCategories.map((cat) => (
                        <SelectItem key={cat} value={cat}>
                          {categoryLabels[cat]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button
              className="w-full"
              disabled={
                status === "executing" ||
                !form.formState.isValid ||
                !form.formState.isDirty
              }
              type="submit"
            >
              {status === "executing"
                ? "Saving..."
                : editMode
                  ? "Save Changes"
                  : "Create Car"}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  )
}