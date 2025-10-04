'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { QuizComponent } from '@/components/QuizComponent';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle, XCircle, Clock, AlertCircle, ArrowRight } from 'lucide-react';

interface QuizQuestion {
  id: number;
  topic: string;
  question: string;
  options: string[];
  correctAnswer: number;
  difficulty: string;
}

interface QuizSession {
  id: number;
  candidateId: string;
  questions: number[];
  answers: Record<number, number>;
  score: number | null;
  passed: boolean | null;
  startedAt: string;
  completedAt: string | null;
  expiresAt: string;
}

export default function QuizPage() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token');
  
  const [session, setSession] = useState<QuizSession | null>(null);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isStarting, setIsStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submissionResult, setSubmissionResult] = useState<{
    score: number;
    passed: boolean;
    correctAnswers: number;
    totalQuestions: number;
    emailSent: boolean;
  } | null>(null);

  useEffect(() => {
    if (!token) {
      setError('Invalid or missing authentication token');
      setIsLoading(false);
      return;
    }

    startQuiz();
  }, [token]);

  const startQuiz = async () => {
    setIsStarting(true);
    setError(null);

    try {
      const response = await fetch('/api/quiz/start', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ token }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to start quiz');
      }

      setSession(result.session);
      setQuestions(result.questions);
      
      // Check if there's an existing session with completed quiz
      if (result.session.completedAt) {
        // Quiz already completed, show results
        setSubmissionResult({
          score: result.session.score || 0,
          passed: result.session.passed || false,
          correctAnswers: 0, // Would need to calculate from answers
          totalQuestions: questions.length,
          emailSent: false, // Would need to check if email was sent
        });
        setIsSubmitted(true);
      }
    } catch (err) {
      console.error('Error starting quiz:', err);
      setError(err instanceof Error ? err.message : 'Failed to start quiz');
    } finally {
      setIsLoading(false);
      setIsStarting(false);
    }
  };

  const handleSubmitQuiz = async (answers: Record<number, number>) => {
    setError(null);

    try {
      const response = await fetch('/api/quiz/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ token, answers }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to submit quiz');
      }

      setSubmissionResult(result);
      setIsSubmitted(true);
    } catch (err) {
      console.error('Submission error:', err);
      setError(err instanceof Error ? err.message : 'An unexpected error occurred');
    }
  };

  if (isLoading || isStarting) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
          <p className="text-white">
            {isStarting ? 'Starting your quiz...' : 'Loading...'}
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="w-full max-w-md glass-card border-red-400/30">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <div className="p-4 bg-red-500/20 rounded-full backdrop-blur-sm">
                <AlertCircle className="h-8 w-8 text-red-400" />
              </div>
            </div>
            <CardTitle className="text-2xl font-bold text-white mb-2">
              Quiz Access Denied
            </CardTitle>
            <CardDescription className="text-white/80">
              {error}
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <Button
              onClick={() => window.location.href = '/'}
              variant="glass"
              className="w-full"
            >
              Return to Home
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isSubmitted && submissionResult) {
    const { score, passed, correctAnswers, totalQuestions, emailSent } = submissionResult;
    
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="w-full max-w-2xl glass-card border-white/20">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <div className={`p-4 ${passed ? 'bg-green-500/20' : 'bg-red-500/20'} rounded-full backdrop-blur-sm`}>
                {passed ? (
                  <CheckCircle className="h-12 w-12 text-green-400" />
                ) : (
                  <XCircle className="h-12 w-12 text-red-400" />
                )}
              </div>
            </div>
            <CardTitle className={`text-3xl font-bold ${passed ? 'text-green-400' : 'text-red-400'} mb-2`}>
              {passed ? 'Quiz Completed!' : 'Quiz Complete'}
            </CardTitle>
            <CardDescription className="text-white/80 text-lg">
              {passed ? 'Congratulations! You passed the quiz.' : 'Thank you for completing the quiz.'}
            </CardDescription>
          </CardHeader>
          
          <CardContent className="space-y-6">
            {/* Score Display */}
            <div className="bg-white/10 rounded-lg p-6 backdrop-blur-sm border border-white/20">
              <h3 className="text-xl font-semibold text-white mb-4 text-center">
                Your Results
              </h3>
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <div className="text-3xl font-bold text-white">{score}%</div>
                  <div className="text-white/60 text-sm">Final Score</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-white">{correctAnswers}</div>
                  <div className="text-white/60 text-sm">Correct</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-white">{totalQuestions}</div>
                  <div className="text-white/60 text-sm">Total Questions</div>
                </div>
              </div>
            </div>

            {passed ? (
              <>
                <div className="bg-green-500/20 rounded-lg p-6 backdrop-blur-sm border border-green-400/30">
                  <h3 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                    <Clock className="h-5 w-5" />
                    What's Next?
                  </h3>
                  <div className="space-y-3 text-white/90">
                    <p>• You've been sent an email with your Phase 4 video submission link</p>
                    <p>• Check your email inbox (and spam folder) for the invitation</p>
                    <p>• You'll need to record and submit a 2-5 minute video</p>
                    <p>• The video link will be valid for 3 days</p>
                  </div>
                </div>

                <div className="bg-blue-500/20 rounded-lg p-4 backdrop-blur-sm border border-blue-400/30">
                  <p className="text-blue-200 text-sm">
                    <strong>Note:</strong> {emailSent 
                      ? 'Check your email for the Phase 4 invitation.' 
                      : 'If you don\'t receive the email within 5 minutes, please contact support.'
                    }
                  </p>
                </div>
              </>
            ) : (
              <div className="bg-red-500/20 rounded-lg p-6 backdrop-blur-sm border border-red-400/30">
                <h3 className="text-xl font-semibold text-white mb-4">
                  Quiz Results
                </h3>
                <p className="text-white/90 mb-4">
                  Unfortunately, you did not achieve the required passing score of 70%. 
                  Thank you for your interest in our internship program.
                </p>
                <p className="text-white/80 text-sm">
                  We encourage you to continue learning and consider applying to future opportunities.
                </p>
              </div>
            )}

            <div className="flex justify-center pt-4">
              <Button
                onClick={() => window.location.href = '/'}
                variant="glass"
                className="flex items-center gap-2"
              >
                Return to Home
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!session || questions.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-white">No quiz data found.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="p-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-white/10 rounded-lg backdrop-blur-sm">
                <svg className="h-8 w-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">CrewSelect</h1>
                <p className="text-white/70 text-sm">Phase 3: Knowledge Quiz</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Quiz Component */}
      {error && (
        <div className="max-w-4xl mx-auto px-6 mb-6">
          <div className="p-4 bg-red-500/20 border border-red-400/30 rounded-lg backdrop-blur-sm">
            <p className="text-red-200 text-center">{error}</p>
          </div>
        </div>
      )}
      
      <QuizComponent 
        session={session} 
        questions={questions} 
        onSubmit={handleSubmitQuiz} 
      />
    </div>
  );
}
