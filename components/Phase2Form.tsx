'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { phase2Schema, type Phase2Data } from '@/lib/validations';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle, User, Award, TrendingUp, Clock, Star } from 'lucide-react';

interface Phase2FormProps {
  candidateData: {
    candidateId: string;
    name: string;
    email: string;
  };
  onSubmit: (data: Phase2Data) => Promise<void>;
  isLoading?: boolean;
}

export function Phase2Form({ candidateData, onSubmit, isLoading = false }: Phase2FormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [dedicationLevel, setDedicationLevel] = useState(3);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<Phase2Data>({
    resolver: zodResolver(phase2Schema),
    defaultValues: {
      name: candidateData.name,
      email: candidateData.email,
      dedicationLevel: 3,
      weekendAvailability: false,
    },
  });

  const weekendAvailability = watch('weekendAvailability');

  useEffect(() => {
    setValue('name', candidateData.name);
    setValue('email', candidateData.email);
    setValue('dedicationLevel', dedicationLevel);
  }, [candidateData, setValue, dedicationLevel]);

  const handleFormSubmit = async (data: Phase2Data) => {
    setIsSubmitting(true);
    try {
      await onSubmit(data);
    } finally {
      setIsSubmitting(false);
    }
  };

  const dedicationLabels = [
    'Not very dedicated',
    'Somewhat dedicated',
    'Moderately dedicated',
    'Very dedicated',
    'Extremely dedicated'
  ];

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl glass-card border-white/20">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <div className="p-3 bg-white/10 rounded-full backdrop-blur-sm">
              <User className="h-8 w-8 text-white" />
            </div>
          </div>
          <CardTitle className="text-3xl font-bold text-white mb-2">
            Welcome back, {candidateData.name}!
          </CardTitle>
          <CardDescription className="text-white/80 text-lg">
            Phase 2: Tell us more about yourself
          </CardDescription>
        </CardHeader>
        
        <CardContent>
          <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
            {/* Basic Information */}
            <div className="space-y-4">
              <h3 className="text-xl font-semibold text-white flex items-center gap-2">
                <User className="h-5 w-5" />
                Basic Information
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name" className="text-white">
                    Full Name *
                  </Label>
                  <Input
                    id="name"
                    placeholder="Enter your full name"
                    {...register('name')}
                    className="bg-white/10 border-white/20 text-white placeholder:text-white/60"
                    readOnly
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email" className="text-white">
                    Email Address *
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="your.email@example.com"
                    {...register('email')}
                    className="bg-white/10 border-white/20 text-white placeholder:text-white/60"
                    readOnly
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="institution" className="text-white">
                  Institution *
                </Label>
                <Input
                  id="institution"
                  placeholder="University of Technology"
                  {...register('institution')}
                  className="bg-white/10 border-white/20 text-white placeholder:text-white/60"
                />
                {errors.institution && (
                  <p className="text-red-300 text-sm">{errors.institution.message}</p>
                )}
              </div>
            </div>

            {/* Skills */}
            <div className="space-y-4">
              <h3 className="text-xl font-semibold text-white flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Skills & Expertise
              </h3>
              
              <div className="space-y-2">
                <Label htmlFor="skills" className="text-white">
                  Describe your skills and areas of expertise *
                </Label>
                <Textarea
                  id="skills"
                  placeholder="e.g., JavaScript, React, Python, Machine Learning, Communication, Leadership, Project Management, etc."
                  rows={4}
                  {...register('skills')}
                  className="bg-white/10 border-white/20 text-white placeholder:text-white/60 resize-none"
                />
                {errors.skills && (
                  <p className="text-red-300 text-sm">{errors.skills.message}</p>
                )}
              </div>
            </div>

            {/* Achievements */}
            <div className="space-y-4">
              <h3 className="text-xl font-semibold text-white flex items-center gap-2">
                <Award className="h-5 w-5" />
                Achievements & Accomplishments
              </h3>
              
              <div className="space-y-2">
                <Label htmlFor="achievements" className="text-white">
                  Share your key achievements and accomplishments *
                </Label>
                <Textarea
                  id="achievements"
                  placeholder="e.g., Led a team of 5 developers, won hackathon, published research paper, organized charity event, etc."
                  rows={4}
                  {...register('achievements')}
                  className="bg-white/10 border-white/20 text-white placeholder:text-white/60 resize-none"
                />
                {errors.achievements && (
                  <p className="text-red-300 text-sm">{errors.achievements.message}</p>
                )}
              </div>
            </div>

            {/* Self Assessment */}
            <div className="space-y-4">
              <h3 className="text-xl font-semibold text-white flex items-center gap-2">
                <Star className="h-5 w-5" />
                Self Assessment
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="positiveSides" className="text-white">
                    Your Strengths *
                  </Label>
                  <Textarea
                    id="positiveSides"
                    placeholder="What are your main strengths and positive qualities?"
                    rows={3}
                    {...register('positiveSides')}
                    className="bg-white/10 border-white/20 text-white placeholder:text-white/60 resize-none"
                  />
                  {errors.positiveSides && (
                    <p className="text-red-300 text-sm">{errors.positiveSides.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="weakSides" className="text-white">
                    Areas for Growth *
                  </Label>
                  <Textarea
                    id="weakSides"
                    placeholder="What areas would you like to improve or develop?"
                    rows={3}
                    {...register('weakSides')}
                    className="bg-white/10 border-white/20 text-white placeholder:text-white/60 resize-none"
                  />
                  {errors.weakSides && (
                    <p className="text-red-300 text-sm">{errors.weakSides.message}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Dedication Level */}
            <div className="space-y-4">
              <h3 className="text-xl font-semibold text-white flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Dedication & Availability
              </h3>
              
              <div className="space-y-3">
                <Label className="text-white">
                  How dedicated are you to learning and growing? *
                </Label>
                <div className="flex items-center space-x-4">
                  <input
                    type="range"
                    min="1"
                    max="5"
                    value={dedicationLevel}
                    onChange={(e) => {
                      const value = parseInt(e.target.value);
                      setDedicationLevel(value);
                      setValue('dedicationLevel', value);
                    }}
                    className="flex-1 h-2 bg-white/20 rounded-lg appearance-none cursor-pointer"
                  />
                  <span className="text-white font-semibold min-w-[80px]">
                    {dedicationLevel}/5
                  </span>
                </div>
                <p className="text-white/70 text-sm">
                  {dedicationLabels[dedicationLevel - 1]}
                </p>
                {errors.dedicationLevel && (
                  <p className="text-red-300 text-sm">{errors.dedicationLevel.message}</p>
                )}
              </div>

              <div className="space-y-3">
                <div className="flex items-center space-x-3">
                  <input
                    type="checkbox"
                    id="weekendAvailability"
                    checked={weekendAvailability}
                    onChange={(e) => setValue('weekendAvailability', e.target.checked)}
                    className="w-4 h-4 text-blue-600 bg-white/10 border-white/20 rounded focus:ring-blue-500"
                  />
                  <Label htmlFor="weekendAvailability" className="text-white">
                    I am available to work on weekends if needed
                  </Label>
                </div>
                {errors.weekendAvailability && (
                  <p className="text-red-300 text-sm">{errors.weekendAvailability.message}</p>
                )}
              </div>
            </div>

            {/* Submit Button */}
            <div className="pt-6">
              <Button
                type="submit"
                disabled={isSubmitting || isLoading}
                className="w-full bg-white/20 hover:bg-white/30 text-white border-white/30 backdrop-blur-sm text-lg py-6"
              >
                {isSubmitting ? (
                  <div className="flex items-center gap-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    Processing Application...
                  </div>
                ) : (
                  'Complete Phase 2 & Continue'
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
