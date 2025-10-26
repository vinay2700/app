import React, { useContext, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserContext } from '../App';
import { Button } from './ui/button';
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from './ui/navigation-menu';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';
import { 
  LogOut, 
  User, 
  CreditCard, 
  FileText, 
  FileEdit, 
  Mail, 
  DollarSign, 
  LogIn, 
  Briefcase, 
  Users, 
  Search,
  ChevronDown,
  Sparkles
} from 'lucide-react';
import { cn } from '../lib/utils';

const Header = () => {
  const { user, credits, logout } = useContext(UserContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const candidateMenuItems = [
    {
      title: 'Login / Register',
      description: 'Access your candidate dashboard',
      icon: LogIn,
      href: '/candidate/login',
      highlight: true,
    },
    {
      title: 'ATS Analyzer',
      description: 'Optimize your resume with AI insights',
      icon: FileText,
      href: '/candidate/ats-analyzer',
    },
    {
      title: 'Resume Builder',
      description: 'Create ATS-optimized resumes',
      icon: FileEdit,
      href: '/candidate/resume-builder',
    },
    {
      title: 'Cover Letter Generator',
      description: 'AI-powered personalized letters',
      icon: Mail,
      href: '/candidate/cover-letter',
    },
    {
      title: 'Salary Guide',
      description: 'Get market salary insights',
      icon: DollarSign,
      href: '/candidate/salary-guide',
    },
  ];

  const companyMenuItems = [
    {
      title: 'Employer Login',
      description: 'Access your employer dashboard',
      icon: LogIn,
      href: '/employer/login',
      highlight: true,
    },
    {
      title: 'Job Posting',
      description: 'Post jobs for free',
      icon: Briefcase,
      href: '/employer/post-job',
    },
    {
      title: 'AI Resume Screening',
      description: 'Automated candidate analysis',
      icon: Users,
      href: '/employer/resume-screening',
    },
    {
      title: 'JD Generator',
      description: 'Create compelling job descriptions',
      icon: FileText,
      href: '/employer/jd-generator',
    },
    {
      title: 'Candidate Finder',
      description: 'LinkedIn & WhatsApp finder',
      icon: Search,
      href: '#',
      badge: 'Coming Soon',
    },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-blue-100 bg-white/95 backdrop-blur-xl shadow-sm" data-testid="header">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2 group" data-testid="logo-link">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-blue-500 via-blue-600 to-blue-700 flex items-center justify-center shadow-lg group-hover:shadow-xl group-hover:scale-105 transition-all duration-300">
              <span className="text-white font-bold text-xl">FL</span>
            </div>
            <span className="text-2xl font-bold bg-gradient-to-r from-blue-600 via-blue-700 to-blue-800 bg-clip-text text-transparent">
              FreshLaunch.ai
            </span>
          </Link>

          {/* Navigation with Mega Dropdowns */}
          <NavigationMenu className="hidden lg:flex" data-testid="main-nav">
            <NavigationMenuList className="space-x-2">
              <NavigationMenuItem>
                <Link to="/" className="group inline-flex h-10 w-max items-center justify-center rounded-md px-4 py-2 text-sm font-medium text-foreground hover:text-blue-600 hover:bg-blue-50 transition-all duration-200" data-testid="nav-home">
                  Home
                </Link>
              </NavigationMenuItem>

              <NavigationMenuItem>
                <Link to="/jobs" className="group inline-flex h-10 w-max items-center justify-center rounded-md px-4 py-2 text-sm font-medium text-foreground hover:text-blue-600 hover:bg-blue-50 transition-all duration-200" data-testid="nav-jobs">
                  Jobs
                </Link>
              </NavigationMenuItem>

              {/* For Candidates Dropdown */}
              <NavigationMenuItem>
                <NavigationMenuTrigger className="group inline-flex h-10 w-max items-center justify-center rounded-md px-4 py-2 text-sm font-medium text-foreground hover:text-blue-600 hover:bg-blue-50 transition-all duration-200 data-[state=open]:bg-blue-50 data-[state=open]:text-blue-600" data-testid="nav-candidates-trigger">
                  <span>For Candidates</span>
                  <ChevronDown className="relative top-[1px] ml-1 h-3 w-3 transition duration-200 group-data-[state=open]:rotate-180" />
                </NavigationMenuTrigger>
                <NavigationMenuContent className="animate-in fade-in-50 slide-in-from-top-5 duration-200">
                  <div className="w-[500px] p-4 bg-white rounded-xl shadow-2xl border border-blue-100" data-testid="candidates-dropdown">
                    <div className="mb-3 px-2">
                      <div className="flex items-center gap-2 text-xs font-semibold text-blue-600 uppercase tracking-wider mb-1">
                        <Sparkles className="h-3 w-3" />
                        AI-Powered Career Tools
                      </div>
                      <p className="text-xs text-muted-foreground">Launch your career with cutting-edge AI technology</p>
                    </div>
                    <ul className="grid gap-2">
                      {candidateMenuItems.map((item) => (
                        <ListItem
                          key={item.title}
                          title={item.title}
                          href={item.href}
                          icon={item.icon}
                          description={item.description}
                          highlight={item.highlight}
                        />
                      ))}
                    </ul>
                  </div>
                </NavigationMenuContent>
              </NavigationMenuItem>

              {/* For Companies Dropdown */}
              <NavigationMenuItem>
                <NavigationMenuTrigger className="group inline-flex h-10 w-max items-center justify-center rounded-md px-4 py-2 text-sm font-medium text-foreground hover:text-blue-600 hover:bg-blue-50 transition-all duration-200 data-[state=open]:bg-blue-50 data-[state=open]:text-blue-600" data-testid="nav-companies-trigger">
                  <span>For Companies</span>
                  <ChevronDown className="relative top-[1px] ml-1 h-3 w-3 transition duration-200 group-data-[state=open]:rotate-180" />
                </NavigationMenuTrigger>
                <NavigationMenuContent className="animate-in fade-in-50 slide-in-from-top-5 duration-200">
                  <div className="w-[500px] p-4 bg-white rounded-xl shadow-2xl border border-blue-100" data-testid="companies-dropdown">
                    <div className="mb-3 px-2">
                      <div className="flex items-center gap-2 text-xs font-semibold text-blue-600 uppercase tracking-wider mb-1">
                        <Briefcase className="h-3 w-3" />
                        Smart Hiring Platform
                      </div>
                      <p className="text-xs text-muted-foreground">Streamline recruitment with AI-powered tools</p>
                    </div>
                    <ul className="grid gap-2">
                      {companyMenuItems.map((item) => (
                        <ListItem
                          key={item.title}
                          title={item.title}
                          href={item.href}
                          icon={item.icon}
                          description={item.description}
                          highlight={item.highlight}
                          badge={item.badge}
                        />
                      ))}
                    </ul>
                  </div>
                </NavigationMenuContent>
              </NavigationMenuItem>
            </NavigationMenuList>
          </NavigationMenu>

          {/* Auth Section */}
          <div className="flex items-center space-x-3">
            {user ? (
              <>
                {user.role === 'candidate' && (
                  <div className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-blue-50 to-blue-100 rounded-lg border border-blue-200 shadow-sm" data-testid="credits-display">
                    <CreditCard className="h-4 w-4 text-blue-600" />
                    <span className="text-sm font-bold text-blue-700">{credits}</span>
                    <span className="text-xs text-blue-600">Credits</span>
                  </div>
                )}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="sm" className="border-blue-200 hover:border-blue-300 hover:bg-blue-50" data-testid="user-menu-trigger">
                      <User className="h-4 w-4 mr-2 text-blue-600" />
                      <span className="max-w-[150px] truncate">{user.email}</span>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56 animate-in fade-in-50 slide-in-from-top-2 duration-200" data-testid="user-menu-content">
                    <DropdownMenuItem onClick={() => navigate(user.role === 'candidate' ? '/candidate/dashboard' : '/employer/dashboard')} className="cursor-pointer" data-testid="dashboard-link">
                      <User className="h-4 w-4 mr-2" />
                      Dashboard
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={handleLogout} className="cursor-pointer text-red-600 focus:text-red-600" data-testid="logout-button">
                      <LogOut className="h-4 w-4 mr-2" />
                      Logout
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            ) : (
              <>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => navigate('/candidate/login')}
                  className="text-foreground hover:text-blue-600 hover:bg-blue-50 transition-all duration-200"
                  data-testid="quick-candidate-login"
                >
                  Candidate Login
                </Button>
                <Button 
                  size="sm" 
                  onClick={() => navigate('/employer/login')} 
                  className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white shadow-md hover:shadow-lg transition-all duration-200"
                  data-testid="employer-login-button"
                >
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

const ListItem = React.forwardRef(
  ({ className, title, children, href, icon: Icon, description, highlight, badge, ...props }, ref) => {
    const navigate = useNavigate();
    
    const handleClick = (e) => {
      e.preventDefault();
      if (href && href !== '#') {
        navigate(href);
      }
    };

    return (
      <li>
        <NavigationMenuLink asChild>
          <a
            ref={ref}
            href={href}
            onClick={handleClick}
            className={cn(
              "block select-none rounded-lg p-3 leading-none no-underline outline-none transition-all duration-200 hover:shadow-md group cursor-pointer",
              highlight 
                ? "bg-gradient-to-r from-blue-50 to-blue-100 hover:from-blue-100 hover:to-blue-200 border-2 border-blue-200"
                : "hover:bg-blue-50 border border-transparent hover:border-blue-100",
              className
            )}
            {...props}
          >
            <div className="flex items-start gap-3">
              <div className={cn(
                "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg transition-all duration-200",
                highlight
                  ? "bg-blue-600 text-white group-hover:bg-blue-700 group-hover:scale-110"
                  : "bg-blue-100 text-blue-600 group-hover:bg-blue-200 group-hover:scale-110"
              )}>
                <Icon className="h-5 w-5" />
              </div>
              <div className="flex-1 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <div className={cn(
                    "text-sm font-semibold leading-none transition-colors",
                    highlight ? "text-blue-700 group-hover:text-blue-800" : "text-foreground group-hover:text-blue-700"
                  )}>
                    {title}
                  </div>
                  {badge && (
                    <span className="text-[10px] font-medium px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full border border-blue-200">
                      {badge}
                    </span>
                  )}
                </div>
                <p className="line-clamp-2 text-xs leading-snug text-muted-foreground group-hover:text-foreground transition-colors">
                  {description}
                </p>
              </div>
            </div>
          </a>
        </NavigationMenuLink>
      </li>
    );
  }
);

ListItem.displayName = 'ListItem';

export default Header;
