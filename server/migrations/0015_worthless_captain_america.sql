DROP INDEX "productIdx";--> statement-breakpoint
DROP INDEX "userIdx";--> statement-breakpoint
ALTER TABLE "reviews" ALTER COLUMN "comment" DROP NOT NULL;