import React, { useContext } from 'react';
import { Navigate, Link } from 'react-router-dom';
import { UserContext } from '../App';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Briefcase, FileText, Users } from 'lucide-react';

const EmployerDashboard = () => {
  const { user } = useContext(UserContext);

  if (!user || user.role !== 'employer') {
    return <Navigate to="/employer/login" />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white py-12" data-testid="employer-dashboard">
      <div className="container mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-2">Employer Dashboard</h1>
          <p className="text-muted-foreground">Manage your hiring process</p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <Briefcase className="h-10 w-10 text-blue-600 mb-3" />
              <CardTitle>Post a Job</CardTitle>
              <CardDescription>Create new job postings</CardDescription>
            </CardHeader>
            <CardContent>
              <Link to="/employer/post-job">
                <Button className="w-full">Post Job</Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <Users className="h-10 w-10 text-blue-600 mb-3" />
              <CardTitle>Resume Screening</CardTitle>
              <CardDescription>AI-powered resume analysis</CardDescription>
            </CardHeader>
            <CardContent>
              <Link to="/employer/resume-screening">
                <Button className="w-full">Screen Resumes</Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <FileText className="h-10 w-10 text-blue-600 mb-3" />
              <CardTitle>JD Generator</CardTitle>
              <CardDescription>Create job descriptions with AI</CardDescription>
            </CardHeader>
            <CardContent>
              <Link to="/employer/jd-generator">
                <Button className="w-full">Generate JD</Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default EmployerDashboard;
