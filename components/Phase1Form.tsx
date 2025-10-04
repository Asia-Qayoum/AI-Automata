'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { phase1Schema, type Phase1Data } from '@/lib/validations';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, GraduationCap, MapPin, Calendar, Building2, MessageCircle, Info } from 'lucide-react';

interface Phase1FormProps {
  onSubmit: (data: Phase1Data) => Promise<void>;
  isLoading?: boolean;
}

export function Phase1Form({ onSubmit, isLoading = false }: Phase1FormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<Phase1Data>({
    resolver: zodResolver(phase1Schema),
    defaultValues: {
      consent: false,
    },
  });

  const consent = watch('consent');

  const handleFormSubmit = async (data: Phase1Data) => {
    setIsSubmitting(true);
    try {
      await onSubmit(data);
    } finally {
      setIsSubmitting(false);
    }
  };

  const educationOptions = [
    'High School',
    'Associate Degree',
    'Bachelor\'s Degree',
    'Master\'s Degree',
    'PhD',
    'Currently Enrolled',
    'Other'
  ];

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl glass-card border-white/20">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <div className="p-3 bg-white/10 rounded-full backdrop-blur-sm">
              <Users className="h-8 w-8 text-white" />
            </div>
          </div>
          <CardTitle className="text-3xl font-bold text-white mb-2">
            Welcome to CrewSelect
          </CardTitle>
          <CardDescription className="text-white/80 text-lg">
            Phase 1: Initial Application
          </CardDescription>
        </CardHeader>
        
        <CardContent>
          <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
            {/* Personal Information */}
            <div className="space-y-4">
              <h3 className="text-xl font-semibold text-white flex items-center gap-2">
                <Users className="h-5 w-5" />
                Personal Information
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
                  />
                  {errors.name && (
                    <p className="text-red-300 text-sm">{errors.name.message}</p>
                  )}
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
                  />
                  {errors.email && (
                    <p className="text-red-300 text-sm">{errors.email.message}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="age" className="text-white">
                    Age *
                  </Label>
                  <Input
                    id="age"
                    type="number"
                    placeholder="25"
                    {...register('age', { valueAsNumber: true })}
                    className="bg-white/10 border-white/20 text-white placeholder:text-white/60"
                  />
                  {errors.age && (
                    <p className="text-red-300 text-sm">{errors.age.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="city" className="text-white">
                    City *
                  </Label>
                  <Input
                    id="city"
                    placeholder="New York"
                    {...register('city')}
                    className="bg-white/10 border-white/20 text-white placeholder:text-white/60"
                  />
                  {errors.city && (
                    <p className="text-red-300 text-sm">{errors.city.message}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Education Information */}
            <div className="space-y-4">
              <h3 className="text-xl font-semibold text-white flex items-center gap-2">
                <GraduationCap className="h-5 w-5" />
                Education & Institution
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="education" className="text-white">
                    Education Level *
                  </Label>
                  <Select onValueChange={(value) => setValue('education', value)}>
                    <SelectTrigger className="bg-white/10 border-white/20 text-white">
                      <SelectValue placeholder="Select education level" />
                    </SelectTrigger>
                    <SelectContent>
                      {educationOptions.map((option) => (
                        <SelectItem key={option} value={option}>
                          {option}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.education && (
                    <p className="text-red-300 text-sm">{errors.education.message}</p>
                  )}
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
            </div>

            {/* Contact Information */}
            <div className="space-y-4">
              <h3 className="text-xl font-semibold text-white flex items-center gap-2">
                <MessageCircle className="h-5 w-5" />
                Contact Information
              </h3>

              <div className="space-y-2">
                <Label htmlFor="whatsapp" className="text-white">
                  WhatsApp Number *
                </Label>
                <Input
                  id="whatsapp"
                  placeholder="+1 (555) 123-4567"
                  {...register('whatsapp')}
                  className="bg-white/10 border-white/20 text-white placeholder:text-white/60"
                />
                {errors.whatsapp && (
                  <p className="text-red-300 text-sm">{errors.whatsapp.message}</p>
                )}
              </div>
            </div>

            {/* How they heard about us */}
            <div className="space-y-4">
              <h3 className="text-xl font-semibold text-white flex items-center gap-2">
                <Info className="h-5 w-5" />
                How did you hear about us?
              </h3>

              <div className="space-y-2">
                <Label htmlFor="heardAboutUs" className="text-white">
                  Please tell us how you discovered CrewSelect *
                </Label>
                <Textarea
                  id="heardAboutUs"
                  placeholder="e.g., Through a friend, social media, university career center, job board, etc."
                  rows={4}
                  {...register('heardAboutUs')}
                  className="bg-white/10 border-white/20 text-white placeholder:text-white/60 resize-none"
                />
                {errors.heardAboutUs && (
                  <p className="text-red-300 text-sm">{errors.heardAboutUs.message}</p>
                )}
              </div>
            </div>

            {/* Consent */}
            <div className="space-y-4">
              <div className="flex items-start space-x-3">
                <Checkbox
                  id="consent"
                  checked={consent}
                  onCheckedChange={(checked) => setValue('consent', checked as boolean)}
                  className="mt-1"
                />
                <div className="space-y-1">
                  <Label htmlFor="consent" className="text-white text-sm leading-relaxed">
                    I agree to the{' '}
                    <a href="/terms" className="underline hover:text-white/80">
                      Terms and Conditions
                    </a>{' '}
                    and{' '}
                    <a href="/privacy" className="underline hover:text-white/80">
                      Privacy Policy
                    </a>
                    . I consent to the processing of my personal data for the purpose of this application process. *
                  </Label>
                  {errors.consent && (
                    <p className="text-red-300 text-sm">{errors.consent.message}</p>
                  )}
                </div>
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
                    Submitting Application...
                  </div>
                ) : (
                  'Submit Application & Start Phase 2'
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
