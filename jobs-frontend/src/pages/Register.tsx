import React, { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { User, Mail, Lock, Briefcase, Globe, AtSign, Loader2, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import AuthLayout from '@/components/AuthLayout';
import CaptchaInput, { CaptchaInputRef } from '@/components/CaptchaInput';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

const Register: React.FC = () => {
  const navigate = useNavigate();
  const { register, isLoading } = useAuth();
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    fullName: '',
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    jobTitle: '',
    country: '',
    captchaInput: '',
    captchaId: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const captchaInputRef = useRef<CaptchaInputRef>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.fullName.trim()) newErrors.fullName = 'Full name is required';
    if (!formData.username.trim()) newErrors.username = 'Username is required';
    if (!formData.email.trim()) newErrors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Invalid email format';
    if (!formData.password) newErrors.password = 'Password is required';
    else if (formData.password.length < 6) newErrors.password = 'Password must be at least 6 characters';
    if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = 'Passwords do not match';
    if (!formData.jobTitle.trim()) newErrors.jobTitle = 'Job title is required';
    if (!formData.country.trim()) newErrors.country = 'Country is required';
    if (!formData.captchaInput.trim()) newErrors.captcha = 'Please complete the CAPTCHA';
    else if (formData.captchaInput.length !== 6) newErrors.captcha = 'CAPTCHA must be 6 characters';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validate()) return;

    try {
      await register({
        full_name: formData.fullName,
        username: formData.username,
        email: formData.email,
        password: formData.password,
        job: formData.jobTitle,
        country: formData.country,
        captcha_id: formData.captchaId,
        captcha_text: formData.captchaInput,
      });

      toast({
        title: 'Welcome to JobSearch!',
        description: 'Your account has been created successfully.',
      });

      navigate('/dashboard');
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Registration failed. Please try again.';
      
      // Refresh captcha on registration failure
      if (captchaInputRef.current) {
        captchaInputRef.current.refreshCaptcha();
      }
      
      // Clear captcha input
      setFormData(prev => ({ ...prev, captchaInput: '' }));
      
      toast({
        title: 'Registration failed',
        description: errorMessage,
        variant: 'destructive',
      });
    }
  };

  const inputVariants = {
    hidden: { opacity: 0, x: -20 },
    visible: (i: number) => ({
      opacity: 1,
      x: 0,
      transition: { delay: i * 0.1, duration: 0.4 },
    }),
  };

  return (
    <AuthLayout
      title="Create Account"
      subtitle="Join thousands of professionals finding their dream jobs"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <motion.div
          custom={0}
          variants={inputVariants}
          initial="hidden"
          animate="visible"
          className="relative"
        >
          <User className="absolute left-3 top-1/2 -translate-y-1/2 w-full h-5 text-muted-foreground" />
          <Input
            name="fullName"
            placeholder="Full Name"
            value={formData.fullName}
            onChange={handleChange}
            className="input-glass h-12 pl-11"
          />
          {errors.fullName && <p className="text-xs text-destructive mt-1">{errors.fullName}</p>}
        </motion.div>

        <motion.div
          custom={1}
          variants={inputVariants}
          initial="hidden"
          animate="visible"
          className="relative"
        >
          <AtSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <Input
            name="username"
            placeholder="Username"
            value={formData.username}
            onChange={handleChange}
            className="input-glass h-12 pl-11"
          />
          {errors.username && <p className="text-xs text-destructive mt-1">{errors.username}</p>}
        </motion.div>

        <motion.div
          custom={2}
          variants={inputVariants}
          initial="hidden"
          animate="visible"
          className="relative"
        >
          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <Input
            name="email"
            type="email"
            placeholder="Email Address"
            value={formData.email}
            onChange={handleChange}
            className="input-glass h-12 pl-11"
          />
          {errors.email && <p className="text-xs text-destructive mt-1">{errors.email}</p>}
        </motion.div>

        <motion.div
          custom={3}
          variants={inputVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-2 gap-3"
        >
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              name="password"
              type="password"
              placeholder="Password"
              value={formData.password}
              onChange={handleChange}
              className="input-glass h-12 pl-11"
            />
          </div>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              name="confirmPassword"
              type="password"
              placeholder="Confirm"
              value={formData.confirmPassword}
              onChange={handleChange}
              className="input-glass h-12 pl-11"
            />
          </div>
          {(errors.password || errors.confirmPassword) && (
            <p className="text-xs text-destructive col-span-2">
              {errors.password || errors.confirmPassword}
            </p>
          )}
        </motion.div>

        <motion.div
          custom={4}
          variants={inputVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-2 gap-3"
        >
          <div className="relative">
            <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              name="jobTitle"
              placeholder="Job Title"
              value={formData.jobTitle}
              onChange={handleChange}
              className="input-glass h-12 pl-11"
            />
          </div>
          <div className="relative">
            <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              name="country"
              placeholder="Country"
              value={formData.country}
              onChange={handleChange}
              className="input-glass h-12 pl-11"
            />
          </div>
          {(errors.jobTitle || errors.country) && (
            <p className="text-xs text-destructive col-span-2">
              {errors.jobTitle || errors.country}
            </p>
          )}
        </motion.div>

        <motion.div
          custom={5}
          variants={inputVariants}
          initial="hidden"
          animate="visible"
        >
          <CaptchaInput
            ref={captchaInputRef}
            value={formData.captchaInput}
            onChange={(value) => setFormData(prev => ({ ...prev, captchaInput: value }))}
            onCaptchaIdChange={(id) => setFormData(prev => ({ ...prev, captchaId: id }))}
            error={errors.captcha}
          />
        </motion.div>

        <motion.div
          custom={6}
          variants={inputVariants}
          initial="hidden"
          animate="visible"
        >
          <Button
            type="submit"
            disabled={isLoading}
            className="w-full h-12 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold rounded-xl btn-primary-glow transition-all hover:scale-[1.02]"
          >
            {isLoading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <>
                Create Account
                <ArrowRight className="w-5 h-5 ml-2" />
              </>
            )}
          </Button>
        </motion.div>

        <motion.p
          custom={7}
          variants={inputVariants}
          initial="hidden"
          animate="visible"
          className="text-center text-sm text-muted-foreground"
        >
          Already have an account?{' '}
          <Link to="/login" className="text-primary hover:underline font-medium">
            Sign in
          </Link>
        </motion.p>
      </form>
    </AuthLayout>
  );
};

export default Register;
