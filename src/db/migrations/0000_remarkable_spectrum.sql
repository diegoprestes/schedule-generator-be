CREATE TABLE `order_schedule_days` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`order_id` text NOT NULL,
	`date` text NOT NULL,
	`day_off` integer NOT NULL,
	`participants` text NOT NULL,
	FOREIGN KEY (`order_id`) REFERENCES `order_schedules`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `order_schedules` (
	`id` text PRIMARY KEY NOT NULL,
	`start_date` text NOT NULL,
	`participants` text NOT NULL,
	`days_off` text NOT NULL,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `order_schedules_start_date_idx` ON `order_schedules` (`start_date`);