'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { Phase2Form } from '@/components/Phase2Form';
import { type Phase2Data } from '@/lib/validations';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle, XCircle, Mail, ArrowRight, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface CandidateData {
  candidateId: string;
  name: string;
  email: string;
  currentPhase: number;
}

export default function Phase2Page() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token');
  
  const [candidateData, setCandidateData] = useState<CandidateData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submissionResult, setSubmissionResult] = useState<{
    eligible: boolean;
    reasons: string[];
    emailSent: boolean;
  } | null>(null);

  useEffect(() => {
    if (!token) {
      setError('Invalid or missing authentication token');
      setIsLoading(false);
      return;
    }

    fetchCandidateData();
  }, [token]);

  const fetchCandidateData = async () => {
    try {
      const response = await fetch(`/api/phase2?token=${token}`);
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to fetch candidate data');
      }

      setCandidateData(result.candidate);
    } catch (err) {
      console.error('Error fetching candidate data:', err);
      setError(err instanceof Error ? err.message : 'Failed to load candidate data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (data: Phase2Data) => {
    setIsSubmitting(true);
    setError(null);

    try {
      const response = await fetch('/api/phase2', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ ...data, token }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to submit application');
      }

      setSubmissionResult(result);
      setIsSubmitted(true);
    } catch (err) {
      console.error('Submission error:', err);
      setError(err instanceof Error ? err.message : 'An unexpected error occurred');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
          <p className="text-white">Loading your application...</p>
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
              Access Denied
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
    const isEligible = submissionResult.eligible;
    
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="w-full max-w-2xl glass-card border-white/20">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <div className={`p-4 ${isEligible ? 'bg-green-500/20' : 'bg-red-500/20'} rounded-full backdrop-blur-sm`}>
                {isEligible ? (
                  <CheckCircle className="h-12 w-12 text-green-400" />
                ) : (
                  <XCircle className="h-12 w-12 text-red-400" />
                )}
              </div>
            </div>
            <CardTitle className={`text-3xl font-bold ${isEligible ? 'text-green-400' : 'text-red-400'} mb-2`}>
              {isEligible ? 'Congratulations!' : 'Application Review Complete'}
            </CardTitle>
            <CardDescription className="text-white/80 text-lg">
              {isEligible 
                ? 'You are eligible to proceed to Phase 3!'
                : 'Thank you for your interest in our internship program.'
              }
            </CardDescription>
          </CardHeader>
          
          <CardContent className="space-y-6">
            {isEligible ? (
              <>
                <div className="bg-green-500/20 rounded-lg p-6 backdrop-blur-sm border border-green-400/30">
                  <h3 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                    <Mail className="h-5 w-5" />
                    What's Next?
                  </h3>
                  <div className="space-y-3 text-white/90">
                    <p>• We've sent you an email with your Phase 3 quiz link</p>
                    <p>• Check your email inbox (and spam folder) for the quiz invitation</p>
                    <p>• The quiz will be available for 5 hours once you start</p>
                    <p>• You'll have 60 seconds per question with auto-save functionality</p>
                  </div>
                </div>

                {submissionResult.reasons.length > 0 && (
                  <div className="bg-blue-500/20 rounded-lg p-4 backdrop-blur-sm border border-blue-400/30">
                    <h4 className="font-semibold text-white mb-2">Evaluation Results:</h4>
                    <ul className="text-blue-200 text-sm space-y-1">
                      {submissionResult.reasons.map((reason, index) => (
                        <li key={index}>• {reason}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </>
            ) : (
              <>
                <div className="bg-red-500/20 rounded-lg p-6 backdrop-blur-sm border border-red-400/30">
                  <h3 className="text-xl font-semibold text-white mb-4">
                    Application Status
                  </h3>
                  <p className="text-white/90 mb-4">
                    After careful evaluation of your application, we have determined that you 
                    do not meet our current eligibility criteria for this internship program.
                  </p>
                  
                  {submissionResult.reasons.length > 0 && (
                    <div className="mb-4">
                      <h4 className="font-semibold text-white mb-2">Evaluation Details:</h4>
                      <ul className="text-red-200 text-sm space-y-1">
                        {submissionResult.reasons.map((reason, index) => (
                          <li key={index}>• {reason}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  
                  <p className="text-white/80 text-sm">
                    We encourage you to continue developing your skills and consider applying 
                    to future opportunities with us.
                  </p>
                </div>

                <div className="bg-blue-500/20 rounded-lg p-4 backdrop-blur-sm border border-blue-400/30">
                  <p className="text-blue-200 text-sm">
                    <strong>Note:</strong> Your application data will be automatically deleted 
                    within 30 days as per our privacy policy.
                  </p>
                </div>
              </>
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

  if (!candidateData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-white">No candidate data found.</p>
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
                <p className="text-white/70 text-sm">Phase 2: Informal CV</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-6">
        {error && (
          <div className="mb-6 p-4 bg-red-500/20 border border-red-400/30 rounded-lg backdrop-blur-sm">
            <p className="text-red-200 text-center">{error}</p>
          </div>
        )}
        
        <Phase2Form 
          candidateData={candidateData} 
          onSubmit={handleSubmit} 
          isLoading={isSubmitting} 
        />
      </div>
    </div>
  );
}
