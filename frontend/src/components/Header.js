import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserContext } from '../App';
import { Button } from './ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';
import { LogOut, User, CreditCard } from 'lucide-react';

const Header = () => {
  const { user, credits, logout } = useContext(UserContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-white/80 backdrop-blur-lg" data-testid="header">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2" data-testid="logo-link">
            <div className="flex items-center space-x-2">
              <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center">
                <span className="text-white font-bold text-xl">FL</span>
              </div>
              <span className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent">
                FreshLaunch.ai
              </span>
            </div>
          </Link>

          {/* Navigation */}
          <nav className="hidden md:flex items-center space-x-8" data-testid="main-nav">
            <Link to="/" className="text-foreground hover:text-primary font-medium transition-colors" data-testid="nav-home">
              Home
            </Link>
            <Link to="/jobs" className="text-foreground hover:text-primary font-medium transition-colors" data-testid="nav-jobs">
              Jobs
            </Link>
            <Link to="#candidates" className="text-foreground hover:text-primary font-medium transition-colors" data-testid="nav-candidates">
              For Candidates
            </Link>
            <Link to="#companies" className="text-foreground hover:text-primary font-medium transition-colors" data-testid="nav-companies">
              For Companies
            </Link>
          </nav>

          {/* Auth Buttons */}
          <div className="flex items-center space-x-3">
            {user ? (
              <>
                {user.role === 'candidate' && (
                  <div className="flex items-center space-x-2 px-3 py-2 bg-blue-50 rounded-lg" data-testid="credits-display">
                    <CreditCard className="h-4 w-4 text-blue-600" />
                    <span className="text-sm font-semibold text-blue-700">{credits} Credits</span>
                  </div>
                )}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="sm" data-testid="user-menu-trigger">
                      <User className="h-4 w-4 mr-2" />
                      {user.email}
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" data-testid="user-menu-content">
                    <DropdownMenuItem onClick={() => navigate(user.role === 'candidate' ? '/candidate/dashboard' : '/employer/dashboard')} data-testid="dashboard-link">
                      Dashboard
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={handleLogout} data-testid="logout-button">
                      <LogOut className="h-4 w-4 mr-2" />
                      Logout
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            ) : (
              <>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="sm" data-testid="candidate-login-trigger">
                      Candidate Login
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" data-testid="candidate-login-menu">
                    <DropdownMenuItem onClick={() => navigate('/candidate/login')} data-testid="candidate-login-link">
                      Login / Register
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => navigate('/candidate/ats-analyzer')} data-testid="ats-analyzer-link">
                      ATS Analyzer
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => navigate('/candidate/resume-builder')} data-testid="resume-builder-link">
                      Resume Builder
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
                <Button size="sm" onClick={() => navigate('/employer/login')} data-testid="employer-login-button">
                  Employer Login
                </Button>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
