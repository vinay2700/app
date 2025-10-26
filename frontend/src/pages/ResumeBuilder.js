import React, { useState, useContext } from 'react';
import { UserContext, api } from '../App';
import { useLocation, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Textarea } from '../components/ui/textarea';
import { toast } from 'sonner';
import { Loader2, Download } from 'lucide-react';

const ResumeBuilder = () => {
  const { user, credits, refreshCredits } = useContext(UserContext);
  const location = useLocation();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [optimizedResume, setOptimizedResume] = useState('');
  const [resumeText, setResumeText] = useState(location.state?.resumeText || '');
  const [jobDescription, setJobDescription] = useState(location.state?.jobDescription || '');

  const handleRegenerate = async () => {
    if (!resumeText || !jobDescription) {
      toast.error('Please provide both resume and job description');
      return;
    }

    if (!user) {
      toast.error('Please login to use this feature');
      navigate('/candidate/login');
      return;
    }

    if (credits <= 0) {
      toast.error('Insufficient credits');
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('resume_text', resumeText);
      formData.append('job_description', jobDescription);
      formData.append('user_id', user.id);

      const response = await api.post('/candidate/regenerate-resume', formData);
      setOptimizedResume(response.data.optimized_resume);
      refreshCredits();
      toast.success('Resume optimized successfully!');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to regenerate resume');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white py-12" data-testid="resume-builder-page">
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-2">Resume Builder</h1>
          <p className="text-muted-foreground">Optimize your resume for specific job descriptions</p>
        </div>

        {!optimizedResume ? (
          <div className="grid lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Your Resume</CardTitle>
              </CardHeader>
              <CardContent>
                <Textarea
                  rows={15}
                  placeholder="Paste your resume text here..."
                  value={resumeText}
                  onChange={(e) => setResumeText(e.target.value)}
                  data-testid="resume-input"
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Job Description</CardTitle>
              </CardHeader>
              <CardContent>
                <Textarea
                  rows={15}
                  placeholder="Paste the job description..."
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  data-testid="jd-input"
                />
              </CardContent>
            </Card>

            <div className="lg:col-span-2">
              <Button
                size="lg"
                className="w-full bg-gradient-to-r from-blue-600 to-blue-700"
                onClick={handleRegenerate}
                disabled={loading}
                data-testid="regenerate-button"
              >
                {loading && <Loader2 className="mr-2 h-5 w-5 animate-spin" />}
                Generate Optimized Resume (1 Credit)
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Your Optimized Resume</CardTitle>
                <CardDescription>ATS-optimized for the job description you provided</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="bg-white p-6 rounded-lg border whitespace-pre-wrap font-mono text-sm">
                  {optimizedResume}
                </div>
              </CardContent>
            </Card>

            <div className="flex gap-4">
              <Button variant="outline" onClick={() => setOptimizedResume('')} data-testid="create-another-button">
                Create Another
              </Button>
              <Button onClick={() => navigator.clipboard.writeText(optimizedResume)} data-testid="copy-button">
                Copy to Clipboard
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ResumeBuilder;
