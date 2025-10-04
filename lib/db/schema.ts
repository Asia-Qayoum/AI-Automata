import { sqliteTable, integer, text, blob } from 'drizzle-orm/sqlite-core';
import { relations } from 'drizzle-orm';

// Candidates table - stores all candidate information
export const candidates = sqliteTable('candidates', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  candidateId: text('candidate_id').unique().notNull(),
  email: text('email').unique().notNull(),
  
  // Phase 1 data
  name: text('name'),
  education: text('education'),
  city: text('city'),
  age: integer('age'),
  institution: text('institution'),
  whatsapp: text('whatsapp'),
  heardAboutUs: text('heard_about_us'),
  
  // Phase 2 data
  skills: text('skills'),
  achievements: text('achievements'),
  positiveSides: text('positive_sides'),
  weakSides: text('weak_sides'),
  dedicationLevel: integer('dedication_level'), // 1-5 scale
  weekendAvailability: integer('weekend_availability', { mode: 'boolean' }),
  
  // Phase 3 data
  quizScore: integer('quiz_score'),
  quizPassed: integer('quiz_passed', { mode: 'boolean' }),
  quizAnswers: blob('quiz_answers', { mode: 'json' }),
  quizCompletedAt: integer('quiz_completed_at', { mode: 'timestamp' }),
  
  // Phase 4 data
  videoUrl: text('video_url'),
  videoScriptSummary: text('video_script_summary'),
  videoApproved: integer('video_approved', { mode: 'boolean' }),
  videoSubmittedAt: integer('video_submitted_at', { mode: 'timestamp' }),
  
  // Status tracking
  currentPhase: integer('current_phase').default(1), // 1, 2, 3, 4
  eligible: integer('eligible', { mode: 'boolean' }).default(true),
  active: integer('active', { mode: 'boolean' }).default(true),
  
  // Timestamps
  createdAt: integer('created_at', { mode: 'timestamp' }).$defaultFn(() => new Date()).notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).$defaultFn(() => new Date()).notNull(),
});

// Eligibility rules table - stores admin-defined rules
export const eligibilityRules = sqliteTable('eligibility_rules', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  description: text('description'),
  rules: blob('rules', { mode: 'json' }).notNull(), // JSON object with rule definitions
  active: integer('active', { mode: 'boolean' }).default(true),
  createdAt: integer('created_at', { mode: 'timestamp' }).$defaultFn(() => new Date()).notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).$defaultFn(() => new Date()).notNull(),
});

// Quiz questions table
export const quizQuestions = sqliteTable('quiz_questions', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  topic: text('topic').notNull(),
  question: text('question').notNull(),
  options: blob('options', { mode: 'json' }).notNull(), // Array of options
  correctAnswer: integer('correct_answer').notNull(), // Index of correct option
  difficulty: text('difficulty').default('medium'),
  createdAt: integer('created_at', { mode: 'timestamp' }).$defaultFn(() => new Date()).notNull(),
});

// Quiz sessions table - tracks individual quiz attempts
export const quizSessions = sqliteTable('quiz_sessions', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  candidateId: text('candidate_id').notNull(),
  questions: blob('questions', { mode: 'json' }).notNull(), // Array of question IDs
  answers: blob('answers', { mode: 'json' }), // Object with questionId -> answer mapping
  score: integer('score'),
  passed: integer('passed', { mode: 'boolean' }),
  startedAt: integer('started_at', { mode: 'timestamp' }).notNull(),
  completedAt: integer('completed_at', { mode: 'timestamp' }),
  expiresAt: integer('expires_at', { mode: 'timestamp' }).notNull(),
});

// Email templates table
export const emailTemplates = sqliteTable('email_templates', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  subject: text('subject').notNull(),
  body: text('body').notNull(),
  phase: integer('phase').notNull(),
  active: integer('active', { mode: 'boolean' }).default(true),
  createdAt: integer('created_at', { mode: 'timestamp' }).$defaultFn(() => new Date()).notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).$defaultFn(() => new Date()).notNull(),
});

// Relations
export const candidatesRelations = relations(candidates, ({ many }) => ({
  quizSessions: many(quizSessions),
}));

export const quizSessionsRelations = relations(quizSessions, ({ one }) => ({
  candidate: one(candidates, {
    fields: [quizSessions.candidateId],
    references: [candidates.candidateId],
  }),
}));
