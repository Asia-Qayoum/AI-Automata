'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Video, User, Mail, Calendar, CheckCircle, XCircle, ExternalLink, Brain, MessageSquare } from 'lucide-react';

interface VideoAnalysis {
  summary: string;
  keyPoints: string[];
  communicationSkills: string;
  personalityInsights: string;
  recommendation: 'strong' | 'moderate' | 'weak';
}

interface VideoSubmission {
  id: number;
  candidateId: string;
  name: string;
  email: string;
  videoUrl: string;
  videoScriptSummary: VideoAnalysis | null;
  videoApproved: boolean | null;
  videoSubmittedAt: string;
  quizScore: number | null;
  quizPassed: boolean | null;
  currentPhase: number;
  createdAt: string;
}

interface VideoReviewCardProps {
  video: VideoSubmission;
  onApprove: (candidateId: string, approved: boolean) => Promise<void>;
  isProcessing: boolean;
}

export function VideoReviewCard({ video, onApprove, isProcessing }: VideoReviewCardProps) {
  const [showAnalysis, setShowAnalysis] = useState(false);
  const [isApproving, setIsApproving] = useState(false);
  const [isRejecting, setIsRejecting] = useState(false);

  const handleApprove = async () => {
    setIsApproving(true);
    try {
      await onApprove(video.candidateId, true);
    } finally {
      setIsApproving(false);
    }
  };

  const handleReject = async () => {
    setIsRejecting(true);
    try {
      await onApprove(video.candidateId, false);
    } finally {
      setIsRejecting(false);
    }
  };

  const getStatusBadge = () => {
    if (video.videoApproved === null) {
      return <Badge variant="secondary" className="bg-yellow-500/20 text-yellow-300">Pending Review</Badge>;
    } else if (video.videoApproved) {
      return <Badge variant="secondary" className="bg-green-500/20 text-green-300">Approved</Badge>;
    } else {
      return <Badge variant="secondary" className="bg-red-500/20 text-red-300">Rejected</Badge>;
    }
  };

  const getRecommendationBadge = () => {
    if (!video.videoScriptSummary) return null;
    
    const { recommendation } = video.videoScriptSummary;
    const colors = {
      strong: 'bg-green-500/20 text-green-300 border-green-400/30',
      moderate: 'bg-yellow-500/20 text-yellow-300 border-yellow-400/30',
      weak: 'bg-red-500/20 text-red-300 border-red-400/30',
    };

    return (
      <Badge variant="outline" className={colors[recommendation]}>
        AI: {recommendation.charAt(0).toUpperCase() + recommendation.slice(1)}
      </Badge>
    );
  };

  return (
    <Card className="glass-card border-white/20">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-white/10 rounded-full">
                <User className="h-5 w-5 text-white" />
              </div>
              <div>
                <CardTitle className="text-xl text-white">{video.name}</CardTitle>
                <CardDescription className="text-white/70">{video.candidateId}</CardDescription>
              </div>
            </div>
            
            <div className="flex items-center gap-2 mb-3">
              {getStatusBadge()}
              {getRecommendationBadge()}
              <Badge variant="outline" className="bg-blue-500/20 text-blue-300 border-blue-400/30">
                Quiz: {video.quizScore}%
              </Badge>
            </div>
          </div>
          
          <div className="text-right text-sm text-white/60">
            <div className="flex items-center gap-1 mb-1">
              <Calendar className="h-4 w-4" />
              {new Date(video.videoSubmittedAt).toLocaleDateString()}
            </div>
            <div className="flex items-center gap-1">
              <Mail className="h-4 w-4" />
              {video.email}
            </div>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Video Link */}
        <div className="bg-white/10 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Video className="h-5 w-5 text-white" />
              <div>
                <p className="text-white font-medium">Video Submission</p>
                <p className="text-white/60 text-sm">Submitted for review</p>
              </div>
            </div>
            <a
              href={video.videoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-3 py-2 bg-blue-500/20 hover:bg-blue-500/30 text-blue-300 rounded-lg transition-colors"
            >
              <ExternalLink className="h-4 w-4" />
              Watch Video
            </a>
          </div>
        </div>

        {/* AI Analysis Toggle */}
        {video.videoScriptSummary && (
          <div>
            <Button
              onClick={() => setShowAnalysis(!showAnalysis)}
              variant="glass"
              className="w-full flex items-center gap-2"
            >
              <Brain className="h-4 w-4" />
              {showAnalysis ? 'Hide' : 'Show'} AI Analysis
            </Button>
          </div>
        )}

        {/* AI Analysis Details */}
        {showAnalysis && video.videoScriptSummary && (
          <div className="bg-blue-500/10 rounded-lg p-4 border border-blue-400/20">
            <h4 className="font-semibold text-white mb-3 flex items-center gap-2">
              <Brain className="h-4 w-4" />
              AI Video Analysis
            </h4>
            
            <div className="space-y-3 text-sm">
              <div>
                <h5 className="font-medium text-white mb-1">Summary:</h5>
                <p className="text-white/80">{video.videoScriptSummary.summary}</p>
              </div>
              
              <div>
                <h5 className="font-medium text-white mb-1">Key Points:</h5>
                <ul className="space-y-1">
                  {video.videoScriptSummary.keyPoints.map((point, index) => (
                    <li key={index} className="text-white/80 flex items-start gap-2">
                      <span className="text-blue-400 mt-1">•</span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <h5 className="font-medium text-white mb-1">Communication:</h5>
                  <p className="text-white/80">{video.videoScriptSummary.communicationSkills}</p>
                </div>
                <div>
                  <h5 className="font-medium text-white mb-1">Personality:</h5>
                  <p className="text-white/80">{video.videoScriptSummary.personalityInsights}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        {video.videoApproved === null && (
          <div className="flex gap-3 pt-4 border-t border-white/10">
            <Button
              onClick={handleApprove}
              disabled={isProcessing || isApproving || isRejecting}
              className="flex-1 bg-green-500/20 hover:bg-green-500/30 text-green-300 border-green-400/30"
            >
              {isApproving ? (
                <div className="flex items-center gap-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-green-300"></div>
                  Approving...
                </div>
              ) : (
                <>
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Approve & Send Interview Invite
                </>
              )}
            </Button>
            
            <Button
              onClick={handleReject}
              disabled={isProcessing || isApproving || isRejecting}
              className="flex-1 bg-red-500/20 hover:bg-red-500/30 text-red-300 border-red-400/30"
            >
              {isRejecting ? (
                <div className="flex items-center gap-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-red-300"></div>
                  Rejecting...
                </div>
              ) : (
                <>
                  <XCircle className="h-4 w-4 mr-2" />
                  Reject Application
                </>
              )}
            </Button>
          </div>
        )}

        {/* Status Message */}
        {video.videoApproved !== null && (
          <div className={`p-4 rounded-lg ${
            video.videoApproved 
              ? 'bg-green-500/20 border border-green-400/30' 
              : 'bg-red-500/20 border border-red-400/30'
          }`}>
            <div className="flex items-center gap-2">
              {video.videoApproved ? (
                <CheckCircle className="h-5 w-5 text-green-400" />
              ) : (
                <XCircle className="h-5 w-5 text-red-400" />
              )}
              <span className={`font-medium ${
                video.videoApproved ? 'text-green-300' : 'text-red-300'
              }`}>
                {video.videoApproved 
                  ? 'Candidate approved and interview email sent'
                  : 'Application rejected'
                }
              </span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
