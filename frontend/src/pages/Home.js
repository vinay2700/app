import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Search, MapPin, FileText, Mail, DollarSign, Briefcase, TrendingUp, Sparkles } from 'lucide-react';

const Home = () => {
  const navigate = useNavigate();
  const [jobSearch, setJobSearch] = useState('');
  const [location, setLocation] = useState('');

  const handleSearch = () => {
    navigate(`/jobs?search=${jobSearch}&location=${location}`);
  };

  return (
    <div className="min-h-screen" data-testid="home-page">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-50 via-white to-blue-100 py-20">
        <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-4xl mx-auto text-center space-y-6 animate-fade-in">
            <div className="inline-flex items-center px-4 py-2 bg-blue-100 rounded-full text-sm font-medium text-blue-700 mb-4">
              <Sparkles className="h-4 w-4 mr-2" />
              AI-Powered Fresher Job Launchpad
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-foreground leading-tight" data-testid="hero-title">
              Launch Your Career with
              <span className="bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent"> AI Intelligence</span>
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Exclusively for freshers and early career talent (0-2 years). Get AI-powered resume optimization, 
              salary insights, and access to top opportunities.
            </p>

            {/* Search Bar */}
            <div className="bg-white rounded-2xl shadow-2xl p-6 max-w-3xl mx-auto mt-12" data-testid="job-search-bar">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                  <Input
                    placeholder="Job Title or Keywords"
                    className="pl-10 h-14 text-base"
                    value={jobSearch}
                    onChange={(e) => setJobSearch(e.target.value)}
                    data-testid="job-search-input"
                  />
                </div>
                <div className="flex-1 relative">
                  <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                  <Input
                    placeholder="Location"
                    className="pl-10 h-14 text-base"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    data-testid="location-search-input"
                  />
                </div>
                <Button
                  size="lg"
                  className="h-14 px-8 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800"
                  onClick={handleSearch}
                  data-testid="search-jobs-button"
                >
                  Search Jobs
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* AI Tools Section */}
      <section className="py-20 bg-white" data-testid="ai-tools-section">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-foreground mb-4" data-testid="ai-tools-title">
              Powerful AI Tools for Your Career
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Leverage cutting-edge AI technology to optimize your job search and stand out from the competition
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {/* ATS Analyzer */}
            <Card className="group hover:shadow-2xl transition-all duration-300 border-2 hover:border-blue-200 cursor-pointer" onClick={() => navigate('/candidate/ats-analyzer')} data-testid="ats-analyzer-card">
              <CardHeader>
                <div className="h-14 w-14 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <FileText className="h-7 w-7 text-white" />
                </div>
                <CardTitle className="text-xl">ATS Analyzer & Resume Builder</CardTitle>
                <CardDescription>
                  Get detailed analysis of your resume against job descriptions with AI-powered insights and optimization suggestions.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-muted-foreground mb-4">
                  <li>• Match score & keyword analysis</li>
                  <li>• Skills gap identification</li>
                  <li>• Resume regeneration for specific JDs</li>
                  <li>• Dashboard-level analytics</li>
                </ul>
                <Button variant="outline" className="w-full group-hover:bg-blue-50 group-hover:border-blue-300" data-testid="ats-try-now-button">
                  Try Now
                </Button>
              </CardContent>
            </Card>

            {/* Cover Letter Generator */}
            <Card className="group hover:shadow-2xl transition-all duration-300 border-2 hover:border-blue-200 cursor-pointer" onClick={() => navigate('/candidate/cover-letter')} data-testid="cover-letter-card">
              <CardHeader>
                <div className="h-14 w-14 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Mail className="h-7 w-7 text-white" />
                </div>
                <CardTitle className="text-xl">Cover Letter & Cold Email Generator</CardTitle>
                <CardDescription>
                  Create compelling, personalized cover letters and cold emails that get you noticed by recruiters.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-muted-foreground mb-4">
                  <li>• AI-powered personalization</li>
                  <li>• Professional templates</li>
                  <li>• Multiple format options</li>
                  <li>• Instant generation</li>
                </ul>
                <Button variant="outline" className="w-full group-hover:bg-blue-50 group-hover:border-blue-300" data-testid="cover-letter-try-now-button">
                  Try Now
                </Button>
              </CardContent>
            </Card>

            {/* Salary Guide */}
            <Card className="group hover:shadow-2xl transition-all duration-300 border-2 hover:border-blue-200 cursor-pointer" onClick={() => navigate('/candidate/salary-guide')} data-testid="salary-guide-card">
              <CardHeader>
                <div className="h-14 w-14 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <DollarSign className="h-7 w-7 text-white" />
                </div>
                <CardTitle className="text-xl">AI Salary Guide</CardTitle>
                <CardDescription>
                  Get data-driven salary insights based on your role, location, experience, and skills with market trends.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-muted-foreground mb-4">
                  <li>• Comprehensive market analysis</li>
                  <li>• Location-based comparisons</li>
                  <li>• Skill impact assessment</li>
                  <li>• Career growth insights</li>
                </ul>
                <Button variant="outline" className="w-full group-hover:bg-blue-50 group-hover:border-blue-300" data-testid="salary-guide-try-now-button">
                  Try Now
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* For Companies Section */}
      <section className="py-20 bg-gradient-to-br from-blue-50 to-white" data-testid="companies-section">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-foreground mb-4">For Companies</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Streamline your hiring process with AI-powered tools designed for early talent recruitment
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
            <Card className="hover:shadow-lg transition-shadow" data-testid="free-job-posting-card">
              <CardHeader>
                <Briefcase className="h-10 w-10 text-blue-600 mb-3" />
                <CardTitle className="text-lg">Free Job Posting</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>
                  Post jobs for free with CSV import or manual entry. Manage all postings from one dashboard.
                </CardDescription>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow" data-testid="resume-screening-card">
              <CardHeader>
                <FileText className="h-10 w-10 text-blue-600 mb-3" />
                <CardTitle className="text-lg">AI Resume Screening</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>
                  Automated resume analysis with match scores, rankings, and recommendations powered by Gemini AI.
                </CardDescription>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow" data-testid="jd-generator-card">
              <CardHeader>
                <FileText className="h-10 w-10 text-blue-600 mb-3" />
                <CardTitle className="text-lg">JD Generator</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>
                  Create professional, compelling job descriptions in seconds with AI assistance.
                </CardDescription>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow border-2 border-blue-200 bg-blue-50" data-testid="contact-finder-card">
              <CardHeader>
                <TrendingUp className="h-10 w-10 text-blue-600 mb-3" />
                <CardTitle className="text-lg">Contact Finder</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>
                  LinkedIn & WhatsApp finder (Apollo.io integration). Contact sales for custom pricing.
                </CardDescription>
                <Button variant="outline" className="w-full mt-4" data-testid="contact-sales-button">
                  Contact Sales
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Credit System Section */}
      <section className="py-20 bg-white" data-testid="credit-system-section">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-4xl font-bold text-foreground mb-6">Simple Credit System</h2>
            <p className="text-lg text-muted-foreground mb-12">
              Use our AI tools with a fair, transparent credit system
            </p>

            <div className="grid md:grid-cols-2 gap-8">
              <Card className="text-left">
                <CardHeader>
                  <CardTitle className="text-2xl">Free Plan</CardTitle>
                  <div className="text-4xl font-bold text-blue-600 mt-2">3 Credits/Day</div>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3 text-muted-foreground">
                    <li>• Resets daily at midnight</li>
                    <li>• No carry-forward</li>
                    <li>• Access to all AI tools</li>
                    <li>• Perfect for active job seekers</li>
                  </ul>
                </CardContent>
              </Card>

              <Card className="text-left border-2 border-blue-200 bg-blue-50">
                <CardHeader>
                  <CardTitle className="text-2xl">Pro Plan</CardTitle>
                  <div className="text-4xl font-bold text-blue-600 mt-2">50 Credits/Day</div>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3 text-muted-foreground mb-6">
                    <li>• Priority processing</li>
                    <li>• Extended analytics</li>
                    <li>• Priority support</li>
                    <li>• For power users</li>
                  </ul>
                  <Button className="w-full bg-gradient-to-r from-blue-600 to-blue-700" data-testid="upgrade-pro-button">
                    Upgrade to Pro
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-blue-600 to-blue-800 text-white" data-testid="cta-section">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-4xl font-bold mb-6">Ready to Launch Your Career?</h2>
          <p className="text-xl mb-8 opacity-90 max-w-2xl mx-auto">
            Join thousands of freshers who have successfully launched their careers with FreshLaunch.ai
          </p>
          <div className="flex gap-4 justify-center flex-wrap">
            <Button size="lg" variant="secondary" onClick={() => navigate('/candidate/login')} data-testid="get-started-button">
              Get Started Free
            </Button>
            <Button size="lg" variant="outline" className="text-white border-white hover:bg-white hover:text-blue-600" onClick={() => navigate('/jobs')} data-testid="browse-jobs-button">
              Browse Jobs
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
