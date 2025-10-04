'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { Phase4Form } from '@/components/Phase4Form';
import { type VideoSubmission } from '@/lib/validations';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle, Clock, Mail, ArrowRight, AlertCircle, Brain } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface CandidateData {
  candidateId: string;
  name: string;
  email: string;
  currentPhase: number;
  quizPassed: boolean;
  quizScore: number | null;
}

interface VideoAnalysis {
  summary: string;
  keyPoints: string[];
  communicationSkills: string;
  personalityInsights: string;
  recommendation: 'strong' | 'moderate' | 'weak';
}

export default function VideoSubmissionPage() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token');
  
  const [candidateData, setCandidateData] = useState<CandidateData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submissionResult, setSubmissionResult] = useState<{
    videoAnalysis: VideoAnalysis;
    submittedAt: string;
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
      const response = await fetch(`/api/phase4?token=${token}`);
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

  const handleSubmit = async (data: VideoSubmission) => {
    setIsSubmitting(true);
    setError(null);

    try {
      const response = await fetch('/api/phase4', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ ...data, token }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to submit video');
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
    const { videoAnalysis } = submissionResult;
    
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="w-full max-w-4xl glass-card border-white/20">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <div className="p-4 bg-green-500/20 rounded-full backdrop-blur-sm">
                <CheckCircle className="h-12 w-12 text-green-400" />
              </div>
            </div>
            <CardTitle className="text-3xl font-bold text-green-400 mb-2">
              Video Submitted Successfully!
            </CardTitle>
            <CardDescription className="text-white/80 text-lg">
              Thank you for completing all phases of the CrewSelect application process.
            </CardDescription>
          </CardHeader>
          
          <CardContent className="space-y-6">
            {/* AI Analysis Results */}
            <div className="bg-blue-500/20 rounded-lg p-6 backdrop-blur-sm border border-blue-400/30">
              <h3 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                <Brain className="h-5 w-5" />
                AI Video Analysis
              </h3>
              
              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold text-white mb-2">Summary:</h4>
                  <p className="text-white/90 text-sm leading-relaxed">{videoAnalysis.summary}</p>
                </div>
                
                <div>
                  <h4 className="font-semibold text-white mb-2">Key Points:</h4>
                  <ul className="space-y-1">
                    {videoAnalysis.keyPoints.map((point, index) => (
                      <li key={index} className="text-white/90 text-sm flex items-start gap-2">
                        <span className="text-blue-400 mt-1">•</span>
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-semibold text-white mb-2">Communication Skills:</h4>
                    <p className="text-white/90 text-sm">{videoAnalysis.communicationSkills}</p>
                  </div>
                  
                  <div>
                    <h4 className="font-semibold text-white mb-2">Personality Insights:</h4>
                    <p className="text-white/90 text-sm">{videoAnalysis.personalityInsights}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <h4 className="font-semibold text-white">AI Recommendation:</h4>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                    videoAnalysis.recommendation === 'strong' 
                      ? 'bg-green-500/20 text-green-300 border border-green-400/30'
                      : videoAnalysis.recommendation === 'moderate'
                      ? 'bg-yellow-500/20 text-yellow-300 border border-yellow-400/30'
                      : 'bg-red-500/20 text-red-300 border border-red-400/30'
                  }`}>
                    {videoAnalysis.recommendation.charAt(0).toUpperCase() + videoAnalysis.recommendation.slice(1)}
                  </span>
                </div>
              </div>
            </div>

            {/* Next Steps */}
            <div className="bg-green-500/20 rounded-lg p-6 backdrop-blur-sm border border-green-400/30">
              <h3 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                <Clock className="h-5 w-5" />
                What Happens Next?
              </h3>
              <div className="space-y-3 text-white/90">
                <p>• Our admin team will review your video submission and AI analysis</p>
                <p>• You'll receive an email notification within 3-5 business days</p>
                <p>• Successful candidates will be invited for a final interview</p>
                <p>• We'll contact you to schedule the next steps</p>
              </div>
            </div>

            {/* Timeline */}
            <div className="bg-white/10 rounded-lg p-6 backdrop-blur-sm border border-white/20">
              <h3 className="text-xl font-semibold text-white mb-4">Application Timeline</h3>
              <div className="space-y-3">
                {[
                  { phase: 'Phase 1', status: 'Completed', description: 'Initial application submitted' },
                  { phase: 'Phase 2', status: 'Completed', description: 'Informal CV and eligibility evaluation' },
                  { phase: 'Phase 3', status: 'Completed', description: `Quiz completed (Score: ${candidateData?.quizScore || 'N/A'}%)` },
                  { phase: 'Phase 4', status: 'Completed', description: 'Video submission and AI analysis' },
                  { phase: 'Final Review', status: 'Pending', description: 'Admin review and final interview invitation' },
                ].map((item, index) => (
                  <div key={index} className="flex items-center gap-4">
                    <div className={`w-3 h-3 rounded-full ${
                      item.status === 'Completed' ? 'bg-green-400' : 'bg-yellow-400'
                    }`}></div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-white">{item.phase}</span>
                        <span className={`px-2 py-1 rounded-full text-xs ${
                          item.status === 'Completed' 
                            ? 'bg-green-500/20 text-green-300'
                            : 'bg-yellow-500/20 text-yellow-300'
                        }`}>
                          {item.status}
                        </span>
                      </div>
                      <p className="text-white/60 text-sm">{item.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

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
                <p className="text-white/70 text-sm">Phase 4: Video Submission</p>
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
        
        <Phase4Form 
          candidateData={candidateData} 
          onSubmit={handleSubmit} 
          isLoading={isSubmitting} 
        />
      </div>
    </div>
  );
}
