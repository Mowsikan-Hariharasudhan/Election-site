import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase, isSupabaseAvailable } from '../lib/supabase';

const AuthContext = createContext({})

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [userProfile, setUserProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [authError, setAuthError] = useState('')

  const fetchUserProfile = async (userId) => {
    if (!userId || !isSupabaseAvailable) {
      console.warn('fetchUserProfile: Supabase not available or no userId');
      return;
    }

    try {
      const { data, error } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) {
        console.error('Profile fetch error:', error);
        return;
      }
      
      if (data) {
        setUserProfile(data);
        console.log('User profile fetched successfully:', data);
      }
    } catch (error) {
      console.error('Profile fetch failed:', error);
    }
  };

  useEffect(() => {
    // Skip auth initialization if Supabase is not available
    if (!isSupabaseAvailable) {
      console.log('Supabase not available - running in offline mode');
      setLoading(false);
      return;
    }

    // Get initial session - Use Promise chain
    supabase?.auth?.getSession()?.then(({ data: { session } }) => {
        if (session?.user) {
          setUser(session?.user)
          fetchUserProfile(session?.user?.id)
        }
        setLoading(false)
      })?.catch((error) => {
        if (error?.message?.includes('Failed to fetch') || 
            error?.message?.includes('AuthRetryableFetchError') ||
            error?.message?.includes('ERR_NAME_NOT_RESOLVED')) {
          setAuthError('Cannot connect to authentication service. Running in offline mode.');
          console.warn('Auth service unavailable:', error.message);
        } else {
          setAuthError('Failed to initialize authentication');
          console.error('Auth initialization error:', error);
        }
        setLoading(false)
      })

    // Listen for auth changes - NEVER ASYNC callback
    const { data: { subscription } } = supabase?.auth?.onAuthStateChange(
      (event, session) => {
        if (session?.user) {
          setUser(session?.user)
          fetchUserProfile(session?.user?.id)  // Fire-and-forget, NO AWAIT
        } else {
          setUser(null)
          setUserProfile(null)
        }
        setLoading(false)
      }
    )

    return () => subscription?.unsubscribe()
  }, [])

  const testSupabaseConnection = async () => {
    try {
      const { data, error } = await supabase?.auth?.getSession();
      if (error) {
        console.error('Supabase connection test failed:', error);
        return { success: false, error: error.message };
      }
      return { success: true, data };
    } catch (error) {
      console.error('Supabase connection test error:', error);
      return { success: false, error: error.message };
    }
  }

  const signIn = async (email, password) => {
    try {
      setAuthError('')
      
      // Check if Supabase is available
      if (!isSupabaseAvailable) {
        const errorMsg = 'Authentication service is unavailable. Running in offline mode.';
        setAuthError(errorMsg);
        return { success: false, error: errorMsg };
      }

      // Validate inputs before making request
      if (!email || !password) {
        const errorMsg = 'Email and password are required';
        setAuthError(errorMsg);
        return { success: false, error: errorMsg };
      }

      if (!/\S+@\S+\.\S+/.test(email)) {
        const errorMsg = 'Please enter a valid email address';
        setAuthError(errorMsg);
        return { success: false, error: errorMsg };
      }

      console.log('Attempting sign in for:', email);
      
      const { data, error } = await supabase?.auth?.signInWithPassword({
        email: email.trim(),
        password
      })
      
      if (error) {
        console.error('Supabase auth error:', error);
        
        // Handle specific error cases
        let errorMessage = error?.message;
        
        if (error?.message?.includes('Invalid login credentials')) {
          errorMessage = 'Invalid email or password. Please check your credentials and try again.';
        } else if (error?.message?.includes('Email not confirmed')) {
          errorMessage = 'Please check your email and click the confirmation link before signing in.';
        } else if (error?.message?.includes('Too many requests')) {
          errorMessage = 'Too many login attempts. Please wait a few minutes before trying again.';
        } else if (error?.message?.includes('Failed to fetch') || 
                  error?.message?.includes('AuthRetryableFetchError') ||
                  error?.message?.includes('ERR_NAME_NOT_RESOLVED')) {
          errorMessage = 'Cannot connect to authentication service. The service may be temporarily unavailable.';
        }
        
        setAuthError(errorMessage);
        return { success: false, error: errorMessage };
      }
      
      console.log('Sign in successful:', data?.user?.email);
      return { success: true, data }
    } catch (error) {
      console.error('Sign in error:', error);
      
      let errorMessage = 'Sign in failed. Please try again.';
      
      if (error?.message?.includes('Failed to fetch') || 
          error?.message?.includes('AuthRetryableFetchError')) {
        errorMessage = 'Cannot connect to authentication service. Your Supabase project may be paused or inactive. Please check your Supabase dashboard and resume your project if needed.';
      }
      
      setAuthError(errorMessage);
      return { success: false, error: errorMessage }
    }
  }

  const signUp = async (email, password, fullName) => {
    try {
      setAuthError('')
      
      // Validate inputs before making request
      if (!email || !password) {
        const errorMsg = 'Email and password are required';
        setAuthError(errorMsg);
        return { success: false, error: errorMsg };
      }

      if (!/\S+@\S+\.\S+/.test(email)) {
        const errorMsg = 'Please enter a valid email address';
        setAuthError(errorMsg);
        return { success: false, error: errorMsg };
      }

      if (password.length < 6) {
        const errorMsg = 'Password must be at least 6 characters long';
        setAuthError(errorMsg);
        return { success: false, error: errorMsg };
      }

      console.log('Attempting sign up for:', email);
      
      const { data, error } = await supabase?.auth?.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            full_name: fullName || email?.split('@')?.[0],
            role: 'viewer'
          }
        }
      })
      
      if (error) {
        console.error('Supabase signup error:', error);
        
        // Handle specific error cases
        let errorMessage = error?.message;
        
        if (error?.message?.includes('User already registered')) {
          errorMessage = 'An account with this email already exists. Please try signing in instead.';
        } else if (error?.message?.includes('Password should be at least')) {
          errorMessage = 'Password is too weak. Please choose a stronger password.';
        } else if (error?.message?.includes('Unable to validate email address')) {
          errorMessage = 'Please enter a valid email address.';
        } else if (error?.message?.includes('Signup is disabled')) {
          errorMessage = 'New user registration is currently disabled. Please contact support.';
        } else if (error?.message?.includes('Failed to fetch') || 
                  error?.message?.includes('AuthRetryableFetchError')) {
          errorMessage = 'Cannot connect to authentication service. Your Supabase project may be paused or inactive. Please check your Supabase dashboard and resume your project if needed.';
        }
        
        setAuthError(errorMessage);
        return { success: false, error: errorMessage };
      }
      
      // Create user profile in the database
      if (data?.user) {
        try {
          const { error: profileError } = await supabase
            .from('user_profiles')
            .insert({
              id: data.user.id,
              email: data.user.email,
              full_name: fullName || data.user.email?.split('@')?.[0] || 'User',
              role: 'viewer'
            });
          
          if (profileError) {
            console.error('Failed to create user profile:', profileError);
            // Don't fail the signup if profile creation fails
          } else {
            console.log('User profile created successfully');
          }
        } catch (profileError) {
          console.error('Profile creation error:', profileError);
        }
      }
      
      console.log('Sign up successful:', data?.user?.email);
      return { success: true, data }
    } catch (error) {
      console.error('Sign up error:', error);
      
      let errorMessage = 'Sign up failed. Please try again.';
      
      if (error?.message?.includes('Failed to fetch') || 
          error?.message?.includes('AuthRetryableFetchError')) {
        errorMessage = 'Cannot connect to authentication service. Your Supabase project may be paused or inactive. Please check your Supabase dashboard and resume your project if needed.';
      }
      
      setAuthError(errorMessage);
      return { success: false, error: errorMessage }
    }
  }

  const signOut = async () => {
    try {
      setAuthError('')
      const { error } = await supabase?.auth?.signOut()
      
      if (error) {
        setAuthError(error?.message)
        return { success: false, error: error?.message };
      }
      
      setUser(null)
      setUserProfile(null)
      return { success: true }
    } catch (error) {
      setAuthError('Sign out failed. Please try again.');
      console.error('Sign out error:', error);
      return { success: false, error: 'Sign out failed' }
    }
  }

  const updateProfile = async (updates) => {
    try {
      if (!user) return { success: false, error: 'No user logged in' }
      
      setAuthError('')
      const { data, error } = await supabase?.from('user_profiles')?.update(updates)?.eq('id', user?.id)?.select()?.single()
      
      if (error) {
        setAuthError(error?.message)
        return { success: false, error: error?.message };
      }
      
      setUserProfile(data)
      return { success: true, data }
    } catch (error) {
      setAuthError('Profile update failed. Please try again.');
      console.error('Profile update error:', error);
      return { success: false, error: 'Profile update failed' }
    }
  }

  const resetPassword = async (email) => {
    try {
      setAuthError('')
      const { error } = await supabase?.auth?.resetPasswordForEmail(email, {
        redirectTo: `${window.location?.origin}/reset-password`
      })
      
      if (error) {
        setAuthError(error?.message)
        return { success: false, error: error?.message };
      }
      
      return { success: true }
    } catch (error) {
      if (error?.message?.includes('Failed to fetch') || 
          error?.message?.includes('AuthRetryableFetchError')) {
        setAuthError('Cannot connect to authentication service. Your Supabase project may be paused or inactive. Please check your Supabase dashboard and resume your project if needed.');
      } else {
        setAuthError('Password reset failed. Please try again.');
        console.error('Password reset error:', error);
      }
      return { success: false, error: authError }
    }
  }

  const value = {
    user,
    userProfile,
    loading,
    authError,
    signIn,
    signUp,
    signOut,
    updateProfile,
    resetPassword,
    testSupabaseConnection,
    clearError: () => setAuthError('')
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}