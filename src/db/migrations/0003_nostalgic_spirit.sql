CREATE TABLE "nurse_shift_schedules" (
	"id" text PRIMARY KEY NOT NULL,
	"start_date" text NOT NULL,
	"assignments" text NOT NULL,
	"created_at" text NOT NULL
);
--> statement-breakpoint
CREATE INDEX "nurse_shift_schedules_start_date_idx" ON "nurse_shift_schedules" USING btree ("start_date");