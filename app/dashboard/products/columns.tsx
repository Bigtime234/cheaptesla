"use client"

import { ColumnDef, Row } from "@tanstack/react-table"
import { MoreHorizontal, PlusCircle } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import Image from "next/image"
import { useAction } from "next-safe-action/hooks"
import { deleteProduct } from "@/lib/actions/delete-product"    
import { toast } from "sonner"
import Link from "next/link"
import { VariantsWithImagesTags } from "@/lib/infer-types"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { ProductVariant } from "./product-variant"
import { useRouter } from "next/navigation"

type ProductColumn = {
  title: string
  trim: string | null
  category: string
  price: number
  image: string
  variants: VariantsWithImagesTags[]
  id: number
}

const categoryLabels: Record<string, string> = {
  all: "",
  sedan: "Sedan",
  suv: "SUV",
  truck: "Truck",
}

const formatNaira = (n: number) =>
  new Intl.NumberFormat("en-NG", { currency: "NGN", style: "currency" }).format(n)

// Type for the action result
type ActionResult = {
  data?: {
    error?: string
    success?: string
  }
}

const ActionCell = ({ row }: { row: Row<ProductColumn> }) => {
  const router = useRouter()
  
  const { status, execute } = useAction(deleteProduct, {
    onSuccess: (data: ActionResult) => {
      // Dismiss the loading toast
      toast.dismiss()
      
      if (data?.data?.error) {
        toast.error(data.data.error)
      }
      if (data?.data?.success) {
        toast.success(data.data.success)
        // Refresh the page data to reflect the deletion
        router.refresh()
      }
    },
    onExecute: () => {
      toast.loading("Deleting car...", {
        id: "delete-product", // Give the toast an ID so we can dismiss it later
      })
    },
    onError: (error) => {
      // Dismiss the loading toast
      toast.dismiss("delete-product")
      toast.error("Failed to delete car")
      console.error("Delete error:", error)
    },
  })
  
  const product = row.original

  const handleDelete = () => {
    try {
      execute({ id: product.id })
    } catch (error) {
      toast.dismiss("delete-product")
      toast.error("Failed to delete car")
      console.error("Delete error:", error)
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant={"ghost"} className="h-8 w-8 p-0">
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem className="dark:focus:bg-primary focus:bg-primary/50 cursor-pointer">
          <Link href={`/dashboard/add-product?id=${product.id}`}>
            Edit Car
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={handleDelete}
          className="dark:focus:bg-destructive focus:bg-destructive/50 cursor-pointer"
          disabled={status === "executing"} // Disable button while deleting
        >
          {status === "executing" ? "Deleting..." : "Delete Car"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export const columns: ColumnDef<ProductColumn>[] = [
  {
    accessorKey: "id",
    header: "ID",
  },
  {
    accessorKey: "title",
    header: "Car",
    cell: ({ row }) => {
      const { title, trim, category } = row.original
      const label = [trim, categoryLabels[category]].filter(Boolean).join(" · ")
      return (
        <div>
          <div className="font-medium">{title}</div>
          {label && <div className="text-xs text-muted-foreground">{label}</div>}
        </div>
      )
    },
  },
  {
    accessorKey: "variants",
    header: "Variants",
    cell: ({ row }) => {
      const variants = row.getValue("variants") as VariantsWithImagesTags[]
      const hasVariants = Array.isArray(variants) && variants.length > 0

      return (
        <div className="flex flex-wrap gap-2 items-center">
          {hasVariants ? (
            variants.map((variant) => (
              <div key={variant.id}>
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <ProductVariant
                        productID={variant.productID}
                        variant={variant}
                        editMode={true}
                      >
                        <div
                          className={`w-6 h-6 rounded-full border cursor-pointer transition-all hover:scale-110 ${
                            variant.available
                              ? "border-gray-300"
                              : "border-red-300 opacity-40"
                          }`}
                          style={{ background: variant.color || "#000000" }}
                        />
                      </ProductVariant>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>
                        {variant.productType}
                        {variant.priceAdjustment > 0
                          ? ` · +${formatNaira(variant.priceAdjustment)}`
                          : ""}
                        {variant.available ? "" : " · hidden"}
                      </p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>
            ))
          ) : (
            <div className="text-gray-500 text-xs">No colors yet</div>
          )}

          {/* Add a new color */}
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <ProductVariant productID={row.original.id} editMode={false}>
                  <div className="cursor-pointer inline-flex items-center justify-center">
                    <PlusCircle className="h-5 w-5 text-gray-500 hover:text-gray-700 transition-colors" />
                  </div>
                </ProductVariant>
              </TooltipTrigger>
              <TooltipContent>
                <p>Add a color</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      )
    },
  },
  {
    accessorKey: "price",
    header: "Base price",
    cell: ({ row }) => {
      const priceValue = row.getValue("price")
      const price = typeof priceValue === 'string' ? parseFloat(priceValue) : (priceValue as number)
      const formatted = formatNaira(isNaN(price) ? 0 : price)
      return <div className="font-medium text-xs">{formatted}</div>
    },
  },
  {
    accessorKey: "image",
    header: "Image",
    cell: ({ row }) => {
      const cellImage = row.getValue("image") as string
      const cellTitle = row.getValue("title") as string
      
      if (!cellImage) {
        return (
          <div className="w-[50px] h-[50px] bg-gray-200 rounded-md flex items-center justify-center">
            <span className="text-xs text-gray-500">No Image</span>
          </div>
        )
      }
      
      return (
        <div className="">
          <Image
            src={cellImage}
            alt={cellTitle || 'Product image'}
            width={50}
            height={50}
            className="rounded-md object-cover"
          />
        </div>
      )
    },
  },
  {
    id: "actions",
    header: "Actions",
    cell: ActionCell,
  },
]