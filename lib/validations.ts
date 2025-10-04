import { z } from 'zod';

// Phase 1 validation schema
export const phase1Schema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(100, 'Name must be less than 100 characters'),
  email: z.string().email('Please enter a valid email address'),
  education: z.string().min(1, 'Please select your education level'),
  city: z.string().min(2, 'Please enter your city').max(100, 'City name must be less than 100 characters'),
  age: z.number().min(16, 'You must be at least 16 years old').max(65, 'Age must be less than 65'),
  institution: z.string().min(2, 'Please enter your institution').max(200, 'Institution name must be less than 200 characters'),
  whatsapp: z.string().min(10, 'Please enter a valid WhatsApp number').max(20, 'WhatsApp number is too long'),
  heardAboutUs: z.string().min(10, 'Please tell us how you heard about us').max(500, 'Response must be less than 500 characters'),
  consent: z.boolean().refine(val => val === true, 'You must agree to the terms and conditions'),
});

// Phase 2 validation schema
export const phase2Schema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(100, 'Name must be less than 100 characters'),
  email: z.string().email('Please enter a valid email address'),
  institution: z.string().min(2, 'Please enter your institution').max(200, 'Institution name must be less than 200 characters'),
  skills: z.string().min(20, 'Please provide at least 20 characters describing your skills').max(1000, 'Skills description must be less than 1000 characters'),
  achievements: z.string().min(20, 'Please provide at least 20 characters describing your achievements').max(1000, 'Achievements description must be less than 1000 characters'),
  positiveSides: z.string().min(20, 'Please provide at least 20 characters describing your positive sides').max(1000, 'Positive sides description must be less than 1000 characters'),
  weakSides: z.string().min(20, 'Please provide at least 20 characters describing your weak sides').max(1000, 'Weak sides description must be less than 1000 characters'),
  dedicationLevel: z.number().min(1, 'Dedication level must be at least 1').max(5, 'Dedication level must be at most 5'),
  weekendAvailability: z.boolean(),
});

// Quiz answer validation schema
export const quizAnswerSchema = z.object({
  questionId: z.number(),
  answer: z.number().min(0).max(3), // 0-3 for A, B, C, D options
});

// Video submission validation schema
export const videoSubmissionSchema = z.object({
  videoUrl: z.string().url('Please enter a valid URL').refine(
    (url) => url.includes('drive.google.com') || url.includes('youtube.com') || url.includes('vimeo.com'),
    'Please provide a valid Google Drive, YouTube, or Vimeo link'
  ),
});

// Admin eligibility rule validation schema
export const eligibilityRuleSchema = z.object({
  name: z.string().min(1, 'Rule name is required').max(100, 'Rule name must be less than 100 characters'),
  description: z.string().max(500, 'Description must be less than 500 characters'),
  rules: z.object({
    minDedicationLevel: z.number().min(1).max(5).optional(),
    requireWeekendAvailability: z.boolean().optional(),
    requiredSkills: z.array(z.string()).optional(),
    maxAge: z.number().min(16).max(65).optional(),
    minAge: z.number().min(16).max(65).optional(),
    educationLevels: z.array(z.string()).optional(),
  }),
});

// Quiz question generation schema
export const quizGenerationSchema = z.object({
  topics: z.array(z.string()).min(1, 'At least one topic is required'),
  numberOfQuestions: z.number().min(5).max(50).default(15),
  difficulty: z.enum(['easy', 'medium', 'hard']).default('medium'),
});

export type Phase1Data = z.infer<typeof phase1Schema>;
export type Phase2Data = z.infer<typeof phase2Schema>;
export type QuizAnswer = z.infer<typeof quizAnswerSchema>;
export type VideoSubmission = z.infer<typeof videoSubmissionSchema>;
export type EligibilityRule = z.infer<typeof eligibilityRuleSchema>;
export type QuizGeneration = z.infer<typeof quizGenerationSchema>;
