ALTER TABLE "cafes" ADD COLUMN "socials" jsonb DEFAULT '{}' NOT NULL;--> statement-breakpoint
ALTER TABLE "cafes" ALTER COLUMN "phone" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "cafes" ALTER COLUMN "province" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "cafes" ALTER COLUMN "district" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "cafes" ALTER COLUMN "city" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "cafes" ALTER COLUMN "address" DROP NOT NULL;