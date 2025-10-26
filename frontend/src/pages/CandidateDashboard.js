import React, { useContext } from 'react';
import { Navigate, Link } from 'react-router-dom';
import { UserContext } from '../App';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { FileText, Mail, DollarSign, CreditCard } from 'lucide-react';

const CandidateDashboard = () => {
  const { user, credits } = useContext(UserContext);

  if (!user || user.role !== 'candidate') {
    return <Navigate to="/candidate/login" />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white py-12" data-testid="candidate-dashboard">
      <div className="container mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-2">Welcome back!</h1>
          <p className="text-muted-foreground">Access your AI-powered career tools</p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle>Available Credits</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold text-blue-600">{credits}</div>
              <p className="text-sm text-muted-foreground mt-2">Resets daily</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <FileText className="h-10 w-10 text-blue-600 mb-3" />
              <CardTitle>ATS Analyzer</CardTitle>
              <CardDescription>Optimize your resume for ATS systems</CardDescription>
            </CardHeader>
            <CardContent>
              <Link to="/candidate/ats-analyzer">
                <Button className="w-full">Open Tool</Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <Mail className="h-10 w-10 text-blue-600 mb-3" />
              <CardTitle>Cover Letter Generator</CardTitle>
              <CardDescription>Create personalized cover letters</CardDescription>
            </CardHeader>
            <CardContent>
              <Link to="/candidate/cover-letter">
                <Button className="w-full">Open Tool</Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <DollarSign className="h-10 w-10 text-blue-600 mb-3" />
              <CardTitle>Salary Guide</CardTitle>
              <CardDescription>Get market salary insights</CardDescription>
            </CardHeader>
            <CardContent>
              <Link to="/candidate/salary-guide">
                <Button className="w-full">Open Tool</Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default CandidateDashboard;
