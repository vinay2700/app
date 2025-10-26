import React, { useState, useContext } from 'react';
import { UserContext, api } from '../App';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Textarea } from '../components/ui/textarea';
import { Label } from '../components/ui/label';
import { Progress } from '../components/ui/progress';
import { Badge } from '../components/ui/badge';
import { toast } from 'sonner';
import { Upload, FileText, Loader2, CheckCircle, XCircle, TrendingUp, AlertCircle } from 'lucide-react';
import { useDropzone } from 'react-dropzone';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const ATSAnalyzer = () => {
  const { user, credits, refreshCredits } = useContext(UserContext);
  const navigate = useNavigate();
  const [resumeFile, setResumeFile] = useState(null);
  const [jobDescription, setJobDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [resumeText, setResumeText] = useState('');

  const { getRootProps, getInputProps } = useDropzone({
    accept: { 'application/pdf': ['.pdf'] },
    maxFiles: 1,
    onDrop: (acceptedFiles) => {
      if (acceptedFiles.length > 0) {
        setResumeFile(acceptedFiles[0]);
      }
    },
  });

  const handleAnalyze = async () => {
    if (!resumeFile || !jobDescription) {
      toast.error('Please upload a resume and provide a job description');
      return;
    }

    if (!user) {
      toast.error('Please login to use this feature');
      navigate('/candidate/login');
      return;
    }

    if (credits <= 0) {
      toast.error('Insufficient credits. Upgrade to Pro for more credits!');
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('file', resumeFile);
      formData.append('job_description', jobDescription);
      formData.append('user_id', user.id);

      const response = await api.post('/candidate/ats-analyzer', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setAnalysis(response.data.analysis);
      setResumeText(response.data.resume_text);
      refreshCredits();
      toast.success('Analysis complete!');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Analysis failed');
    } finally {
      setLoading(false);
    }
  };

  const getCategoryColor = (category) => {
    const colors = {
      'Strong Match': 'bg-green-100 text-green-700',
      'Good Match': 'bg-blue-100 text-blue-700',
      'Fair Match': 'bg-yellow-100 text-yellow-700',
      'Weak Match': 'bg-red-100 text-red-700',
    };
    return colors[category] || 'bg-gray-100 text-gray-700';
  };

  const COLORS = ['#3B82F6', '#60A5FA', '#93C5FD', '#DBEAFE'];

  return (
    <div className=\"min-h-screen bg-gradient-to-br from-blue-50 to-white py-12\" data-testid=\"ats-analyzer-page\">
      <div className=\"container mx-auto px-4 max-w-7xl\">
        <div className=\"mb-8\">
          <h1 className=\"text-4xl font-bold text-foreground mb-2\">ATS Analyzer & Resume Builder</h1>
          <p className=\"text-muted-foreground\">Get AI-powered insights and optimize your resume for specific jobs</p>
        </div>

        {!analysis ? (
          <div className=\"grid lg:grid-cols-2 gap-6\">
            {/* Upload Section */}
            <Card>
              <CardHeader>
                <CardTitle>Upload Resume</CardTitle>
                <CardDescription>Upload your resume in PDF format</CardDescription>
              </CardHeader>
              <CardContent>
                <div
                  {...getRootProps()}
                  className=\"border-2 border-dashed border-blue-300 rounded-lg p-12 text-center cursor-pointer hover:border-blue-500 transition-colors\"
                  data-testid=\"resume-upload-zone\"
                >
                  <input {...getInputProps()} />
                  <Upload className=\"h-12 w-12 text-blue-500 mx-auto mb-4\" />
                  {resumeFile ? (
                    <div>
                      <p className=\"font-medium text-foreground\">{resumeFile.name}</p>
                      <p className=\"text-sm text-muted-foreground\">Click to change</p>
                    </div>
                  ) : (
                    <div>
                      <p className=\"font-medium text-foreground mb-1\">Drop your resume here</p>
                      <p className=\"text-sm text-muted-foreground\">or click to browse</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Job Description Section */}
            <Card>
              <CardHeader>
                <CardTitle>Job Description</CardTitle>
                <CardDescription>Paste the job description you're applying for</CardDescription>
              </CardHeader>
              <CardContent>
                <Textarea
                  placeholder=\"Paste the complete job description here...\"
                  rows={10}
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  data-testid=\"job-description-input\"
                />
              </CardContent>
            </Card>

            <div className=\"lg:col-span-2\">
              <Button
                size=\"lg\"
                className=\"w-full bg-gradient-to-r from-blue-600 to-blue-700\"
                onClick={handleAnalyze}
                disabled={loading}
                data-testid=\"analyze-button\"
              >
                {loading && <Loader2 className=\"mr-2 h-5 w-5 animate-spin\" />}
                Analyze Resume (1 Credit)
              </Button>
            </div>
          </div>
        ) : (
          <div className=\"space-y-6\">
            {/* Overall Score */}
            <Card className=\"border-2 border-blue-200 bg-blue-50\">
              <CardContent className=\"pt-6\">
                <div className=\"flex items-center justify-between\">
                  <div>
                    <h3 className=\"text-2xl font-bold text-foreground mb-2\">Overall Match Score</h3>
                    <Badge className={getCategoryColor(analysis.category)}>{analysis.category}</Badge>
                  </div>
                  <div className=\"text-6xl font-bold text-blue-600\">{analysis.match_score}%</div>
                </div>
              </CardContent>
            </Card>

            {/* Detailed Scores */}
            <div className=\"grid md:grid-cols-2 gap-6\">
              <Card>
                <CardHeader>
                  <CardTitle>Experience Match</CardTitle>
                </CardHeader>
                <CardContent>
                  <Progress value={analysis.experience_match?.score || 0} className=\"mb-2\" />
                  <p className=\"text-sm text-muted-foreground\">{analysis.experience_match?.feedback}</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Education Match</CardTitle>
                </CardHeader>
                <CardContent>
                  <Progress value={analysis.education_match?.score || 0} className=\"mb-2\" />
                  <p className=\"text-sm text-muted-foreground\">{analysis.education_match?.feedback}</p>
                </CardContent>
              </Card>
            </div>

            {/* Keywords Analysis */}
            <Card>
              <CardHeader>
                <CardTitle>Keyword Analysis</CardTitle>
              </CardHeader>
              <CardContent>
                <div className=\"grid md:grid-cols-2 gap-6\">
                  <div>
                    <h4 className=\"font-semibold text-green-700 mb-3 flex items-center gap-2\">
                      <CheckCircle className=\"h-5 w-5\" />
                      Matched Keywords ({analysis.keyword_analysis?.matched?.length || 0})
                    </h4>
                    <div className=\"flex flex-wrap gap-2\">
                      {analysis.keyword_analysis?.matched?.map((keyword, i) => (
                        <Badge key={i} className=\"bg-green-100 text-green-700\">{keyword}</Badge>
                      ))}
                    </div>
                  </div>
                  <div>
                    <h4 className=\"font-semibold text-red-700 mb-3 flex items-center gap-2\">
                      <XCircle className=\"h-5 w-5\" />
                      Missing Keywords ({analysis.keyword_analysis?.missing?.length || 0})
                    </h4>
                    <div className=\"flex flex-wrap gap-2\">
                      {analysis.keyword_analysis?.missing?.map((keyword, i) => (
                        <Badge key={i} className=\"bg-red-100 text-red-700\">{keyword}</Badge>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Skills Analysis */}
            <Card>
              <CardHeader>
                <CardTitle>Skills Analysis</CardTitle>
              </CardHeader>
              <CardContent>
                <div className=\"grid md:grid-cols-2 gap-6\">
                  <div>
                    <h4 className=\"font-semibold text-green-700 mb-3\">Matched Skills</h4>
                    <ul className=\"space-y-1\">
                      {analysis.skills_analysis?.matched?.map((skill, i) => (
                        <li key={i} className=\"text-sm flex items-center gap-2\">
                          <CheckCircle className=\"h-4 w-4 text-green-600\" />
                          {skill}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className=\"font-semibold text-red-700 mb-3\">Missing Skills</h4>
                    <ul className=\"space-y-1\">
                      {analysis.skills_analysis?.missing?.map((skill, i) => (
                        <li key={i} className=\"text-sm flex items-center gap-2\">
                          <AlertCircle className=\"h-4 w-4 text-red-600\" />
                          {skill}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Strengths & Weaknesses */}
            <div className=\"grid md:grid-cols-2 gap-6\">
              <Card>
                <CardHeader>
                  <CardTitle className=\"flex items-center gap-2\">
                    <TrendingUp className=\"h-5 w-5 text-green-600\" />
                    Strengths
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className=\"space-y-2\">
                    {analysis.strengths?.map((strength, i) => (
                      <li key={i} className=\"text-sm flex gap-2\">
                        <span className=\"text-green-600\">✓</span>
                        <span>{strength}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className=\"flex items-center gap-2\">
                    <AlertCircle className=\"h-5 w-5 text-red-600\" />
                    Areas for Improvement
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className=\"space-y-2\">
                    {analysis.weaknesses?.map((weakness, i) => (
                      <li key={i} className=\"text-sm flex gap-2\">
                        <span className=\"text-red-600\">!</span>
                        <span>{weakness}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </div>

            {/* Suggestions */}
            <Card>
              <CardHeader>
                <CardTitle>Optimization Suggestions</CardTitle>
              </CardHeader>
              <CardContent>
                <ol className=\"space-y-3\">
                  {analysis.suggestions?.map((suggestion, i) => (
                    <li key={i} className=\"flex gap-3\">
                      <span className=\"font-bold text-blue-600\">{i + 1}.</span>
                      <span className=\"text-sm\">{suggestion}</span>
                    </li>
                  ))}
                </ol>
              </CardContent>
            </Card>

            {/* Action Buttons */}
            <div className=\"flex gap-4 flex-wrap\">
              <Button
                size=\"lg\"
                className=\"bg-gradient-to-r from-blue-600 to-blue-700\"
                onClick={() => navigate('/candidate/resume-builder', { state: { resumeText, jobDescription, analysis } })}
                data-testid=\"regenerate-resume-button\"
              >
                Regenerate Optimized Resume
              </Button>
              <Button size=\"lg\" variant=\"outline\" onClick={() => setAnalysis(null)} data-testid=\"analyze-another-button\">
                Analyze Another Resume
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ATSAnalyzer;
