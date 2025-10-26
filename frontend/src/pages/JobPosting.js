import React, { useState, useContext } from 'react';
import { UserContext, api } from '../App';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { Label } from '../components/ui/label';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';

const JobPosting = () => {
  const { user } = useContext(UserContext);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    location: '',
    description: '',
    requirements: '',
    salary_range: '',
    experience_required: '0-2 years',
  });

  if (!user || user.role !== 'employer') {
    navigate('/employer/login');
    return null;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await api.post(`/employer/jobs?employer_id=${user.id}`, formData);
      toast.success('Job posted successfully!');
      setFormData({ title: '', location: '', description: '', requirements: '', salary_range: '', experience_required: '0-2 years' });
    } catch (error) {
      toast.error('Failed to post job');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white py-12" data-testid="job-posting-page">
      <div className="container mx-auto px-4 max-w-4xl">
        <h1 className="text-4xl font-bold mb-8">Post a Job</h1>
        <Card>
          <CardContent className="pt-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label>Job Title*</Label>
                <Input value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} required data-testid="title-input" />
              </div>
              <div>
                <Label>Location*</Label>
                <Input value={formData.location} onChange={(e) => setFormData({ ...formData, location: e.target.value })} required data-testid="location-input" />
              </div>
              <div>
                <Label>Job Description*</Label>
                <Textarea rows={6} value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} required data-testid="description-textarea" />
              </div>
              <div>
                <Label>Requirements*</Label>
                <Textarea rows={4} value={formData.requirements} onChange={(e) => setFormData({ ...formData, requirements: e.target.value })} required data-testid="requirements-textarea" />
              </div>
              <div>
                <Label>Salary Range</Label>
                <Input placeholder="e.g., $40k-60k" value={formData.salary_range} onChange={(e) => setFormData({ ...formData, salary_range: e.target.value })} data-testid="salary-input" />
              </div>
              <Button type="submit" size="lg" className="w-full" disabled={loading} data-testid="post-job-button">
                {loading && <Loader2 className="mr-2 h-5 w-5 animate-spin" />}
                Post Job
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default JobPosting;
