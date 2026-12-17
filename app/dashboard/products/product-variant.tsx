"use client"

import { VariantsWithImagesTags } from "@/lib/infer-types"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import * as z from "zod"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { VariantSchema } from "@/types/variant-schema"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { InputTags } from "./input-tags"
import VariantImages from "./variant-images"
import { useAction } from "next-safe-action/hooks"
import { createVariant } from "@/lib/actions/create-variant"
import { deleteVariant } from "@/lib/actions/delete-variant"
import { toast } from "sonner"
import { forwardRef, useEffect, useState, useCallback } from "react"
import { Checkbox } from "@/components/ui/checkbox"
import { TbCurrencyDollar } from "react-icons/tb"

type VariantProps = {
  children: React.ReactNode
  editMode: boolean
  productID?: number
  variant?: VariantsWithImagesTags
}

// Type for action results
type ActionResult = {
  data?: {
    error?: string
    success?: string
  }
}

type VariantForm = z.input<typeof VariantSchema>

// One variant = one color of a car:
//   productType     = the color's name ("Pearl White")
//   color           = the swatch (hex)
//   priceAdjustment = extra cost for this color (0 = included)
export const ProductVariant = forwardRef<HTMLDivElement, VariantProps>(
  ({ children, editMode, productID, variant }, ref) => {
    const blank: VariantForm = {
      tags: [],
      variantImages: [],
      color: "#ffffff",
      priceAdjustment: 0,
      available: true,
      editMode: false,
      id: undefined,
      productID: productID as number,
      productType: "",
    }

    const form = useForm<VariantForm, unknown, z.output<typeof VariantSchema>>({
      resolver: zodResolver(VariantSchema),
      defaultValues: { ...blank, editMode },
    })

    const [open, setOpen] = useState(false)

    const setEdit = useCallback(() => {
      if (!editMode) {
        form.reset(blank)
        return
      }

      if (editMode && variant) {
        form.reset({
          editMode: true,
          id: variant.id,
          productID: variant.productID,
          productType: variant.productType,
          color: variant.color,
          priceAdjustment: variant.priceAdjustment,
          available: variant.available ?? true,
          tags: variant.variantTags.map((tag) => tag.tag),
          variantImages: variant.variantImages.map((img) => ({
            name: img.name,
            size: img.size,
            url: img.url,
          })),
        })
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [editMode, variant, form, productID])

    useEffect(() => {
      setEdit()
    }, [setEdit])

    const { execute, status } = useAction(createVariant, {
      onExecute() {
        toast.loading("Saving color...")
        setOpen(false)
      },
      onSuccess(data: ActionResult) {
        toast.dismiss()

        if (data?.data?.error) {
          toast.error(data.data.error)
        }
        if (data?.data?.success) {
          toast.success(data.data.success)
        }
      },
      onError(error) {
        toast.dismiss()
        toast.error("Failed to save color")
        console.error("Save color error:", error)
      },
    })

    const handleDelete = async (id: number) => {
      if (!window.confirm("Delete this color? This can't be undone.")) return
      try {
        toast.loading("Deleting color...")
        setOpen(false)

        const result = await deleteVariant({ id })

        toast.dismiss()

        if (result.error) {
          toast.error(result.error)
        } else if (result.success) {
          toast.success(result.success)
        }
      } catch (error) {
        toast.dismiss()
        toast.error("Failed to delete color")
        console.error("Delete color error:", error)
      }
    }

    function onSubmit(values: z.output<typeof VariantSchema>) {
      execute(values)
    }

    // Reset the form when the dialog closes
    const handleOpenChange = (newOpen: boolean) => {
      setOpen(newOpen)
      if (!newOpen) {
        setTimeout(() => {
          setEdit()
        }, 100)
      }
    }

    return (
      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogTrigger asChild>{children}</DialogTrigger>
        <DialogContent className="lg:max-w-screen-lg overflow-y-auto max-h-[85vh]">
          <DialogHeader>
            <DialogTitle>{editMode ? "Edit" : "Add"} a color</DialogTitle>
            <DialogDescription>
              Each color has its own photos, tags and (optionally) an extra
              price.
            </DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-[1fr_auto]">
                <FormField
                  control={form.control}
                  name="productType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Color name</FormLabel>
                      <FormControl>
                        <Input placeholder="Pearl White" {...field} />
                      </FormControl>
                      <FormDescription>
                        Shown to customers. Must be different for each color of
                        this car.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="color"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Swatch</FormLabel>
                      <FormControl>
                        <div className="flex items-center gap-3">
                          <Input
                            type="color"
                            className="h-10 w-14 cursor-pointer p-1"
                            {...field}
                          />
                          <span className="font-mono text-xs text-muted-foreground">
                            {field.value}
                          </span>
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="priceAdjustment"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Extra cost for this color</FormLabel>
                    <FormControl>
                      <div className="flex items-center gap-2">
                        <TbCurrencyDollar
                          size={36}
                          className="p-2 bg-muted rounded-md"
                        />
                        <Input
                          type="number"
                          inputMode="decimal"
                          min={0}
                          step="0.01"
                          placeholder="0"
                          name={field.name}
                          ref={field.ref}
                          onBlur={field.onBlur}
                          value={
                            typeof field.value === "number" ||
                            typeof field.value === "string"
                              ? field.value
                              : ""
                          }
                          onChange={(e) =>
                            field.onChange(
                              e.target.value === "" ? 0 : parseFloat(e.target.value)
                            )
                          }
                        />
                      </div>
                    </FormControl>
                    <FormDescription>
                      Leave at 0 if this color is included in the base price.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="available"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center gap-3 space-y-0 rounded-md border p-3">
                    <FormControl>
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                    <div>
                      <FormLabel>Available</FormLabel>
                      <p className="text-xs text-muted-foreground">
                        Uncheck to hide this color from customers. The color and
                        any past orders stay saved.
                      </p>
                    </div>
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="tags"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tags</FormLabel>
                    <FormControl>
                      <InputTags
                        {...field}
                        onChange={(e) => field.onChange(e)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="variantImages"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Photos</FormLabel>
                    <FormDescription>
                      The first photo is the one shown on the home page. Use
                      wide, landscape shots on a clean background.
                    </FormDescription>
                    <FormControl>
                      {/* @ts-ignore - VariantImages manages its own state */}
                      <VariantImages {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex gap-4 items-center justify-center">
                {editMode && variant && (
                  <Button
                    variant={"destructive"}
                    type="button"
                    onClick={(e) => {
                      e.preventDefault()
                      handleDelete(variant.id)
                    }}
                  >
                    Delete Color
                  </Button>
                )}
                <Button
                  type="submit"
                  className="min-w-[120px]"
                  disabled={status === "executing"}
                >
                  {status === "executing"
                    ? "Saving..."
                    : editMode
                      ? "Update Color"
                      : "Add Color"}
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    )
  }
)

ProductVariant.displayName = "ProductVariant"