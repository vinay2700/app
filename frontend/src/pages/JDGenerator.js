import React, { useState } from 'react';
import { api } from '../App';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';

const JDGenerator = () => {
  const [formData, setFormData] = useState({
    job_title: '',
    company_name: '',
    location: '',
    experience_level: '0-2 years',
    key_skills: '',
  });
  const [loading, setLoading] = useState(false);
  const [jd, setJd] = useState('');

  const handleGenerate = async () => {
    if (!formData.job_title || !formData.company_name) {
      toast.error('Please fill required fields');
      return;
    }

    setLoading(true);
    try {
      const response = await api.post('/employer/jd-generator', {
        ...formData,
        key_skills: formData.key_skills.split(',').map(s => s.trim()),
      });
      setJd(response.data.job_description);
      toast.success('JD generated!');
    } catch (error) {
      toast.error('Generation failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white py-12" data-testid="jd-generator-page">
      <div className="container mx-auto px-4 max-w-4xl">
        <h1 className="text-4xl font-bold mb-8">Job Description Generator</h1>
        {!jd ? (
          <Card>
            <CardContent className="pt-6 space-y-4">
              <div>
                <Label>Job Title*</Label>
                <Input value={formData.job_title} onChange={(e) => setFormData({ ...formData, job_title: e.target.value })} data-testid="title-input" />
              </div>
              <div>
                <Label>Company Name*</Label>
                <Input value={formData.company_name} onChange={(e) => setFormData({ ...formData, company_name: e.target.value })} data-testid="company-input" />
              </div>
              <div>
                <Label>Location</Label>
                <Input value={formData.location} onChange={(e) => setFormData({ ...formData, location: e.target.value })} data-testid="location-input" />
              </div>
              <div>
                <Label>Key Skills (comma-separated)</Label>
                <Input placeholder="e.g., React, Node.js" value={formData.key_skills} onChange={(e) => setFormData({ ...formData, key_skills: e.target.value })} data-testid="skills-input" />
              </div>
              <Button size="lg" className="w-full" onClick={handleGenerate} disabled={loading} data-testid="generate-button">
                {loading && <Loader2 className="mr-2 h-5 w-5 animate-spin" />}
                Generate Job Description
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            <Card>
              <CardHeader><CardTitle>Generated Job Description</CardTitle></CardHeader>
              <CardContent>
                <div className="bg-white p-6 rounded border whitespace-pre-wrap">{jd}</div>
              </CardContent>
            </Card>
            <div className="flex gap-4">
              <Button variant="outline" onClick={() => setJd('')} data-testid="generate-another-button">Generate Another</Button>
              <Button onClick={() => navigator.clipboard.writeText(jd)} data-testid="copy-button">Copy to Clipboard</Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default JDGenerator;
