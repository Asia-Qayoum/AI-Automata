'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Users, Brain, Settings, BarChart3, Plus, Eye, Trash2, Video } from 'lucide-react';
import { VideoReviewCard } from '@/components/VideoReviewCard';

interface Candidate {
  id: number;
  candidateId: string;
  name: string | null;
  email: string;
  currentPhase: number;
  eligible: boolean;
  active: boolean;
  createdAt: string;
  quizScore: number | null;
  quizPassed: boolean | null;
}

interface EligibilityRule {
  id: number;
  name: string;
  description: string | null;
  rules: any;
  active: boolean;
  createdAt: string;
}

interface VideoSubmission {
  id: number;
  candidateId: string;
  name: string;
  email: string;
  videoUrl: string;
  videoScriptSummary: any;
  videoApproved: boolean | null;
  videoSubmittedAt: string;
  quizScore: number | null;
  quizPassed: boolean | null;
  currentPhase: number;
  createdAt: string;
}

export default function AdminDashboard() {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [rules, setRules] = useState<EligibilityRule[]>([]);
  const [videos, setVideos] = useState<VideoSubmission[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('candidates');
  const [showAddRule, setShowAddRule] = useState(false);
  const [showGenerateQuiz, setShowGenerateQuiz] = useState(false);
  const [videoFilter, setVideoFilter] = useState('all');

  // Form states
  const [newRule, setNewRule] = useState({
    name: '',
    description: '',
    minDedicationLevel: 3,
    requireWeekendAvailability: false,
    requiredSkills: '',
    maxAge: 30,
    minAge: 18,
    educationLevels: ['Bachelor\'s Degree', 'Currently Enrolled'],
  });

  const [quizConfig, setQuizConfig] = useState({
    topics: '',
    numberOfQuestions: 15,
    difficulty: 'medium' as 'easy' | 'medium' | 'hard',
  });

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (activeTab === 'videos') {
      fetchVideos();
    }
  }, [activeTab, videoFilter]);

  const fetchData = async () => {
    try {
      // Fetch candidates and rules (mock data for now)
      // In a real app, these would be API calls
      setCandidates([
        {
          id: 1,
          candidateId: 'CS-TEST-001',
          name: 'John Doe',
          email: 'john@example.com',
          currentPhase: 2,
          eligible: true,
          active: true,
          createdAt: '2024-01-15T10:00:00Z',
          quizScore: null,
          quizPassed: null,
        },
        {
          id: 2,
          candidateId: 'CS-TEST-002',
          name: 'Jane Smith',
          email: 'jane@example.com',
          currentPhase: 3,
          eligible: true,
          active: true,
          createdAt: '2024-01-16T14:30:00Z',
          quizScore: 85,
          quizPassed: true,
        },
      ]);

      setRules([
        {
          id: 1,
          name: 'Standard Eligibility',
          description: 'Basic eligibility criteria',
          rules: {
            minDedicationLevel: 3,
            requireWeekendAvailability: false,
          },
          active: true,
          createdAt: '2024-01-01T00:00:00Z',
        },
      ]);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchVideos = async () => {
    try {
      const status = videoFilter === 'all' ? '' : videoFilter;
      const url = status ? `/api/admin/videos?status=${status}` : '/api/admin/videos';
      
      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${process.env.NEXT_PUBLIC_ADMIN_SECRET || 'admin-secret-key'}`,
        },
      });

      const result = await response.json();
      
      if (response.ok) {
        setVideos(result.videos);
      } else {
        console.error('Failed to fetch videos:', result.error);
      }
    } catch (error) {
      console.error('Error fetching videos:', error);
    }
  };

  const handleVideoApproval = async (candidateId: string, approved: boolean) => {
    try {
      const response = await fetch('/api/admin/videos', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.NEXT_PUBLIC_ADMIN_SECRET || 'admin-secret-key'}`,
        },
        body: JSON.stringify({ candidateId, approved }),
      });

      const result = await response.json();
      
      if (response.ok) {
        // Refresh videos list
        fetchVideos();
        alert(approved ? 'Candidate approved successfully!' : 'Candidate rejected.');
      } else {
        alert(`Error: ${result.error}`);
      }
    } catch (error) {
      console.error('Error updating video approval:', error);
      alert('Failed to update video approval');
    }
  };

  const handleGenerateQuiz = async () => {
    try {
      const topics = quizConfig.topics.split(',').map(t => t.trim()).filter(t => t);
      
      const response = await fetch('/api/admin/quiz/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.NEXT_PUBLIC_ADMIN_SECRET || 'admin-secret-key'}`,
        },
        body: JSON.stringify({
          topics,
          numberOfQuestions: quizConfig.numberOfQuestions,
          difficulty: quizConfig.difficulty,
        }),
      });

      const result = await response.json();
      
      if (response.ok) {
        alert(`Successfully generated ${result.questions.length} quiz questions!`);
        setShowGenerateQuiz(false);
      } else {
        alert(`Error: ${result.error}`);
      }
    } catch (error) {
      console.error('Error generating quiz:', error);
      alert('Failed to generate quiz questions');
    }
  };

  const handleAddRule = async () => {
    try {
      // In a real app, this would be an API call
      const newRuleData = {
        name: newRule.name,
        description: newRule.description,
        rules: {
          minDedicationLevel: newRule.minDedicationLevel,
          requireWeekendAvailability: newRule.requireWeekendAvailability,
          requiredSkills: newRule.requiredSkills.split(',').map(s => s.trim()).filter(s => s),
          maxAge: newRule.maxAge,
          minAge: newRule.minAge,
          educationLevels: newRule.educationLevels,
        },
        active: true,
      };

      // Mock adding rule
      setRules(prev => [...prev, { ...newRuleData, id: Date.now(), createdAt: new Date().toISOString() }]);
      setShowAddRule(false);
      setNewRule({
        name: '',
        description: '',
        minDedicationLevel: 3,
        requireWeekendAvailability: false,
        requiredSkills: '',
        maxAge: 30,
        minAge: 18,
        educationLevels: ['Bachelor\'s Degree', 'Currently Enrolled'],
      });
    } catch (error) {
      console.error('Error adding rule:', error);
      alert('Failed to add eligibility rule');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
          <p className="text-white">Loading admin dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Admin Dashboard</h1>
          <p className="text-white/70">Manage candidates, eligibility rules, and quiz generation</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="glass-card border-white/20">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white/60 text-sm">Total Candidates</p>
                  <p className="text-2xl font-bold text-white">{candidates.length}</p>
                </div>
                <Users className="h-8 w-8 text-blue-400" />
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card border-white/20">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white/60 text-sm">Eligible</p>
                  <p className="text-2xl font-bold text-green-400">
                    {candidates.filter(c => c.eligible).length}
                  </p>
                </div>
                <BarChart3 className="h-8 w-8 text-green-400" />
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card border-white/20">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white/60 text-sm">Quiz Passed</p>
                  <p className="text-2xl font-bold text-purple-400">
                    {candidates.filter(c => c.quizPassed).length}
                  </p>
                </div>
                <Brain className="h-8 w-8 text-purple-400" />
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card border-white/20">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white/60 text-sm">Video Submissions</p>
                  <p className="text-2xl font-bold text-orange-400">
                    {videos.length}
                  </p>
                </div>
                <Video className="h-8 w-8 text-orange-400" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <div className="flex space-x-1 mb-6">
          {[
            { id: 'candidates', label: 'Candidates', icon: Users },
            { id: 'rules', label: 'Eligibility Rules', icon: Settings },
            { id: 'quiz', label: 'Quiz Generation', icon: Brain },
            { id: 'videos', label: 'Video Review', icon: Video },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                activeTab === id
                  ? 'bg-white/20 text-white'
                  : 'bg-white/10 text-white/70 hover:bg-white/15'
              }`}
            >
              <Icon className="h-4 w-4" />
              {label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        {activeTab === 'candidates' && (
          <Card className="glass-card border-white/20">
            <CardHeader>
              <CardTitle className="text-white">Candidates</CardTitle>
              <CardDescription className="text-white/70">
                Manage and view all candidate applications
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {candidates.map((candidate) => (
                  <div key={candidate.id} className="flex items-center justify-between p-4 bg-white/10 rounded-lg">
                    <div className="flex-1">
                      <h3 className="font-semibold text-white">{candidate.name}</h3>
                      <p className="text-white/60 text-sm">{candidate.email}</p>
                      <p className="text-white/60 text-sm">
                        Phase {candidate.currentPhase} • {candidate.eligible ? 'Eligible' : 'Not Eligible'} • 
                        {candidate.quizPassed ? ' Quiz Passed' : candidate.quizScore ? ` Quiz Score: ${candidate.quizScore}%` : ' No Quiz'}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button variant="glass" size="sm">
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button variant="glass" size="sm" className="text-red-400 hover:bg-red-500/20">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {activeTab === 'rules' && (
          <Card className="glass-card border-white/20">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-white">Eligibility Rules</CardTitle>
                  <CardDescription className="text-white/70">
                    Configure eligibility criteria for candidates
                  </CardDescription>
                </div>
                <Button onClick={() => setShowAddRule(true)} variant="glass">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Rule
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {showAddRule ? (
                <div className="space-y-4 p-4 bg-white/5 rounded-lg mb-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label className="text-white">Rule Name</Label>
                      <Input
                        value={newRule.name}
                        onChange={(e) => setNewRule({ ...newRule, name: e.target.value })}
                        className="bg-white/10 border-white/20 text-white"
                      />
                    </div>
                    <div>
                      <Label className="text-white">Min Dedication Level</Label>
                      <Input
                        type="number"
                        min="1"
                        max="5"
                        value={newRule.minDedicationLevel}
                        onChange={(e) => setNewRule({ ...newRule, minDedicationLevel: parseInt(e.target.value) })}
                        className="bg-white/10 border-white/20 text-white"
                      />
                    </div>
                  </div>
                  
                  <div>
                    <Label className="text-white">Description</Label>
                    <Textarea
                      value={newRule.description}
                      onChange={(e) => setNewRule({ ...newRule, description: e.target.value })}
                      className="bg-white/10 border-white/20 text-white"
                      rows={2}
                    />
                  </div>

                  <div>
                    <Label className="text-white">Required Skills (comma-separated)</Label>
                    <Input
                      value={newRule.requiredSkills}
                      onChange={(e) => setNewRule({ ...newRule, requiredSkills: e.target.value })}
                      placeholder="JavaScript, Python, Communication"
                      className="bg-white/10 border-white/20 text-white"
                    />
                  </div>

                  <div className="flex gap-4">
                    <Button onClick={handleAddRule} variant="glass">
                      Add Rule
                    </Button>
                    <Button onClick={() => setShowAddRule(false)} variant="glass">
                      Cancel
                    </Button>
                  </div>
                </div>
              ) : null}

              <div className="space-y-4">
                {rules.map((rule) => (
                  <div key={rule.id} className="flex items-center justify-between p-4 bg-white/10 rounded-lg">
                    <div className="flex-1">
                      <h3 className="font-semibold text-white">{rule.name}</h3>
                      <p className="text-white/60 text-sm">{rule.description}</p>
                      <p className="text-white/60 text-sm">
                        Status: {rule.active ? 'Active' : 'Inactive'}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button variant="glass" size="sm">
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button variant="glass" size="sm" className="text-red-400 hover:bg-red-500/20">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {activeTab === 'quiz' && (
          <Card className="glass-card border-white/20">
            <CardHeader>
              <CardTitle className="text-white">Quiz Generation</CardTitle>
              <CardDescription className="text-white/70">
                Generate AI-powered quiz questions using OpenAI
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <Label className="text-white">Topics (comma-separated)</Label>
                  <Input
                    value={quizConfig.topics}
                    onChange={(e) => setQuizConfig({ ...quizConfig, topics: e.target.value })}
                    placeholder="JavaScript, React, Python, Communication, Problem Solving"
                    className="bg-white/10 border-white/20 text-white"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-white">Number of Questions</Label>
                    <Input
                      type="number"
                      min="5"
                      max="50"
                      value={quizConfig.numberOfQuestions}
                      onChange={(e) => setQuizConfig({ ...quizConfig, numberOfQuestions: parseInt(e.target.value) })}
                      className="bg-white/10 border-white/20 text-white"
                    />
                  </div>

                  <div>
                    <Label className="text-white">Difficulty</Label>
                    <Select
                      value={quizConfig.difficulty}
                      onValueChange={(value: 'easy' | 'medium' | 'hard') => setQuizConfig({ ...quizConfig, difficulty: value })}
                    >
                      <SelectTrigger className="bg-white/10 border-white/20 text-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="easy">Easy</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="hard">Hard</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <Button onClick={handleGenerateQuiz} variant="glass" className="w-full">
                  <Brain className="h-4 w-4 mr-2" />
                  Generate Quiz Questions
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {activeTab === 'videos' && (
          <Card className="glass-card border-white/20">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-white">Video Submissions</CardTitle>
                  <CardDescription className="text-white/70">
                    Review candidate video submissions and approve/reject applications
                  </CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <Select value={videoFilter} onValueChange={setVideoFilter}>
                    <SelectTrigger className="w-40 bg-white/10 border-white/20 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Videos</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="approved">Approved</SelectItem>
                      <SelectItem value="rejected">Rejected</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {videos.length === 0 ? (
                <div className="text-center py-12">
                  <Video className="h-12 w-12 text-white/40 mx-auto mb-4" />
                  <p className="text-white/60">No video submissions found</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {videos.map((video) => (
                    <VideoReviewCard
                      key={video.id}
                      video={video}
                      onApprove={handleVideoApproval}
                      isProcessing={false}
                    />
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
