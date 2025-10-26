import React, { useState, useContext } from 'react';
import { UserContext, api } from '../App';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Textarea } from '../components/ui/textarea';
import { Label } from '../components/ui/label';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';

const ResumeScreening = () => {
  const { user } = useContext(UserContext);
  const [jd, setJd] = useState('');
  const [resumes, setResumes] = useState(['', '']);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);

  const handleScreen = async () => {
    if (!jd || resumes.every(r => !r)) {
      toast.error('Please provide JD and at least one resume');
      return;
    }

    setLoading(true);
    try {
      const response = await api.post('/employer/resume-screening', {
        job_description: jd,
        resumes: resumes.filter(r => r),
      });
      setResults(response.data.screening_results);
      toast.success('Screening complete!');
    } catch (error) {
      toast.error('Screening failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white py-12" data-testid="resume-screening-page">
      <div className="container mx-auto px-4 max-w-6xl">
        <h1 className="text-4xl font-bold mb-8">AI Resume Screening</h1>
        {!results ? (
          <div className="space-y-6">
            <Card>
              <CardHeader><CardTitle>Job Description</CardTitle></CardHeader>
              <CardContent>
                <Textarea rows={8} value={jd} onChange={(e) => setJd(e.target.value)} data-testid="jd-textarea" />
              </CardContent>
            </Card>
            {resumes.map((resume, i) => (
              <Card key={i}>
                <CardHeader><CardTitle>Resume {i + 1}</CardTitle></CardHeader>
                <CardContent>
                  <Textarea rows={6} value={resume} onChange={(e) => { const newResumes = [...resumes]; newResumes[i] = e.target.value; setResumes(newResumes); }} data-testid={`resume-${i}-textarea`} />
                </CardContent>
              </Card>
            ))}
            <Button onClick={() => setResumes([...resumes, ''])} variant="outline" data-testid="add-resume-button">Add Another Resume</Button>
            <Button size="lg" className="w-full" onClick={handleScreen} disabled={loading} data-testid="screen-button">
              {loading && <Loader2 className="mr-2 h-5 w-5 animate-spin" />}
              Screen Resumes
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {results.map((result, i) => (
              <Card key={i}>
                <CardHeader>
                  <CardTitle>Resume {result.resume_index + 1} - {result.match_score}%</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="font-semibold mb-2">Category: {result.category}</p>
                  <p className="font-semibold mb-2">Recommendation: {result.recommendation}</p>
                  <div className="grid md:grid-cols-2 gap-4 mt-4">
                    <div>
                      <h4 className="font-semibold text-green-700 mb-2">Strengths</h4>
                      <ul className="space-y-1">{result.key_strengths?.map((s, j) => <li key={j} className="text-sm">• {s}</li>)}</ul>
                    </div>
                    <div>
                      <h4 className="font-semibold text-red-700 mb-2">Concerns</h4>
                      <ul className="space-y-1">{result.concerns?.map((c, j) => <li key={j} className="text-sm">• {c}</li>)}</ul>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
            <Button variant="outline" onClick={() => setResults(null)} data-testid="screen-another-button">Screen More</Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ResumeScreening;
