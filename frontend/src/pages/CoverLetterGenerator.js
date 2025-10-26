import React, { useState, useContext } from 'react';
import { UserContext, api } from '../App';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Textarea } from '../components/ui/textarea';
import { Label } from '../components/ui/label';
import { RadioGroup, RadioGroupItem } from '../components/ui/radio-group';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';
import { useDropzone } from 'react-dropzone';

const CoverLetterGenerator = () => {
  const { user, credits, refreshCredits } = useContext(UserContext);
  const navigate = useNavigate();
  const [resumeFile, setResumeFile] = useState(null);
  const [jobDescription, setJobDescription] = useState('');
  const [letterType, setLetterType] = useState('cover_letter');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const { getRootProps, getInputProps } = useDropzone({
    accept: { 'application/pdf': ['.pdf'] },
    maxFiles: 1,
    onDrop: (files) => setResumeFile(files[0]),
  });

  const handleGenerate = async () => {
    if (!resumeFile || !jobDescription) {
      toast.error('Please provide both resume and job description');
      return;
    }

    if (!user) {
      toast.error('Please login');
      navigate('/candidate/login');
      return;
    }

    if (credits <= 0) {
      toast.error('Insufficient credits');
      return;
    }

    setLoading(true);
    try {
      // Note: For demo, using direct text. In production, extract from PDF
      const formData = new FormData();
      formData.append('resume_text', 'Resume text placeholder');
      formData.append('job_description', jobDescription);
      formData.append('letter_type', letterType);
      formData.append('user_id', user.id);

      const response = await api.post('/candidate/generate-letters', formData);
      setResult(response.data.letters);
      refreshCredits();
      toast.success('Generated successfully!');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Generation failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white py-12" data-testid="cover-letter-page">
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-2">Cover Letter & Cold Email Generator</h1>
          <p className="text-muted-foreground">Create personalized, professional letters</p>
        </div>

        {!result ? (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Upload Resume</CardTitle>
              </CardHeader>
              <CardContent>
                <div {...getRootProps()} className="border-2 border-dashed border-blue-300 rounded-lg p-8 text-center cursor-pointer" data-testid="upload-zone">
                  <input {...getInputProps()} />
                  <p>{resumeFile ? resumeFile.name : 'Click to upload resume'}</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Job Description</CardTitle>
              </CardHeader>
              <CardContent>
                <Textarea rows={8} value={jobDescription} onChange={(e) => setJobDescription(e.target.value)} data-testid="jd-textarea" />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Select Type</CardTitle>
              </CardHeader>
              <CardContent>
                <RadioGroup value={letterType} onValueChange={setLetterType}>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="cover_letter" id="cover" data-testid="cover-letter-radio" />
                    <Label htmlFor="cover">Cover Letter</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="cold_email" id="email" data-testid="cold-email-radio" />
                    <Label htmlFor="email">Cold Email</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="both" id="both" data-testid="both-radio" />
                    <Label htmlFor="both">Both</Label>
                  </div>
                </RadioGroup>
              </CardContent>
            </Card>

            <Button size="lg" className="w-full" onClick={handleGenerate} disabled={loading} data-testid="generate-button">
              {loading && <Loader2 className="mr-2 h-5 w-5 animate-spin" />}
              Generate (1 Credit)
            </Button>
          </div>
        ) : (
          <div className="space-y-6">
            {result.cover_letter && (
              <Card>
                <CardHeader>
                  <CardTitle>Cover Letter</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="whitespace-pre-wrap bg-white p-6 rounded border">{result.cover_letter}</div>
                </CardContent>
              </Card>
            )}
            {result.cold_email && (
              <Card>
                <CardHeader>
                  <CardTitle>Cold Email</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="whitespace-pre-wrap bg-white p-6 rounded border">{result.cold_email}</div>
                </CardContent>
              </Card>
            )}
            <Button variant="outline" onClick={() => setResult(null)} data-testid="generate-another-button">
              Generate Another
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default CoverLetterGenerator;
