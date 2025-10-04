'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { videoSubmissionSchema, type VideoSubmission } from '@/lib/validations';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Video, Upload, Link, AlertCircle, CheckCircle, ExternalLink } from 'lucide-react';

interface Phase4FormProps {
  candidateData: {
    candidateId: string;
    name: string;
    email: string;
  };
  onSubmit: (data: VideoSubmission) => Promise<void>;
  isLoading?: boolean;
}

export function Phase4Form({ candidateData, onSubmit, isLoading = false }: Phase4FormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [videoPreview, setVideoPreview] = useState<string | null>(null);
  const [isValidUrl, setIsValidUrl] = useState<boolean | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<VideoSubmission>({
    resolver: zodResolver(videoSubmissionSchema),
  });

  const videoUrl = watch('videoUrl');

  useEffect(() => {
    if (videoUrl) {
      const isValid = validateVideoUrl(videoUrl);
      setIsValidUrl(isValid);
      
      if (isValid) {
        setVideoPreview(videoUrl);
      } else {
        setVideoPreview(null);
      }
    } else {
      setIsValidUrl(null);
      setVideoPreview(null);
    }
  }, [videoUrl]);

  const validateVideoUrl = (url: string): boolean => {
    try {
      const urlObj = new URL(url);
      const hostname = urlObj.hostname.toLowerCase();
      
      return (
        hostname.includes('drive.google.com') ||
        hostname.includes('youtube.com') ||
        hostname.includes('youtu.be') ||
        hostname.includes('vimeo.com') ||
        hostname.includes('dropbox.com')
      );
    } catch {
      return false;
    }
  };

  const getVideoServiceName = (url: string): string => {
    try {
      const urlObj = new URL(url);
      const hostname = urlObj.hostname.toLowerCase();
      
      if (hostname.includes('drive.google.com')) return 'Google Drive';
      if (hostname.includes('youtube.com') || hostname.includes('youtu.be')) return 'YouTube';
      if (hostname.includes('vimeo.com')) return 'Vimeo';
      if (hostname.includes('dropbox.com')) return 'Dropbox';
      
      return 'Unknown';
    } catch {
      return 'Unknown';
    }
  };

  const handleFormSubmit = async (data: VideoSubmission) => {
    setIsSubmitting(true);
    try {
      await onSubmit(data);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl glass-card border-white/20">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <div className="p-3 bg-white/10 rounded-full backdrop-blur-sm">
              <Video className="h-8 w-8 text-white" />
            </div>
          </div>
          <CardTitle className="text-3xl font-bold text-white mb-2">
            Final Phase: Video Submission
          </CardTitle>
          <CardDescription className="text-white/80 text-lg">
            Congratulations on reaching the final phase, {candidateData.name}!
          </CardDescription>
        </CardHeader>
        
        <CardContent>
          <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
            {/* Video Guidelines */}
            <div className="space-y-4">
              <h3 className="text-xl font-semibold text-white flex items-center gap-2">
                <Upload className="h-5 w-5" />
                Video Guidelines
              </h3>
              
              <div className="bg-blue-500/20 rounded-lg p-6 backdrop-blur-sm border border-blue-400/30">
                <h4 className="font-semibold text-white mb-3">Please record a 2-5 minute video that includes:</h4>
                <ul className="space-y-2 text-white/90 text-sm">
                  <li className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-green-400 mt-0.5 flex-shrink-0" />
                    <span>Introduce yourself and tell us about your background</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-green-400 mt-0.5 flex-shrink-0" />
                    <span>Explain why you want to join our internship program</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-green-400 mt-0.5 flex-shrink-0" />
                    <span>Share your career goals and what you hope to learn</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-green-400 mt-0.5 flex-shrink-0" />
                    <span>Demonstrate your communication skills and personality</span>
                  </li>
                </ul>
              </div>

              <div className="bg-yellow-500/20 rounded-lg p-4 backdrop-blur-sm border border-yellow-400/30">
                <div className="flex items-start gap-2">
                  <AlertCircle className="h-5 w-5 text-yellow-400 mt-0.5 flex-shrink-0" />
                  <div className="text-yellow-200 text-sm">
                    <p className="font-semibold mb-1">Important:</p>
                    <ul className="space-y-1">
                      <li>• Ensure good lighting and clear audio</li>
                      <li>• Look directly at the camera when speaking</li>
                      <li>• Be yourself and let your personality shine through</li>
                      <li>• Make sure the video is set to public or unlisted</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            {/* Video URL Input */}
            <div className="space-y-4">
              <h3 className="text-xl font-semibold text-white flex items-center gap-2">
                <Link className="h-5 w-5" />
                Submit Your Video
              </h3>
              
              <div className="space-y-2">
                <Label htmlFor="videoUrl" className="text-white">
                  Video URL *
                </Label>
                <Input
                  id="videoUrl"
                  type="url"
                  placeholder="https://drive.google.com/file/d/your-video-id/view"
                  {...register('videoUrl')}
                  className="bg-white/10 border-white/20 text-white placeholder:text-white/60"
                />
                {errors.videoUrl && (
                  <p className="text-red-300 text-sm">{errors.videoUrl.message}</p>
                )}
                
                {/* URL Validation Feedback */}
                {videoUrl && isValidUrl !== null && (
                  <div className={`flex items-center gap-2 text-sm ${
                    isValidUrl ? 'text-green-300' : 'text-red-300'
                  }`}>
                    {isValidUrl ? (
                      <>
                        <CheckCircle className="h-4 w-4" />
                        <span>Valid {getVideoServiceName(videoUrl)} URL detected</span>
                      </>
                    ) : (
                      <>
                        <AlertCircle className="h-4 w-4" />
                        <span>Please provide a valid Google Drive, YouTube, Vimeo, or Dropbox URL</span>
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Supported Platforms */}
            <div className="space-y-4">
              <h3 className="text-xl font-semibold text-white">
                Supported Platforms
              </h3>
              
              <div className="grid grid-cols-2 gap-4">
                {[
                  { name: 'Google Drive', icon: '📁', description: 'Upload and share publicly' },
                  { name: 'YouTube', icon: '📺', description: 'Public or unlisted videos' },
                  { name: 'Vimeo', icon: '🎬', description: 'Public or password-protected' },
                  { name: 'Dropbox', icon: '📦', description: 'Create shareable link' },
                ].map((platform) => (
                  <div key={platform.name} className="p-4 bg-white/10 rounded-lg border border-white/20">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-2xl">{platform.icon}</span>
                      <h4 className="font-semibold text-white">{platform.name}</h4>
                    </div>
                    <p className="text-white/70 text-sm">{platform.description}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Video Preview */}
            {videoPreview && isValidUrl && (
              <div className="space-y-4">
                <h3 className="text-xl font-semibold text-white">
                  Video Preview
                </h3>
                
                <div className="bg-white/10 rounded-lg p-4 border border-white/20">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-white font-medium">{getVideoServiceName(videoPreview)}</span>
                    <a
                      href={videoPreview}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 text-blue-300 hover:text-blue-200 text-sm"
                    >
                      <ExternalLink className="h-4 w-4" />
                      Open Video
                    </a>
                  </div>
                  <p className="text-white/60 text-sm break-all">{videoPreview}</p>
                </div>
              </div>
            )}

            {/* Submission Guidelines */}
            <div className="bg-green-500/20 rounded-lg p-4 backdrop-blur-sm border border-green-400/30">
              <h4 className="font-semibold text-white mb-2">What happens next?</h4>
              <ul className="space-y-1 text-green-200 text-sm">
                <li>• Our AI will analyze your video content and communication skills</li>
                <li>• The admin team will review your submission within 3-5 business days</li>
                <li>• You'll receive an email notification about the final decision</li>
                <li>• Successful candidates will be invited for a final interview</li>
              </ul>
            </div>

            {/* Submit Button */}
            <div className="pt-6">
              <Button
                type="submit"
                disabled={isSubmitting || isLoading || !isValidUrl}
                className="w-full bg-white/20 hover:bg-white/30 text-white border-white/30 backdrop-blur-sm text-lg py-6"
              >
                {isSubmitting ? (
                  <div className="flex items-center gap-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    Processing Video Submission...
                  </div>
                ) : (
                  'Submit Video & Complete Application'
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
