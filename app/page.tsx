'use client';

import { useState } from 'react';
import { Phase1Form } from '@/components/Phase1Form';
import { type Phase1Data } from '@/lib/validations';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle, Mail, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function HomePage() {
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (data: Phase1Data) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/phase1', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to submit application');
      }

      setIsSubmitted(true);
    } catch (err) {
      console.error('Submission error:', err);
      setError(err instanceof Error ? err.message : 'An unexpected error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  if (isSubmitted) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="w-full max-w-2xl glass-card border-white/20">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <div className="p-4 bg-green-500/20 rounded-full backdrop-blur-sm">
                <CheckCircle className="h-12 w-12 text-green-400" />
              </div>
            </div>
            <CardTitle className="text-3xl font-bold text-white mb-2">
              Application Submitted Successfully!
            </CardTitle>
            <CardDescription className="text-white/80 text-lg">
              Thank you for completing Phase 1 of the CrewSelect application process.
            </CardDescription>
          </CardHeader>
          
          <CardContent className="space-y-6">
            <div className="bg-white/10 rounded-lg p-6 backdrop-blur-sm border border-white/20">
              <h3 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                <Mail className="h-5 w-5" />
                What's Next?
              </h3>
              <div className="space-y-3 text-white/90">
                <p>• We've sent you a confirmation email with your Phase 2 application link</p>
                <p>• Check your email inbox (and spam folder) for the next steps</p>
                <p>• The Phase 2 link will be valid for 7 days</p>
                <p>• Phase 2 will take approximately 10-15 minutes to complete</p>
              </div>
            </div>

            <div className="bg-blue-500/20 rounded-lg p-4 backdrop-blur-sm border border-blue-400/30">
              <p className="text-blue-200 text-sm">
                <strong>Important:</strong> If you don't receive the email within 5 minutes, 
                please check your spam folder or contact our support team.
              </p>
            </div>

            <div className="flex justify-center pt-4">
              <Button
                onClick={() => window.location.reload()}
                variant="glass"
                className="flex items-center gap-2"
              >
                Submit Another Application
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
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
                <p className="text-white/70 text-sm">Automated Internship Screening</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="pb-12">
        {/* Hero Section */}
        <div className="max-w-4xl mx-auto px-6 mb-12">
          <div className="text-center">
            <h2 className="text-4xl md:text-6xl font-bold text-white mb-6">
              Join Our
              <span className="block bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                Dream Team
              </span>
            </h2>
            <p className="text-xl text-white/80 mb-8 max-w-2xl mx-auto">
              Start your journey with our streamlined 4-phase screening process. 
              Show us your potential and become part of something extraordinary.
            </p>
          </div>
        </div>

        {/* Phase 1 Form */}
        <div className="max-w-6xl mx-auto px-6">
          {error && (
            <div className="mb-6 p-4 bg-red-500/20 border border-red-400/30 rounded-lg backdrop-blur-sm">
              <p className="text-red-200 text-center">{error}</p>
            </div>
          )}
          
          <Phase1Form onSubmit={handleSubmit} isLoading={isLoading} />
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-16 p-6 border-t border-white/10">
        <div className="max-w-7xl mx-auto text-center">
          <p className="text-white/60 text-sm">
            © 2024 CrewSelect. All rights reserved. | 
            <a href="/terms" className="hover:text-white/80 ml-1">Terms</a> | 
            <a href="/privacy" className="hover:text-white/80 ml-1">Privacy</a>
          </p>
        </div>
      </footer>
    </div>
  );
}
