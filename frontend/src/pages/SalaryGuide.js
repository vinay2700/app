import React, { useState, useContext } from 'react';
import { UserContext, api } from '../App';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Badge } from '../components/ui/badge';
import { toast } from 'sonner';
import { Loader2, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const SalaryGuide = () => {
  const { user, credits, refreshCredits } = useContext(UserContext);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    role: '',
    location: '',
    experience: '',
    skills: '',
  });
  const [salaryData, setSalaryData] = useState(null);

  const handleAnalyze = async () => {
    if (!formData.role || !formData.location) {
      toast.error('Please fill required fields');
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
      const skills = formData.skills.split(',').map(s => s.trim());
      const response = await api.post(`/candidate/salary-guide?user_id=${user.id}`, {
        role: formData.role,
        location: formData.location,
        experience: formData.experience,
        skills: skills,
      });

      setSalaryData(response.data.salary_data);
      refreshCredits();
      toast.success('Analysis complete!');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Analysis failed');
    } finally {
      setLoading(false);
    }
  };

  const getTrendIcon = (trend) => {
    if (trend === 'Growing') return <TrendingUp className="h-5 w-5 text-green-600" />;
    if (trend === 'Declining') return <TrendingDown className="h-5 w-5 text-red-600" />;
    return <Minus className="h-5 w-5 text-gray-600" />;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white py-12" data-testid="salary-guide-page">
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-2">AI Salary Guide</h1>
          <p className="text-muted-foreground">Get comprehensive market salary insights</p>
        </div>

        {!salaryData ? (
          <Card>
            <CardHeader>
              <CardTitle>Tell us about yourself</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Role / Job Title*</Label>
                <Input placeholder="e.g., Frontend Developer" value={formData.role} onChange={(e) => setFormData({ ...formData, role: e.target.value })} data-testid="role-input" />
              </div>
              <div>
                <Label>Location*</Label>
                <Input placeholder="e.g., San Francisco, CA" value={formData.location} onChange={(e) => setFormData({ ...formData, location: e.target.value })} data-testid="location-input" />
              </div>
              <div>
                <Label>Years of Experience</Label>
                <Input placeholder="e.g., 1 year" value={formData.experience} onChange={(e) => setFormData({ ...formData, experience: e.target.value })} data-testid="experience-input" />
              </div>
              <div>
                <Label>Key Skills (comma-separated)</Label>
                <Input placeholder="e.g., React, TypeScript, Node.js" value={formData.skills} onChange={(e) => setFormData({ ...formData, skills: e.target.value })} data-testid="skills-input" />
              </div>
              <Button size="lg" className="w-full" onClick={handleAnalyze} disabled={loading} data-testid="analyze-button">
                {loading && <Loader2 className="mr-2 h-5 w-5 animate-spin" />}
                Get Salary Insights (1 Credit)
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            {/* Main Salary Range */}
            <Card className="border-2 border-blue-200 bg-blue-50">
              <CardContent className="pt-6">
                <div className="text-center">
                  <h3 className="text-xl font-semibold mb-4">Estimated Salary Range</h3>
                  <div className="flex justify-center items-baseline gap-2 mb-2">
                    <span className="text-2xl font-bold">${salaryData.salary_range.min.toLocaleString()}</span>
                    <span className="text-xl">-</span>
                    <span className="text-2xl font-bold">${salaryData.salary_range.max.toLocaleString()}</span>
                  </div>
                  <div className="text-3xl font-bold text-blue-600 mb-2">
                    Average: ${salaryData.salary_range.average.toLocaleString()}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Market Trend & Demand */}
            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    {getTrendIcon(salaryData.market_trend)}
                    Market Trend
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Badge className={salaryData.market_trend === 'Growing' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}>
                    {salaryData.market_trend}
                  </Badge>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Demand Level</CardTitle>
                </CardHeader>
                <CardContent>
                  <Badge className={salaryData.demand_level === 'High' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}>
                    {salaryData.demand_level}
                  </Badge>
                </CardContent>
              </Card>
            </div>

            {/* Skill Impact */}
            {salaryData.skill_impact && salaryData.skill_impact.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Skill Impact on Salary</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {salaryData.skill_impact.map((item, i) => (
                      <div key={i} className="flex items-center justify-between p-3 bg-gray-50 rounded">
                        <span className="font-medium">{item.skill}</span>
                        <Badge className={item.impact === 'High' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}>
                          {item.impact} Impact
                        </Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Top Companies */}
            {salaryData.top_paying_companies && salaryData.top_paying_companies.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Top Paying Companies</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {salaryData.top_paying_companies.map((company, i) => (
                      <div key={i} className="p-3 bg-blue-50 rounded text-center font-medium">
                        {company}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Location Comparison */}
            {salaryData.location_comparison && salaryData.location_comparison.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Location Comparison</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={salaryData.location_comparison}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="location" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="avg_salary" fill="#3B82F6" name="Average Salary" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            )}

            {/* Career Growth */}
            {salaryData.career_growth && (
              <Card>
                <CardHeader>
                  <CardTitle>Career Growth Insights</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">{salaryData.career_growth}</p>
                </CardContent>
              </Card>
            )}

            {/* Recommendations */}
            {salaryData.recommendations && salaryData.recommendations.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Recommendations</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {salaryData.recommendations.map((rec, i) => (
                      <li key={i} className="flex gap-2">
                        <span className="text-blue-600">•</span>
                        <span>{rec}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}

            <Button variant="outline" onClick={() => setSalaryData(null)} data-testid="analyze-another-button">
              Analyze Another Role
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default SalaryGuide;
