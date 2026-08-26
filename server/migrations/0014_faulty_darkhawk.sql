ALTER TYPE "public"."item_type" ADD VALUE 'footwear';--> statement-breakpoint
ALTER TABLE "products" ALTER COLUMN "category" SET DATA TYPE text;--> statement-breakpoint
ALTER TABLE "products" ALTER COLUMN "category" SET DEFAULT 'all'::text;--> statement-breakpoint
DROP TYPE "public"."sport_category";--> statement-breakpoint
CREATE TYPE "public"."sport_category" AS ENUM('all', 'football', 'tennis', 'basketball', 'boxing', 'badminton', 'handball');--> statement-breakpoint
ALTER TABLE "products" ALTER COLUMN "category" SET DEFAULT 'all'::"public"."sport_category";--> statement-breakpoint
ALTER TABLE "products" ALTER COLUMN "category" SET DATA TYPE "public"."sport_category" USING "category"::"public"."sport_category";--> statement-breakpoint
ALTER TABLE "productVariants" ADD COLUMN "size" text;--> statement-breakpoint
ALTER TABLE "productVariants" ADD COLUMN "available" boolean DEFAULT true NOT NULL;