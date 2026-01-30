import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  Briefcase,
  MapPin,
  Mail,
  User,
  LogOut,
  Settings,
  Bell,
  Search,
  BookmarkCheck,
  TrendingUp,
  Users,
  Building,
  Calendar,
  Clock,
  DollarSign,
  Star,
  Filter,
  ChevronRight,
  FileText,
  Award,
  Target,
  Activity,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated, isLoading, logout } = useAuth();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, isLoading, navigate]);

  const handleLogout = () => {
    logout();
    toast({
      title: 'Logged out',
      description: 'You have been successfully logged out.',
    });
    navigate('/login');
  };

  if (isLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          className="w-12 h-12 border-4 border-primary/30 border-t-primary rounded-full"
        />
      </div>
    );
  }

  const stats = [
    { icon: Search, label: 'Jobs Applied', value: '24', change: '+12%', color: 'text-primary' },
    { icon: BookmarkCheck, label: 'Saved Jobs', value: '12', change: '+8%', color: 'text-emerald-500' },
    { icon: TrendingUp, label: 'Profile Views', value: '156', change: '+24%', color: 'text-amber-500' },
    { icon: Users, label: 'Interviews', value: '5', change: '+2', color: 'text-violet-500' },
  ];

  const recentJobs = [
    {
      id: 1,
      title: 'Senior Frontend Developer',
      company: 'TechCorp Inc.',
      location: 'San Francisco, CA',
      type: 'Full-time',
      salary: '$120k - $160k',
      posted: '2 days ago',
      status: 'applied',
      logo: 'TC',
    },
    {
      id: 2,
      title: 'Product Designer',
      company: 'DesignHub',
      location: 'Remote',
      type: 'Contract',
      salary: '$80k - $100k',
      posted: '3 days ago',
      status: 'interview',
      logo: 'DH',
    },
    {
      id: 3,
      title: 'Full Stack Engineer',
      company: 'StartupXYZ',
      location: 'New York, NY',
      type: 'Full-time',
      salary: '$100k - $140k',
      posted: '1 week ago',
      status: 'applied',
      logo: 'SX',
    },
    {
      id: 4,
      title: 'DevOps Engineer',
      company: 'CloudTech',
      location: 'Austin, TX',
      type: 'Full-time',
      salary: '$110k - $150k',
      posted: '2 weeks ago',
      status: 'saved',
      logo: 'CT',
    },
  ];

  const savedJobs = [
    {
      id: 5,
      title: 'React Developer',
      company: 'WebSolutions',
      location: 'Boston, MA',
      type: 'Full-time',
      salary: '$90k - $120k',
      posted: '3 days ago',
      match: '95%',
    },
    {
      id: 6,
      title: 'UI/UX Designer',
      company: 'CreativeStudio',
      location: 'Remote',
      type: 'Contract',
      salary: '$70k - $90k',
      posted: '5 days ago',
      match: '88%',
    },
  ];

  const upcomingInterviews = [
    {
      id: 1,
      company: 'DesignHub',
      position: 'Product Designer',
      date: 'Tomorrow',
      time: '2:00 PM',
      type: 'Video Call',
      interviewer: 'Sarah Johnson',
    },
    {
      id: 2,
      company: 'TechCorp Inc.',
      position: 'Senior Frontend Developer',
      date: 'Friday',
      time: '10:00 AM',
      type: 'Technical Round',
      interviewer: 'Mike Chen',
    },
  ];

  const skills = [
    { name: 'React', level: 90 },
    { name: 'TypeScript', level: 85 },
    { name: 'Node.js', level: 75 },
    { name: 'Python', level: 70 },
    { name: 'AWS', level: 65 },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="sticky top-0 z-50 bg-card/80 backdrop-blur-xl border-b border-border"
      >
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-primary text-primary-foreground">
                <Briefcase className="w-6 h-6" />
              </div>
              <span className="text-xl font-display font-bold">
                Job<span className="text-primary">Search</span>
              </span>
            </div>

            <div className="flex items-center gap-4">
              <Button variant="ghost" size="icon" className="relative">
                <Bell className="w-5 h-5" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-destructive rounded-full" />
              </Button>
              <Button variant="ghost" size="icon">
                <Settings className="w-5 h-5" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleLogout}
                className="gap-2"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </motion.header>

      {/* Navigation Tabs */}
      <div className="container mx-auto px-4 py-6">
        <div className="flex gap-2 p-1 bg-secondary/50 rounded-xl">
          {['overview', 'applications', 'saved', 'interviews'].map((tab) => (
            <Button
              key={tab}
              variant={activeTab === tab ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setActiveTab(tab)}
              className="rounded-lg capitalize"
            >
              {tab}
            </Button>
          ))}
        </div>
      </div>

      <main className="container mx-auto px-4 pb-8">
        {activeTab === 'overview' && (
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Profile Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="lg:col-span-1"
            >
              <div className="glass-card rounded-3xl p-6 text-center">
                <Avatar className="w-24 h-24 mx-auto mb-4 border-4 border-primary/20">
                  <AvatarImage src={user.avatar} alt={user.full_name} />
                  <AvatarFallback className="bg-primary text-primary-foreground text-2xl font-bold">
                    {user.full_name?.split(' ').map(n => n[0]).join('')}
                  </AvatarFallback>
                </Avatar>

                <h2 className="text-xl font-display font-bold text-foreground mb-1">
                  {user.full_name}
                </h2>
                <p className="text-muted-foreground mb-4">@{user.username}</p>

                <div className="space-y-3 text-left">
                  <div className="flex items-center gap-3 text-sm">
                    <div className="p-2 rounded-lg bg-secondary">
                      <Briefcase className="w-4 h-4 text-primary" />
                    </div>
                    <span className="text-foreground">{user.job}</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <div className="p-2 rounded-lg bg-secondary">
                      <MapPin className="w-4 h-4 text-primary" />
                    </div>
                    <span className="text-foreground">{user.country}</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <div className="p-2 rounded-lg bg-secondary">
                      <Mail className="w-4 h-4 text-primary" />
                    </div>
                    <span className="text-foreground">{user.email}</span>
                  </div>
                </div>

                <Button className="w-full mt-6 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground">
                  <User className="w-4 h-4 mr-2" />
                  Edit Profile
                </Button>
              </div>

              {/* Skills Section */}
              <div className="glass-card rounded-3xl p-6 mt-6">
                <h3 className="text-lg font-display font-bold text-foreground mb-4">Skills</h3>
                <div className="space-y-3">
                  {skills.map((skill, index) => (
                    <div key={skill.name}>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-foreground">{skill.name}</span>
                        <span className="text-muted-foreground">{skill.level}%</span>
                      </div>
                      <div className="w-full bg-secondary rounded-full h-2">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${skill.level}%` }}
                          transition={{ delay: 0.5 + index * 0.1, duration: 0.8 }}
                          className="bg-primary h-2 rounded-full"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>

            {/* Main Content */}
            <div className="lg:col-span-2 space-y-8">
              {/* Stats */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="grid grid-cols-2 md:grid-cols-4 gap-4"
              >
                {stats.map((stat, index) => (
                  <motion.div
                    key={stat.label}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.3 + index * 0.1 }}
                    className="glass-card rounded-2xl p-4 text-center hover:shadow-lg transition-shadow"
                  >
                    <stat.icon className={`w-8 h-8 mx-auto mb-2 ${stat.color}`} />
                    <p className="text-2xl font-bold text-foreground">{stat.value}</p>
                    <p className="text-xs text-muted-foreground">{stat.label}</p>
                    <p className="text-xs text-emerald-500 font-medium">{stat.change}</p>
                  </motion.div>
                ))}
              </motion.div>

              {/* Recent Applications */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="glass-card rounded-3xl p-6"
              >
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-display font-bold text-foreground">
                    Recent Applications
                  </h3>
                  <Button variant="outline" size="sm" className="gap-2">
                    <Filter className="w-4 h-4" />
                    Filter
                  </Button>
                </div>
                <div className="space-y-4">
                  {recentJobs.slice(0, 3).map((job, index) => (
                    <motion.div
                      key={job.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.5 + index * 0.1 }}
                      className="flex items-center gap-4 p-4 rounded-xl bg-secondary/50 hover:bg-secondary transition-colors cursor-pointer"
                    >
                      <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                        <span className="text-primary font-bold">{job.logo}</span>
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold text-foreground">{job.title}</h4>
                        <p className="text-sm text-muted-foreground">
                          {job.company} • {job.location}
                        </p>
                        <p className="text-sm text-primary font-medium">{job.salary}</p>
                      </div>
                      <div className="text-right">
                        <span className={`inline-block px-3 py-1 text-xs font-medium rounded-full ${
                          job.status === 'applied' ? 'bg-blue-10 text-blue-600' :
                          job.status === 'interview' ? 'bg-green-10 text-green-600' :
                          'bg-gray-10 text-gray-600'
                        }`}>
                          {job.status}
                        </span>
                        <p className="text-xs text-muted-foreground mt-1">{job.posted}</p>
                      </div>
                    </motion.div>
                  ))}
                </div>

                <Button
                  variant="outline"
                  className="w-full mt-4 rounded-xl"
                  onClick={() => setActiveTab('applications')}
                >
                  View All Applications
                  <ChevronRight className="w-4 h-4 ml-2" />
                </Button>
              </motion.div>

              {/* Upcoming Interviews */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                className="glass-card rounded-3xl p-6"
              >
                <h3 className="text-lg font-display font-bold text-foreground mb-4">
                  Upcoming Interviews
                </h3>
                <div className="space-y-4">
                  {upcomingInterviews.map((interview, index) => (
                    <motion.div
                      key={interview.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.7 + index * 0.1 }}
                      className="flex items-center gap-4 p-4 rounded-xl bg-secondary/50 border-l-4 border-primary"
                    >
                      <div className="p-3 rounded-xl bg-primary/10">
                        <Calendar className="w-6 h-6 text-primary" />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold text-foreground">{interview.position}</h4>
                        <p className="text-sm text-muted-foreground">
                          {interview.company} • {interview.type}
                        </p>
                        <div className="flex items-center gap-4 mt-1">
                          <span className="text-xs text-primary font-medium">
                            <Clock className="w-3 h-3 inline mr-1" />
                            {interview.date} at {interview.time}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            with {interview.interviewer}
                          </span>
                        </div>
                      </div>
                      <Button variant="outline" size="sm">
                        Join
                      </Button>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            </div>
          </div>
        )}

        {activeTab === 'applications' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card rounded-3xl p-6"
          >
            <h3 className="text-lg font-display font-bold text-foreground mb-6">
              All Applications
            </h3>
            <div className="space-y-4">
              {recentJobs.map((job, index) => (
                <motion.div
                  key={job.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-center gap-4 p-4 rounded-xl bg-secondary/50 hover:bg-secondary transition-colors cursor-pointer"
                >
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                    <span className="text-primary font-bold">{job.logo}</span>
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-foreground">{job.title}</h4>
                    <p className="text-sm text-muted-foreground">
                      {job.company} • {job.location}
                    </p>
                    <p className="text-sm text-primary font-medium">{job.salary}</p>
                  </div>
                  <div className="text-right">
                    <span className={`inline-block px-3 py-1 text-xs font-medium rounded-full ${
                      job.status === 'applied' ? 'bg-blue-10 text-blue-600' :
                      job.status === 'interview' ? 'bg-green-10 text-green-600' :
                      'bg-gray-10 text-gray-600'
                    }`}>
                      {job.status}
                    </span>
                    <p className="text-xs text-muted-foreground mt-1">{job.posted}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {activeTab === 'saved' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card rounded-3xl p-6"
          >
            <h3 className="text-lg font-display font-bold text-foreground mb-6">
              Saved Jobs
            </h3>
            <div className="space-y-4">
              {savedJobs.map((job, index) => (
                <motion.div
                  key={job.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-center gap-4 p-4 rounded-xl bg-secondary/50 hover:bg-secondary transition-colors cursor-pointer"
                >
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                    <Star className="w-6 h-6 text-primary" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-foreground">{job.title}</h4>
                    <p className="text-sm text-muted-foreground">
                      {job.company} • {job.location}
                    </p>
                    <div className="flex items-center gap-4 mt-1">
                      <span className="text-sm text-primary font-medium">{job.salary}</span>
                      <span className="text-xs text-emerald-500 font-medium">
                        <Target className="w-3 h-3 inline mr-1" />
                        {job.match} match
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="inline-block px-3 py-1 text-xs font-medium rounded-full bg-emerald-10 text-emerald-600">
                      {job.type}
                    </span>
                    <p className="text-xs text-muted-foreground mt-1">{job.posted}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {activeTab === 'interviews' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card rounded-3xl p-6"
          >
            <h3 className="text-lg font-display font-bold text-foreground mb-6">
              Interview Schedule
            </h3>
            <div className="space-y-4">
              {upcomingInterviews.map((interview, index) => (
                <motion.div
                  key={interview.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-center gap-4 p-4 rounded-xl bg-secondary/50 border-l-4 border-primary"
                >
                  <div className="p-3 rounded-xl bg-primary/10">
                    <Calendar className="w-6 h-6 text-primary" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-foreground">{interview.position}</h4>
                    <p className="text-sm text-muted-foreground">
                      {interview.company} • {interview.type}
                    </p>
                    <div className="flex items-center gap-4 mt-1">
                      <span className="text-xs text-primary font-medium">
                        <Clock className="w-3 h-3 inline mr-1" />
                        {interview.date} at {interview.time}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        with {interview.interviewer}
                      </span>
                    </div>
                  </div>
                  <Button variant="outline" size="sm">
                    Join
                  </Button>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </main>
    </div>
  );
};

export default Dashboard;
