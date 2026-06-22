CREATE TABLE "bath_schedule_days" (
	"id" serial PRIMARY KEY NOT NULL,
	"bath_id" text NOT NULL,
	"date" text NOT NULL,
	"first_pair" text NOT NULL,
	"second_pair" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "bath_schedules" (
	"id" text PRIMARY KEY NOT NULL,
	"start_date" text NOT NULL,
	"participants" text NOT NULL,
	"days_off" text NOT NULL,
	"created_at" text NOT NULL
);
--> statement-breakpoint
ALTER TABLE "bath_schedule_days" ADD CONSTRAINT "bath_schedule_days_bath_id_bath_schedules_id_fk" FOREIGN KEY ("bath_id") REFERENCES "public"."bath_schedules"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "bath_schedules_start_date_idx" ON "bath_schedules" USING btree ("start_date");