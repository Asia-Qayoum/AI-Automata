CREATE TABLE `candidates` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`candidate_id` text NOT NULL,
	`email` text NOT NULL,
	`name` text,
	`education` text,
	`city` text,
	`age` integer,
	`institution` text,
	`whatsapp` text,
	`heard_about_us` text,
	`skills` text,
	`achievements` text,
	`positive_sides` text,
	`weak_sides` text,
	`dedication_level` integer,
	`weekend_availability` integer,
	`quiz_score` integer,
	`quiz_passed` integer,
	`quiz_answers` blob,
	`quiz_completed_at` integer,
	`video_url` text,
	`video_script_summary` text,
	`video_approved` integer,
	`video_submitted_at` integer,
	`current_phase` integer DEFAULT 1,
	`eligible` integer DEFAULT true,
	`active` integer DEFAULT true,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `candidates_candidate_id_unique` ON `candidates` (`candidate_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `candidates_email_unique` ON `candidates` (`email`);--> statement-breakpoint
CREATE TABLE `eligibility_rules` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`description` text,
	`rules` blob NOT NULL,
	`active` integer DEFAULT true,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `email_templates` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`subject` text NOT NULL,
	`body` text NOT NULL,
	`phase` integer NOT NULL,
	`active` integer DEFAULT true,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `quiz_questions` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`topic` text NOT NULL,
	`question` text NOT NULL,
	`options` blob NOT NULL,
	`correct_answer` integer NOT NULL,
	`difficulty` text DEFAULT 'medium',
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `quiz_sessions` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`candidate_id` text NOT NULL,
	`questions` blob NOT NULL,
	`answers` blob,
	`score` integer,
	`passed` integer,
	`started_at` integer NOT NULL,
	`completed_at` integer,
	`expires_at` integer NOT NULL
);
