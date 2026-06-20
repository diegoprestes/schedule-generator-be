CREATE TABLE "order_schedule_days" (
	"id" serial PRIMARY KEY NOT NULL,
	"order_id" text NOT NULL,
	"date" text NOT NULL,
	"day_off" boolean NOT NULL,
	"participants" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "order_schedules" (
	"id" text PRIMARY KEY NOT NULL,
	"start_date" text NOT NULL,
	"participants" text NOT NULL,
	"days_off" text NOT NULL,
	"created_at" text NOT NULL
);
--> statement-breakpoint
ALTER TABLE "order_schedule_days" ADD CONSTRAINT "order_schedule_days_order_id_order_schedules_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."order_schedules"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "order_schedules_start_date_idx" ON "order_schedules" USING btree ("start_date");