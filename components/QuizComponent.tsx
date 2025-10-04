'use client';

import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Clock, CheckCircle, XCircle, AlertTriangle } from 'lucide-react';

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

interface QuizComponentProps {
  session: QuizSession;
  questions: QuizQuestion[];
  onSubmit: (answers: Record<number, number>) => Promise<void>;
}

export function QuizComponent({ session, questions, onSubmit }: QuizComponentProps) {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>(session.answers || {});
  const [timeRemaining, setTimeRemaining] = useState<number | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [warningShown, setWarningShown] = useState(false);

  const currentQuestion = questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / questions.length) * 100;
  const questionsAnswered = Object.keys(answers).length;

  // Timer for individual questions (60 seconds)
  useEffect(() => {
    if (!currentQuestion) return;

    let timer: NodeJS.Timeout;
    
    const startQuestionTimer = () => {
      setTimeRemaining(60);
      timer = setInterval(() => {
        setTimeRemaining(prev => {
          if (prev === null || prev <= 1) {
            // Time's up - auto-save and move to next question
            handleNextQuestion();
            return null;
          }
          return prev - 1;
        });
      }, 1000);
    };

    startQuestionTimer();

    return () => {
      if (timer) clearInterval(timer);
    };
  }, [currentQuestionIndex]);

  // Warning at 10 seconds remaining
  useEffect(() => {
    if (timeRemaining === 10 && !warningShown) {
      setWarningShown(true);
      // You could add a toast notification here
    }
  }, [timeRemaining, warningShown]);

  const handleAnswerSelect = useCallback((answerIndex: number) => {
    if (!currentQuestion) return;

    const newAnswers = {
      ...answers,
      [currentQuestion.id]: answerIndex,
    };
    
    setAnswers(newAnswers);
    
    // Auto-save answer
    saveAnswer(currentQuestion.id, answerIndex);
  }, [answers, currentQuestion]);

  const saveAnswer = async (questionId: number, answerIndex: number) => {
    try {
      await fetch('/api/quiz/save-answer', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          questionId,
          answerIndex,
        }),
      });
    } catch (error) {
      console.error('Failed to save answer:', error);
    }
  };

  const handleNextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      setWarningShown(false);
    }
  };

  const handlePreviousQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
      setWarningShown(false);
    }
  };

  const handleSubmitQuiz = async () => {
    setIsSubmitting(true);
    try {
      await onSubmit(answers);
    } finally {
      setIsSubmitting(false);
    }
  };

  const isLastQuestion = currentQuestionIndex === questions.length - 1;
  const hasAnsweredCurrent = currentQuestion ? answers[currentQuestion.id] !== undefined : false;

  if (!currentQuestion) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-white">Loading quiz...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4">
      <div className="max-w-4xl mx-auto">
        {/* Quiz Header */}
        <Card className="mb-6 glass-card border-white/20">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-2xl font-bold text-white">
                  Phase 3: Knowledge Quiz
                </CardTitle>
                <CardDescription className="text-white/80">
                  Question {currentQuestionIndex + 1} of {questions.length}
                </CardDescription>
              </div>
              <div className="text-right">
                <div className="flex items-center gap-2 text-white">
                  <Clock className="h-5 w-5" />
                  <span className="font-mono text-lg">
                    {timeRemaining !== null ? `${timeRemaining}s` : '--'}
                  </span>
                </div>
                <p className="text-white/60 text-sm">
                  {questionsAnswered} of {questions.length} answered
                </p>
              </div>
            </div>
            
            {/* Progress Bar */}
            <div className="mt-4">
              <Progress value={progress} className="h-2" />
            </div>
          </CardHeader>
        </Card>

        {/* Question Card */}
        <Card className="mb-6 glass-card border-white/20">
          <CardHeader>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 bg-blue-500/20 text-blue-300 rounded-full text-sm">
                  {currentQuestion.topic}
                </span>
                <span className="px-3 py-1 bg-purple-500/20 text-purple-300 rounded-full text-sm">
                  {currentQuestion.difficulty}
                </span>
              </div>
              
              {timeRemaining !== null && timeRemaining <= 10 && (
                <div className="flex items-center gap-2 text-orange-400">
                  <AlertTriangle className="h-4 w-4" />
                  <span className="text-sm font-medium">
                    {timeRemaining <= 5 ? 'Time almost up!' : 'Time running low!'}
                  </span>
                </div>
              )}
            </div>
            
            <CardTitle className="text-xl text-white leading-relaxed">
              {currentQuestion.question}
            </CardTitle>
          </CardHeader>
          
          <CardContent className="space-y-3">
            {currentQuestion.options.map((option, index) => (
              <button
                key={index}
                onClick={() => handleAnswerSelect(index)}
                className={`w-full p-4 text-left rounded-lg border transition-all duration-200 ${
                  answers[currentQuestion.id] === index
                    ? 'bg-blue-500/20 border-blue-400/50 text-blue-300'
                    : 'bg-white/10 border-white/20 text-white hover:bg-white/20 hover:border-white/30'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                    answers[currentQuestion.id] === index
                      ? 'border-blue-400 bg-blue-500/20'
                      : 'border-white/40'
                  }`}>
                    {answers[currentQuestion.id] === index && (
                      <CheckCircle className="h-4 w-4 text-blue-400" />
                    )}
                  </div>
                  <span className="font-medium">{String.fromCharCode(65 + index)}.</span>
                  <span>{option}</span>
                </div>
              </button>
            ))}
          </CardContent>
        </Card>

        {/* Navigation */}
        <Card className="glass-card border-white/20">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <Button
                onClick={handlePreviousQuestion}
                disabled={currentQuestionIndex === 0}
                variant="glass"
                className="flex items-center gap-2"
              >
                ← Previous
              </Button>

              <div className="flex items-center gap-4">
                {isLastQuestion ? (
                  <Button
                    onClick={handleSubmitQuiz}
                    disabled={isSubmitting || questionsAnswered < questions.length}
                    className="bg-green-500/20 hover:bg-green-500/30 text-green-300 border-green-400/30"
                  >
                    {isSubmitting ? (
                      <div className="flex items-center gap-2">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-green-300"></div>
                        Submitting...
                      </div>
                    ) : (
                      'Submit Quiz'
                    )}
                  </Button>
                ) : (
                  <Button
                    onClick={handleNextQuestion}
                    variant="glass"
                    className="flex items-center gap-2"
                  >
                    Next →
                  </Button>
                )}
              </div>
            </div>
            
            <div className="mt-4 text-center">
              <p className="text-white/60 text-sm">
                {questionsAnswered === questions.length ? (
                  <span className="text-green-400">All questions answered! Ready to submit.</span>
                ) : (
                  `${questions.length - questionsAnswered} questions remaining`
                )}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
