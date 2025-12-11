"use client";
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { JOB_CATEGORIES, JOB_TYPES, EXPERIENCE_LEVELS } from '@/lib/constants';
import { Briefcase, AlertCircle } from 'lucide-react';

interface FormErrors {
  title?: string;
  description?: string;
  location?: string;
  category?: string;
  jobType?: string;
  experienceLevel?: string;
  salaryMin?: string;
  salaryMax?: string;
}

const PostJobPage = () => {
  const { data: session, status } = useSession();
  const router = useRouter();

  // Check if user is recruiter
  useEffect(() => {
    if (status === "authenticated") {
      if (session?.user?.role !== "RECRUITER" && session?.user?.role !== "ADMIN") {
        toast.error("Only recruiters can post jobs");
        router.push("/dashboard");
      }
    } else if (status === "unauthenticated") {
      router.push("/auth/signin");
    }
  }, [status, session, router]);

  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    requirements: '',
    location: '',
    remote: false,
    jobType: 'FULL_TIME',
    experienceLevel: 'ENTRY',
    category: '',
    salaryMin: '',
    salaryMax: '',
    salaryCurrency: 'USD',
  });

  const validateField = (name: string, value: string | number | boolean): string | undefined => {
    switch (name) {
      case 'title':
        if (!value || (typeof value === 'string' && value.trim().length < 3)) {
          return 'Title must be at least 3 characters';
        }
        if (typeof value === 'string' && value.trim().length > 200) {
          return 'Title must be less than 200 characters';
        }
        break;
      case 'description':
        if (!value || (typeof value === 'string' && value.trim().length < 50)) {
          return 'Description must be at least 50 characters';
        }
        break;
      case 'location':
        if (!value || (typeof value === 'string' && value.trim().length < 2)) {
          return 'Location is required';
        }
        break;
      case 'category':
        if (!value) {
          return 'Please select a category';
        }
        break;
      case 'salaryMin':
        if (value && typeof value === 'string' && value !== '') {
          const num = Number(value);
          if (isNaN(num) || num < 0) {
            return 'Minimum salary must be a positive number';
          }
        }
        break;
      case 'salaryMax':
        if (value && typeof value === 'string' && value !== '') {
          const num = Number(value);
          if (isNaN(num) || num < 0) {
            return 'Maximum salary must be a positive number';
          }
          if (formData.salaryMin && Number(formData.salaryMin) && num < Number(formData.salaryMin)) {
            return 'Maximum salary must be greater than minimum salary';
          }
        }
        break;
    }
    return undefined;
  };

  const handleFieldChange = (name: string, value: string | number | boolean) => {
    setFormData({ ...formData, [name]: value });
    
    // Clear error when user starts typing
    if (errors[name as keyof FormErrors]) {
      setErrors({ ...errors, [name]: undefined });
    }

    // Validate on blur-like behavior for required fields
    const error = validateField(name, value);
    if (error) {
      setErrors({ ...errors, [name]: error });
    }
  };
  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};
    
    const titleError = validateField('title', formData.title);
    if (titleError) newErrors.title = titleError;

    const descriptionError = validateField('description', formData.description);
    if (descriptionError) newErrors.description = descriptionError;

    const locationError = validateField('location', formData.location);
    if (locationError) newErrors.location = locationError;

    const categoryError = validateField('category', formData.category);
    if (categoryError) newErrors.category = categoryError;

    const salaryMinError = validateField('salaryMin', formData.salaryMin);
    if (salaryMinError) newErrors.salaryMin = salaryMinError;

    const salaryMaxError = validateField('salaryMax', formData.salaryMax);
    if (salaryMaxError) newErrors.salaryMax = salaryMaxError;

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    if (!validateForm()) {
      toast.error('Please fix the errors in the form');
      return;
    }

    setIsLoading(true);
    setErrors({});

    try {
      const response = await fetch('/api/jobs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: formData.title.trim(),
          description: formData.description.trim(),
          requirements: formData.requirements.trim() || undefined,
          location: formData.location.trim(),
          remote: formData.remote,
          jobType: formData.jobType,
          experienceLevel: formData.experienceLevel,
          category: formData.category,
          salaryMin: formData.salaryMin && formData.salaryMin !== '' ? Number(formData.salaryMin) : undefined,
          salaryMax: formData.salaryMax && formData.salaryMax !== '' ? Number(formData.salaryMax) : undefined,
          salaryCurrency: formData.salaryCurrency || 'USD',
        }),
      });

      const result = await response.json();

      if (result.success) {
        toast.success('Job posted successfully!');
        router.push(`/jobs/${result.data.id}`);
      } else {
        // Parse and show field-specific errors
        const errorMsg = result.error || 'Failed to post job';
        console.error('Job posting error:', errorMsg);
        
        // Try to parse field errors from error message
        if (errorMsg.includes(':')) {
          const parts = errorMsg.split(':');
          const field = parts[0].toLowerCase().trim();
          const message = parts.slice(1).join(':').trim();
          
          if (Object.keys(formData).includes(field)) {
            setErrors({ ...errors, [field]: message });
          } else {
            toast.error(errorMsg, { duration: 5000 });
          }
        } else {
          toast.error(errorMsg, { duration: 5000 });
        }
      }
    } catch (error) {
      console.error('Error posting job:', error);
      toast.error('Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  if (status === 'loading') {
    return (
      <div className="container flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="mb-4 h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (status === 'unauthenticated') {
    router.push('/auth/signin');
    return null;
  }

  if (session?.user?.role !== 'RECRUITER' && session?.user?.role !== 'ADMIN') {
    return (
      <div className="container flex items-center justify-center min-h-screen">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle className="text-destructive">Access Denied</CardTitle>
            <CardDescription>
              Only recruiters can post jobs.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <a href="/jobs">Browse Jobs</a>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 md:py-12">
      <div className="mb-8">
        <div className="inline-block p-4 rounded-2xl bg-foreground">
          <h1 className="text-4xl font-bold mb-2 flex items-center gap-2 text-background">
            <Briefcase className="h-8 w-8" />
            Post a Job
          </h1>
        </div>
        <p className="text-muted-foreground text-lg">
          Create a job posting to attract top talent
        </p>
      </div>

      <Card className="max-w-4xl mx-auto shadow-xl border-2 border-border bg-card">
        <CardHeader className="border-b bg-foreground">
          <CardTitle className="text-2xl bg-foreground">Job Details</CardTitle>
          <CardDescription>
            Fill in the details about the position you&apos;re hiring for
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Job Title */}
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="title" className="text-sm font-medium">
                  Job Title <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="title"
                  name="title"
                  value={formData.title}
                  onChange={(e) => handleFieldChange('title', e.target.value)}
                  onBlur={() => {
                    const error = validateField('title', formData.title);
                    if (error) setErrors({ ...errors, title: error });
                  }}
                  placeholder="e.g. Senior Software Engineer"
                  className={`h-11 ${errors.title ? 'border-destructive focus-visible:ring-destructive' : ''}`}
                  required
                />
                {errors.title && (
                  <div className="flex items-center gap-1.5 text-sm text-destructive">
                    <AlertCircle className="h-4 w-4" />
                    <span>{errors.title}</span>
                  </div>
                )}
              </div>

              {/* Category */}
              <div className="space-y-2">
                <Label htmlFor="category" className="text-sm font-medium">
                  Category <span className="text-destructive">*</span>
                </Label>
                <Select
                  value={formData.category}
                  onValueChange={(value) => handleFieldChange('category', value)}
                  required
                >
                  <SelectTrigger className={`h-11 ${errors.category ? 'border-destructive focus-visible:ring-destructive' : ''}`}>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {JOB_CATEGORIES.map((cat) => (
                      <SelectItem key={cat} value={cat}>
                        {cat}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.category && (
                  <div className="flex items-center gap-1.5 text-sm text-destructive">
                    <AlertCircle className="h-4 w-4" />
                    <span>{errors.category}</span>
                  </div>
                )}
              </div>

              {/* Location */}
              <div className="space-y-2">
                <Label htmlFor="location" className="text-sm font-medium">
                  Location <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="location"
                  name="location"
                  value={formData.location}
                  onChange={(e) => handleFieldChange('location', e.target.value)}
                  onBlur={() => {
                    const error = validateField('location', formData.location);
                    if (error) setErrors({ ...errors, location: error });
                  }}
                  placeholder="e.g. San Francisco, CA or Remote"
                  className={`h-11 ${errors.location ? 'border-destructive focus-visible:ring-destructive' : ''}`}
                  required
                />
                {errors.location && (
                  <div className="flex items-center gap-1.5 text-sm text-destructive">
                    <AlertCircle className="h-4 w-4" />
                    <span>{errors.location}</span>
                  </div>
                )}
              </div>

              {/* Job Type */}
              <div className="space-y-2">
                <Label htmlFor="jobType" className="text-sm font-medium">
                  Job Type <span className="text-destructive">*</span>
                </Label>
                <Select
                  value={formData.jobType}
                  onValueChange={(value) => handleFieldChange('jobType', value)}
                  required
                >
                  <SelectTrigger className="h-11">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {JOB_TYPES.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Experience Level */}
              <div className="space-y-2">
                <Label htmlFor="experienceLevel" className="text-sm font-medium">
                  Experience Level <span className="text-destructive">*</span>
                </Label>
                <Select
                  value={formData.experienceLevel}
                  onValueChange={(value) => handleFieldChange('experienceLevel', value)}
                  required
                >
                  <SelectTrigger className="h-11">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {EXPERIENCE_LEVELS.map((level) => (
                      <SelectItem key={level.value} value={level.value}>
                        {level.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Remote Checkbox */}
              <div className="space-y-2 flex items-end">
                <Label className="text-sm font-medium flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.remote}
                    onChange={(e) => handleFieldChange('remote', e.target.checked)}
                    className="rounded h-4 w-4"
                  />
                  Remote Position
                </Label>
              </div>

              {/* Minimum Salary */}
              <div className="space-y-2">
                <Label htmlFor="salaryMin" className="text-sm font-medium">
                  Minimum Salary <span className="text-muted-foreground">(Optional)</span>
                </Label>
                <Input
                  id="salaryMin"
                  type="number"
                  value={formData.salaryMin}
                  onChange={(e) => handleFieldChange('salaryMin', e.target.value)}
                  onBlur={() => {
                    const error = validateField('salaryMin', formData.salaryMin);
                    if (error) setErrors({ ...errors, salaryMin: error });
                  }}
                  placeholder="e.g. 100000"
                  className={`h-11 ${errors.salaryMin ? 'border-destructive focus-visible:ring-destructive' : ''}`}
                />
                {errors.salaryMin && (
                  <div className="flex items-center gap-1.5 text-sm text-destructive">
                    <AlertCircle className="h-4 w-4" />
                    <span>{errors.salaryMin}</span>
                  </div>
                )}
              </div>

              {/* Maximum Salary - Optional */}
              <div className="space-y-2">
                <Label htmlFor="salaryMax" className="text-sm font-medium">
                  Maximum Salary <span className="text-muted-foreground">(Optional)</span>
                </Label>
                <Input
                  id="salaryMax"
                  type="number"
                  value={formData.salaryMax}
                  onChange={(e) => handleFieldChange('salaryMax', e.target.value)}
                  onBlur={() => {
                    const error = validateField('salaryMax', formData.salaryMax);
                    if (error) setErrors({ ...errors, salaryMax: error });
                  }}
                  placeholder="e.g. 150000"
                  className={`h-11 ${errors.salaryMax ? 'border-destructive focus-visible:ring-destructive' : ''}`}
                />
                {errors.salaryMax && (
                  <div className="flex items-center gap-1.5 text-sm text-destructive">
                    <AlertCircle className="h-4 w-4" />
                    <span>{errors.salaryMax}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Job Description */}
            <div className="space-y-2">
              <Label htmlFor="description" className="text-sm font-medium">
                Job Description <span className="text-destructive">*</span>
                <span className="text-xs text-muted-foreground ml-2">(At least 50 characters)</span>
              </Label>
              <Textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={(e) => handleFieldChange('description', e.target.value)}
                onBlur={() => {
                  const error = validateField('description', formData.description);
                  if (error) setErrors({ ...errors, description: error });
                }}
                placeholder="Describe the role, responsibilities, and what you're looking for..."
                rows={8}
                className={`${errors.description ? 'border-destructive focus-visible:ring-destructive' : ''}`}
                required
              />
              <div className="flex items-center justify-between">
                {errors.description ? (
                  <div className="flex items-center gap-1.5 text-sm text-destructive">
                    <AlertCircle className="h-4 w-4" />
                    <span>{errors.description}</span>
                  </div>
                ) : (
                  <div className="text-xs text-muted-foreground">
                    {formData.description.length} / 50 minimum characters
                  </div>
                )}
              </div>
            </div>

            {/* Requirements - Optional */}
            <div className="space-y-2">
              <Label htmlFor="requirements" className="text-sm font-medium">
                Requirements <span className="text-muted-foreground">(Optional)</span>
              </Label>
              <Textarea
                id="requirements"
                name="requirements"
                value={formData.requirements}
                onChange={(e) => setFormData({ ...formData, requirements: e.target.value })}
                placeholder="List the required skills, qualifications, and experience..."
                rows={6}
              />
            </div>

            {/* Submit Buttons */}
            <div className="flex gap-4 pt-4 border-t">
              <Button 
                type="submit" 
                disabled={isLoading} 
                className="flex-1 h-11 text-base font-medium bg-foreground"
              >
                {isLoading ? (
                  <>
                    <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                    Posting...
                  </>
                ) : (
                  <>
                    <Briefcase className="mr-2 h-4 w-4" />
                    Post Job
                  </>
                )}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => router.back()}
                disabled={isLoading}
                className="h-11"
              >
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default PostJobPage;
