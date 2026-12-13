CREATE TYPE "public"."car_category" AS ENUM('all', 'sedan', 'suv', 'truck');--> statement-breakpoint
ALTER TABLE "custom_orders" DISABLE ROW LEVEL SECURITY;--> statement-breakpoint
DROP TABLE "custom_orders" CASCADE;--> statement-breakpoint
ALTER TABLE "orderProduct" DROP CONSTRAINT "orderProduct_productVariantID_productVariants_id_fk";
--> statement-breakpoint
ALTER TABLE "orderProduct" DROP CONSTRAINT "orderProduct_productID_products_id_fk";
--> statement-breakpoint
ALTER TABLE "orderProduct" ALTER COLUMN "quantity" SET DEFAULT 1;--> statement-breakpoint
ALTER TABLE "orders" ALTER COLUMN "total" SET DATA TYPE numeric(14, 2);--> statement-breakpoint
ALTER TABLE "orders" ALTER COLUMN "dispatchFee" SET DATA TYPE numeric(14, 2);--> statement-breakpoint
ALTER TABLE "productVariants" ALTER COLUMN "productID" SET DATA TYPE integer;--> statement-breakpoint
ALTER TABLE "products" ALTER COLUMN "price" SET DATA TYPE numeric(14, 2);--> statement-breakpoint
ALTER TABLE "products" ALTER COLUMN "category" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "products" ALTER COLUMN "category" SET DATA TYPE "public"."car_category" USING "category"::text::"public"."car_category";--> statement-breakpoint
ALTER TABLE "products" ALTER COLUMN "category" SET DEFAULT 'all';--> statement-breakpoint
ALTER TABLE "reviews" ALTER COLUMN "productID" SET DATA TYPE integer;--> statement-breakpoint
ALTER TABLE "variantImages" ALTER COLUMN "variantID" SET DATA TYPE integer;--> statement-breakpoint
ALTER TABLE "variantTags" ALTER COLUMN "variantID" SET DATA TYPE integer;--> statement-breakpoint
ALTER TABLE "orderProduct" ADD COLUMN "unitPrice" numeric(14, 2);--> statement-breakpoint
ALTER TABLE "productVariants" ADD COLUMN "priceAdjustment" numeric(14, 2) DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "products" ADD COLUMN "trim" text;--> statement-breakpoint
ALTER TABLE "orderProduct" ADD CONSTRAINT "orderProduct_productVariantID_productVariants_id_fk" FOREIGN KEY ("productVariantID") REFERENCES "public"."productVariants"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "orderProduct" ADD CONSTRAINT "orderProduct_productID_products_id_fk" FOREIGN KEY ("productID") REFERENCES "public"."products"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "orders_userIdx" ON "orders" USING btree ("userID");--> statement-breakpoint
CREATE INDEX "productVariants_productIdx" ON "productVariants" USING btree ("productID");--> statement-breakpoint
CREATE UNIQUE INDEX "productVariants_product_type_uq" ON "productVariants" USING btree ("productID","productType");--> statement-breakpoint
CREATE INDEX "products_category_idx" ON "products" USING btree ("category");--> statement-breakpoint
CREATE INDEX "reviews_productIdx" ON "reviews" USING btree ("productID");--> statement-breakpoint
CREATE UNIQUE INDEX "reviews_user_product_uq" ON "reviews" USING btree ("userID","productID");--> statement-breakpoint
CREATE INDEX "variantImages_variantIdx" ON "variantImages" USING btree ("variantID");--> statement-breakpoint
CREATE INDEX "variantTags_variantIdx" ON "variantTags" USING btree ("variantID");--> statement-breakpoint
ALTER TABLE "orderProduct" DROP COLUMN "size";--> statement-breakpoint
ALTER TABLE "orderProduct" DROP COLUMN "playerName";--> statement-breakpoint
ALTER TABLE "orderProduct" DROP COLUMN "playerNumber";--> statement-breakpoint
ALTER TABLE "productVariants" DROP COLUMN "size";--> statement-breakpoint
ALTER TABLE "products" DROP COLUMN "itemType";--> statement-breakpoint
ALTER TABLE "orderProduct" ADD CONSTRAINT "orderProduct_quantity_positive" CHECK ("orderProduct"."quantity" > 0);--> statement-breakpoint
ALTER TABLE "orders" ADD CONSTRAINT "orders_total_nonneg" CHECK ("orders"."total" >= 0);--> statement-breakpoint
ALTER TABLE "productVariants" ADD CONSTRAINT "productVariants_adjustment_nonneg" CHECK ("productVariants"."priceAdjustment" >= 0);--> statement-breakpoint
ALTER TABLE "products" ADD CONSTRAINT "products_price_positive" CHECK ("products"."price" > 0);--> statement-breakpoint
ALTER TABLE "reviews" ADD CONSTRAINT "reviews_rating_range" CHECK ("reviews"."rating" >= 1 AND "reviews"."rating" <= 5);--> statement-breakpoint
DROP TYPE "public"."item_type";--> statement-breakpoint
DROP TYPE "public"."sport_category";