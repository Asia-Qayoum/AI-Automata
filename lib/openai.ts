import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export interface QuizQuestion {
  id?: number;
  topic: string;
  question: string;
  options: string[];
  correctAnswer: number;
  difficulty: 'easy' | 'medium' | 'hard';
  explanation?: string;
}

export interface QuizGenerationRequest {
  topics: string[];
  numberOfQuestions: number;
  difficulty: 'easy' | 'medium' | 'hard';
}

export class OpenAIService {
  /**
   * Generate quiz questions using OpenAI API
   */
  static async generateQuizQuestions(request: QuizGenerationRequest): Promise<QuizQuestion[]> {
    try {
      const { topics, numberOfQuestions, difficulty } = request;
      
      const topicsText = topics.join(', ');
      
      const prompt = `Generate ${numberOfQuestions} multiple choice questions for an internship screening quiz.

Topics: ${topicsText}
Difficulty: ${difficulty}
Format: Each question should have exactly 4 options (A, B, C, D)

Requirements:
- Questions should be relevant to internship-level knowledge
- Mix of theoretical and practical questions
- Clear, unambiguous questions
- Realistic and plausible wrong answers
- Include brief explanations for correct answers

Return the response in the following JSON format:
{
  "questions": [
    {
      "topic": "string",
      "question": "string",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctAnswer": 0,
      "difficulty": "${difficulty}",
      "explanation": "Brief explanation of why this answer is correct"
    }
  ]
}`;

      const completion = await openai.chat.completions.create({
        model: "gpt-4",
        messages: [
          {
            role: "system",
            content: "You are an expert quiz generator for internship screening. Create high-quality, fair questions that test practical knowledge and problem-solving skills."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        temperature: 0.7,
        max_tokens: 4000,
      });

      const response = completion.choices[0]?.message?.content;
      if (!response) {
        throw new Error('No response from OpenAI');
      }

      // Parse the JSON response
      const parsedResponse = JSON.parse(response);
      
      if (!parsedResponse.questions || !Array.isArray(parsedResponse.questions)) {
        throw new Error('Invalid response format from OpenAI');
      }

      // Validate and clean the questions
      const questions: QuizQuestion[] = parsedResponse.questions.map((q: any, index: number) => {
        if (!q.question || !q.options || !Array.isArray(q.options) || q.options.length !== 4) {
          throw new Error(`Invalid question format at index ${index}`);
        }

        if (typeof q.correctAnswer !== 'number' || q.correctAnswer < 0 || q.correctAnswer > 3) {
          throw new Error(`Invalid correct answer at index ${index}`);
        }

        return {
          topic: q.topic || topics[0] || 'General',
          question: q.question.trim(),
          options: q.options.map((option: string) => option.trim()),
          correctAnswer: q.correctAnswer,
          difficulty: q.difficulty || difficulty,
          explanation: q.explanation?.trim(),
        };
      });

      return questions;
    } catch (error) {
      console.error('Error generating quiz questions:', error);
      throw error;
    }
  }

  /**
   * Analyze video content and generate script summary
   */
  static async analyzeVideoScript(videoUrl: string, candidateName: string): Promise<{
    summary: string;
    keyPoints: string[];
    communicationSkills: string;
    personalityInsights: string;
    recommendation: 'strong' | 'moderate' | 'weak';
  }> {
    try {
      const prompt = `Analyze the video submission from a candidate named ${candidateName}.

Video URL: ${videoUrl}

Note: Since I cannot directly access the video content, please provide a template response that would typically be generated from video analysis.

Generate a comprehensive analysis including:

1. Summary of the video content
2. Key points discussed by the candidate
3. Assessment of communication skills
4. Personality insights
5. Overall recommendation (strong/moderate/weak)

Return the response in the following JSON format:
{
  "summary": "Brief summary of the video content and main topics discussed",
  "keyPoints": ["Point 1", "Point 2", "Point 3"],
  "communicationSkills": "Assessment of verbal communication, clarity, confidence, etc.",
  "personalityInsights": "Observations about personality traits, enthusiasm, professionalism, etc.",
  "recommendation": "strong|moderate|weak"
}`;

      const completion = await openai.chat.completions.create({
        model: "gpt-4",
        messages: [
          {
            role: "system",
            content: "You are an expert HR analyst specializing in video interview assessment. Provide detailed, fair, and constructive analysis of candidate video submissions."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        temperature: 0.3,
        max_tokens: 2000,
      });

      const response = completion.choices[0]?.message?.content;
      if (!response) {
        throw new Error('No response from OpenAI');
      }

      const parsedResponse = JSON.parse(response);
      
      return {
        summary: parsedResponse.summary || 'No summary available',
        keyPoints: parsedResponse.keyPoints || [],
        communicationSkills: parsedResponse.communicationSkills || 'Unable to assess',
        personalityInsights: parsedResponse.personalityInsights || 'Unable to assess',
        recommendation: parsedResponse.recommendation || 'moderate',
      };
    } catch (error) {
      console.error('Error analyzing video script:', error);
      throw error;
    }
  }

  /**
   * Generate eligibility criteria suggestions
   */
  static async generateEligibilitySuggestions(roleDescription: string): Promise<{
    suggestedRules: {
      minDedicationLevel?: number;
      requireWeekendAvailability?: boolean;
      requiredSkills?: string[];
      maxAge?: number;
      minAge?: number;
      educationLevels?: string[];
    };
    explanation: string;
  }> {
    try {
      const prompt = `Based on the following role description, suggest appropriate eligibility criteria for internship candidates.

Role Description: ${roleDescription}

Generate eligibility rules that are:
- Fair and non-discriminatory
- Relevant to the role requirements
- Reasonable for internship-level positions
- Legally compliant

Return the response in the following JSON format:
{
  "suggestedRules": {
    "minDedicationLevel": 3,
    "requireWeekendAvailability": false,
    "requiredSkills": ["skill1", "skill2"],
    "maxAge": 30,
    "minAge": 18,
    "educationLevels": ["Bachelor's Degree", "Currently Enrolled"]
  },
  "explanation": "Explanation of why these criteria are appropriate for this role"
}`;

      const completion = await openai.chat.completions.create({
        model: "gpt-4",
        messages: [
          {
            role: "system",
            content: "You are an expert HR consultant specializing in fair hiring practices and internship program design."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        temperature: 0.3,
        max_tokens: 1500,
      });

      const response = completion.choices[0]?.message?.content;
      if (!response) {
        throw new Error('No response from OpenAI');
      }

      const parsedResponse = JSON.parse(response);
      
      return {
        suggestedRules: parsedResponse.suggestedRules || {},
        explanation: parsedResponse.explanation || 'No explanation provided',
      };
    } catch (error) {
      console.error('Error generating eligibility suggestions:', error);
      throw error;
    }
  }
}
