import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function PrivacyPage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-4xl glass-card border-white/20">
        <CardHeader>
          <CardTitle className="text-3xl font-bold text-white">Privacy Policy</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6 text-white/90">
          <div>
            <h2 className="text-xl font-semibold text-white mb-3">Information We Collect</h2>
            <p>
              We collect information you provide during the application process, including 
              personal details, educational background, skills, and responses to assessment questions.
            </p>
          </div>
          
          <div>
            <h2 className="text-xl font-semibold text-white mb-3">How We Use Your Information</h2>
            <p>
              Your information is used to evaluate your candidacy for our internship program. 
              This includes automated assessments, manual reviews, and communication about 
              your application status.
            </p>
          </div>
          
          <div>
            <h2 className="text-xl font-semibold text-white mb-3">Data Security</h2>
            <p>
              We implement industry-standard security measures to protect your personal information. 
              All data is encrypted in transit and at rest, and access is restricted to authorized personnel only.
            </p>
          </div>
          
          <div>
            <h2 className="text-xl font-semibold text-white mb-3">Your Rights</h2>
            <p>
              You have the right to access, update, or delete your personal information. 
              You may also request a copy of your data or withdraw your application at any time.
            </p>
          </div>
          
          <div>
            <h2 className="text-xl font-semibold text-white mb-3">Data Retention</h2>
            <p>
              We retain your application data for the duration of the selection process. 
              Unsuccessful candidates' data is deleted within 30 days of the final decision.
            </p>
          </div>
          
          <div className="pt-6 border-t border-white/20">
            <p className="text-sm text-white/70">
              For questions about this privacy policy, please contact us at privacy@crewselect.com
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
