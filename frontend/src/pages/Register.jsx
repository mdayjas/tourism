import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { EyeIcon, EyeSlashIcon, GlobeAltIcon, CheckCircleIcon } from '@heroicons/react/24/outline';
import { useAuth } from '../hooks/useAuth';
import Button from '../components/common/Button';
import toast from 'react-hot-toast';

const Register = () => {
  const navigate = useNavigate();
  const { register: registerUser, registerOperator } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [registrationSuccess, setRegistrationSuccess] = useState(null);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors }
  } = useForm({
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
      phone: '',
      city: '',
      state: '',
      role: 'user',
      businessName: ''
    }
  });

  const password = watch('password');
  const selectedRole = watch('role');

  const onSubmit = async (data) => {
    setLoading(true);
    
    let result;
    
    if (data.role === 'operator') {
      // Operator registration - requires admin approval
      result = await registerOperator({
        name: data.name,
        email: data.email,
        password: data.password,
        phone: data.phone,
        address: {
          city: data.city,
          state: data.state
        },
        businessName: data.businessName
      });
    } else {
      // Regular user registration
      result = await registerUser({
        name: data.name,
        email: data.email,
        password: data.password,
        phone: data.phone,
        address: {
          city: data.city,
          state: data.state
        }
      });
    }
    
    setLoading(false);

    if (result.success) {
      setRegistrationSuccess({
        message: result.message,
        requiresApproval: result.requiresApproval || false,
        role: data.role
      });
      
      // Show success toast
      toast.success(result.message);
      
      // Redirect to login after 3 seconds
      setTimeout(() => {
        navigate('/login', { 
          state: { 
            message: result.message,
            fromRegistration: true,
            requiresApproval: result.requiresApproval
          } 
        });
      }, 3000);
    }
  };

  // Show success message after registration
  if (registrationSuccess) {
    return (
      <div className="min-h-[calc(100vh-80px)] flex items-center justify-center px-4">
        <div className="max-w-md w-full text-center">
          <div className={`w-20 h-20 mx-auto rounded-full flex items-center justify-center mb-6 ${
            registrationSuccess.requiresApproval 
              ? 'bg-amber-100' 
              : 'bg-green-100'
          }`}>
            <CheckCircleIcon className={`w-10 h-10 ${
              registrationSuccess.requiresApproval 
                ? 'text-amber-600' 
                : 'text-green-600'
            }`} />
          </div>
          
          <h1 className="text-2xl font-display font-bold text-slate-900 mb-4">
            {registrationSuccess.requiresApproval 
              ? 'Registration Submitted!' 
              : 'Registration Successful!'}
          </h1>
          
          <p className="text-slate-600 mb-6">
            {registrationSuccess.message}
          </p>
          
          {registrationSuccess.requiresApproval && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6">
              <p className="text-amber-800 text-sm">
                <strong>Note:</strong> As an operator, your account requires admin approval before you can login. 
                You will be notified once your account is approved.
              </p>
            </div>
          )}
          
          <p className="text-slate-500 text-sm mb-4">
            Redirecting to login page...
          </p>
          
          <Link 
            to="/login" 
            className="text-primary-600 hover:text-primary-700 font-semibold"
          >
            Go to Login Now →
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-80px)] flex">
      {/* Left side - Image */}
      <div className="hidden lg:block lg:w-1/2 relative">
        <img
          src="https://images.unsplash.com/photo-1530789253388-582c481c54b0?w=1200"
          alt="Travel"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-accent-600/80 to-primary-600/80" />
        <div className="absolute inset-0 flex items-center justify-center p-12">
          <div className="text-center text-white">
            <h2 className="text-4xl font-display font-bold mb-4">
              Join the Adventure
            </h2>
            <p className="text-lg text-white/80 max-w-md">
              Create your account and unlock access to thousands of unique travel experiences
            </p>
          </div>
        </div>
      </div>

      {/* Right side - Form */}
      <div className="flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8 py-12">
        <div className="w-full max-w-md">
          {/* Logo */}
          <Link to="/" className="flex items-center justify-center space-x-2 mb-8">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center shadow-lg shadow-primary-500/25">
              <GlobeAltIcon className="w-7 h-7 text-white" />
            </div>
            <span className="text-2xl font-display font-bold bg-gradient-to-r from-primary-600 to-accent-600 bg-clip-text text-transparent">
              Wanderlust
            </span>
          </Link>

          <div className="text-center mb-8">
            <h1 className="text-3xl font-display font-bold text-slate-900 mb-2">
              Create your account
            </h1>
            <p className="text-slate-600">
              Start exploring the world today
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-slate-700 mb-2">
                Full name
              </label>
              <input
                id="name"
                type="text"
                autoComplete="name"
                {...register('name', {
                  required: 'Name is required',
                  minLength: {
                    value: 2,
                    message: 'Name must be at least 2 characters'
                  }
                })}
                className="input-field"
                placeholder="John Doe"
              />
              {errors.name && (
                <p className="text-red-500 text-sm mt-1">{errors.name.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-2">
                Email address
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                {...register('email', {
                  required: 'Email is required',
                  pattern: {
                    value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                    message: 'Invalid email address'
                  }
                })}
                className="input-field"
                placeholder="you@example.com"
              />
              {errors.email && (
                <p className="text-red-500 text-sm mt-1">{errors.email.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-slate-700 mb-2">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  {...register('password', {
                    required: 'Password is required',
                    minLength: {
                      value: 6,
                      message: 'Password must be at least 6 characters'
                    }
                  })}
                  className="input-field pr-12"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? (
                    <EyeSlashIcon className="w-5 h-5" />
                  ) : (
                    <EyeIcon className="w-5 h-5" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="text-red-500 text-sm mt-1">{errors.password.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-slate-700 mb-2">
                Confirm password
              </label>
              <input
                id="confirmPassword"
                type="password"
                autoComplete="new-password"
                {...register('confirmPassword', {
                  required: 'Please confirm your password',
                  validate: value => value === password || 'Passwords do not match'
                })}
                className="input-field"
                placeholder="••••••••"
              />
              {errors.confirmPassword && (
                <p className="text-red-500 text-sm mt-1">{errors.confirmPassword.message}</p>
              )}
            </div>

            {/* Phone Number */}
            <div>
              <label htmlFor="phone" className="block text-sm font-medium text-slate-700 mb-2">
                Phone Number <span className="text-red-500">*</span>
              </label>
              <input
                id="phone"
                type="tel"
                {...register('phone', {
                  required: 'Phone number is required',
                  pattern: {
                    value: /^[+]?[(]?[0-9]{3}[)]?[-\s.]?[0-9]{3}[-\s.]?[0-9]{4,6}$/,
                    message: 'Please enter a valid phone number'
                  }
                })}
                className="input-field"
                placeholder="+91 98765 43210"
              />
              {errors.phone && (
                <p className="text-red-500 text-sm mt-1">{errors.phone.message}</p>
              )}
            </div>

            {/* Address - City and State */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="city" className="block text-sm font-medium text-slate-700 mb-2">
                  City
                </label>
                <input
                  id="city"
                  type="text"
                  {...register('city')}
                  className="input-field"
                  placeholder="Mumbai"
                />
              </div>
              <div>
                <label htmlFor="state" className="block text-sm font-medium text-slate-700 mb-2">
                  State
                </label>
                <input
                  id="state"
                  type="text"
                  {...register('state')}
                  className="input-field"
                  placeholder="Maharashtra"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                I want to
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className={`flex items-center justify-center px-4 py-3 border rounded-xl cursor-pointer transition-all ${
                  watch('role') === 'user' 
                    ? 'border-primary-500 bg-primary-50 text-primary-700' 
                    : 'border-slate-200 hover:border-slate-300'
                }`}>
                  <input
                    type="radio"
                    value="user"
                    {...register('role')}
                    className="sr-only"
                  />
                  <span className="font-medium">Book Tours</span>
                </label>
                <label className={`flex items-center justify-center px-4 py-3 border rounded-xl cursor-pointer transition-all ${
                  watch('role') === 'operator' 
                    ? 'border-primary-500 bg-primary-50 text-primary-700' 
                    : 'border-slate-200 hover:border-slate-300'
                }`}>
                  <input
                    type="radio"
                    value="operator"
                    {...register('role')}
                    className="sr-only"
                  />
                  <span className="font-medium">Host Tours</span>
                </label>
              </div>
            </div>

            {/* Business Name - Only for operators */}
            {selectedRole === 'operator' && (
              <div>
                <label htmlFor="businessName" className="block text-sm font-medium text-slate-700 mb-2">
                  Business Name
                </label>
                <input
                  id="businessName"
                  type="text"
                  {...register('businessName', {
                    required: selectedRole === 'operator' ? 'Business name is required for operators' : false,
                    minLength: {
                      value: 2,
                      message: 'Business name must be at least 2 characters'
                    }
                  })}
                  className="input-field"
                  placeholder="Your Tour Company Name"
                />
                {errors.businessName && (
                  <p className="text-red-500 text-sm mt-1">{errors.businessName.message}</p>
                )}
                <p className="text-xs text-slate-500 mt-1">
                  Note: Operator accounts require admin approval before you can login.
                </p>
              </div>
            )}

            <div className="flex items-start">
              <input
                type="checkbox"
                id="terms"
                {...register('terms', { required: 'You must accept the terms' })}
                className="w-4 h-4 mt-1 text-primary-600 border-slate-300 rounded focus:ring-primary-500"
              />
              <label htmlFor="terms" className="ml-2 text-sm text-slate-600">
                I agree to the{' '}
                <a href="#" className="text-primary-600 hover:text-primary-700">Terms of Service</a>
                {' '}and{' '}
                <a href="#" className="text-primary-600 hover:text-primary-700">Privacy Policy</a>
              </label>
            </div>
            {errors.terms && (
              <p className="text-red-500 text-sm">{errors.terms.message}</p>
            )}

            <Button type="submit" className="w-full" loading={loading}>
              {selectedRole === 'operator' ? 'Submit for Approval' : 'Create account'}
            </Button>
          </form>

          <p className="mt-8 text-center text-sm text-slate-600">
            Already have an account?{' '}
            <Link to="/login" className="text-primary-600 hover:text-primary-700 font-semibold">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
