import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function TermsPage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-4xl glass-card border-white/20">
        <CardHeader>
          <CardTitle className="text-3xl font-bold text-white">Terms and Conditions</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6 text-white/90">
          <div>
            <h2 className="text-xl font-semibold text-white mb-3">1. Application Process</h2>
            <p>
              By submitting your application through CrewSelect, you agree to participate in our 
              4-phase screening process. Each phase is designed to assess your qualifications, 
              skills, and fit for our internship program.
            </p>
          </div>
          
          <div>
            <h2 className="text-xl font-semibold text-white mb-3">2. Data Collection</h2>
            <p>
              We collect personal information including your name, email, education details, 
              skills, and other relevant information as part of the screening process. 
              This information is used solely for evaluation purposes.
            </p>
          </div>
          
          <div>
            <h2 className="text-xl font-semibold text-white mb-3">3. Privacy</h2>
            <p>
              Your personal information is protected and will not be shared with third parties 
              without your consent. We implement appropriate security measures to protect your data.
            </p>
          </div>
          
          <div>
            <h2 className="text-xl font-semibold text-white mb-3">4. Process Integrity</h2>
            <p>
              All phases must be completed honestly and without external assistance. 
              Any attempt to circumvent the process may result in disqualification.
            </p>
          </div>
          
          <div className="pt-6 border-t border-white/20">
            <p className="text-sm text-white/70">
              Last updated: December 2024. These terms may be updated periodically.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
