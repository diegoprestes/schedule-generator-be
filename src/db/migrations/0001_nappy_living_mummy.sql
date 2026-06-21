CREATE TABLE "routine_schedule_weeks" (
	"id" serial PRIMARY KEY NOT NULL,
	"routine_id" text NOT NULL,
	"date" text NOT NULL,
	"participants" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "routine_schedules" (
	"id" text PRIMARY KEY NOT NULL,
	"start_date" text NOT NULL,
	"participants" text NOT NULL,
	"tasks" text NOT NULL,
	"created_at" text NOT NULL
);
--> statement-breakpoint
ALTER TABLE "routine_schedule_weeks" ADD CONSTRAINT "routine_schedule_weeks_routine_id_routine_schedules_id_fk" FOREIGN KEY ("routine_id") REFERENCES "public"."routine_schedules"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "routine_schedules_start_date_idx" ON "routine_schedules" USING btree ("start_date");