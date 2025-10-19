import { supabase } from '../lib/supabase';
import CryptoJS from 'crypto-js';

/**
 * CM Poll Service
 * Handles all operations related to the CM candidate poll
 */

// Hash mobile number for privacy
const hashMobileNumber = (mobileNumber) => {
  return CryptoJS.SHA256(mobileNumber).toString();
};

// Generate random 6-digit OTP
const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

/**
 * Send OTP via SMS service
 * This function integrates with your chosen SMS provider
 */
const sendOTPViaSMS = async (mobileNumber, otpCode) => {
  // Get SMS service configuration from environment variables
  const SMS_SERVICE = import.meta.env.VITE_SMS_SERVICE || 'console'; // '2factor', 'msg91', 'twilio', 'fast2sms', 'console'
  
  switch (SMS_SERVICE) {
    case '2factor':
      return await sendVia2Factor(mobileNumber, otpCode);
    
    case 'msg91':
      return await sendViaMSG91(mobileNumber, otpCode);
    
    case 'twilio':
      return await sendViaTwilio(mobileNumber, otpCode);
    
    case 'fast2sms':
      return await sendViaFast2SMS(mobileNumber, otpCode);
    
    case 'console':
    default:
      // For testing: Just log to console
      console.log(`📱 OTP for ${mobileNumber}: ${otpCode}`);
      console.log('⚠️ SMS_SERVICE is set to "console" - OTP not sent via SMS');
      return Promise.resolve();
  }
};

/**
 * 2Factor SMS Integration (Indian SMS Service)
 * Uses Supabase Edge Function to avoid CORS
 * 10 FREE SMS included!
 */
const sendVia2Factor = async (mobileNumber, otpCode) => {
  try {
    // Get Supabase project URL
    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
    const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

    if (!supabaseUrl || !supabaseKey) {
      throw new Error('Supabase configuration missing');
    }

    // Call Supabase Edge Function
    const edgeFunctionUrl = `${supabaseUrl}/functions/v1/send-otp-2factor`;
    
    console.log('📤 Sending OTP via 2Factor Edge Function...');
    
    const response = await fetch(edgeFunctionUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${supabaseKey}`
      },
      body: JSON.stringify({
        mobile: mobileNumber,
        otp: otpCode
      })
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || 'Failed to send OTP via 2Factor');
    }

    if (result.success) {
      console.log('✅ 2Factor SMS sent successfully!');
      console.log('📱 Session ID:', result.sessionId);
      return result;
    } else {
      throw new Error(result.error || 'Failed to send OTP');
    }

  } catch (error) {
    console.error('❌ 2Factor SMS Error:', error);
    throw error;
  }
};

/**
 * MSG91 SMS Integration (Popular in India)
 * Uses Supabase Edge Function to avoid CORS issues
 */
const sendViaMSG91 = async (mobileNumber, otpCode) => {
  try {
    // Get Supabase project URL
    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
    const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

    if (!supabaseUrl || !supabaseKey) {
      throw new Error('Supabase configuration missing');
    }

    // Call Supabase Edge Function
    const edgeFunctionUrl = `${supabaseUrl}/functions/v1/send-otp`;
    
    const response = await fetch(edgeFunctionUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${supabaseKey}`
      },
      body: JSON.stringify({
        mobileNumber: mobileNumber,
        otpCode: otpCode
      })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to send OTP');
    }

    return await response.json();
  } catch (error) {
    console.error('MSG91 SMS Error:', error);
    throw error;
  }
};

/**
 * Twilio SMS Integration (International)
 */
const sendViaTwilio = async (mobileNumber, otpCode) => {
  const accountSid = import.meta.env.VITE_TWILIO_ACCOUNT_SID;
  const authToken = import.meta.env.VITE_TWILIO_AUTH_TOKEN;
  const fromNumber = import.meta.env.VITE_TWILIO_PHONE_NUMBER;

  if (!accountSid || !authToken || !fromNumber) {
    throw new Error('Twilio credentials not configured');
  }

  try {
    const response = await fetch(
      `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`,
      {
        method: 'POST',
        headers: {
          'Authorization': 'Basic ' + btoa(`${accountSid}:${authToken}`),
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          To: `+91${mobileNumber}`,
          From: fromNumber,
          Body: `Your TN Election Poll OTP is: ${otpCode}. Valid for 10 minutes. Do not share this code.`
        })
      }
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(`Twilio Error: ${error.message}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Twilio SMS Error:', error);
    throw error;
  }
};

/**
 * Fast2SMS Integration (Indian SMS Service)
 * Uses Supabase Edge Function to avoid CORS
 */
const sendViaFast2SMS = async (mobileNumber, otpCode) => {
  try {
    // Get Supabase project URL
    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
    const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

    if (!supabaseUrl || !supabaseKey) {
      throw new Error('Supabase configuration missing');
    }

    // Call Supabase Edge Function
    const edgeFunctionUrl = `${supabaseUrl}/functions/v1/send-otp-fast2sms`;
    
    const response = await fetch(edgeFunctionUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${supabaseKey}`
      },
      body: JSON.stringify({
        mobileNumber: mobileNumber,
        otpCode: otpCode
      })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to send OTP');
    }

    const result = await response.json();
    console.log('✅ Fast2SMS Response:', result);
    return result;

  } catch (error) {
    console.error('❌ Fast2SMS Error:', error);
    throw error;
  }
};

/**
 * Request OTP for mobile number
 */
export const requestOTP = async (mobileNumber) => {
  try {
    // Clean mobile number
    const cleanNumber = mobileNumber.replace(/\s+/g, '');
    
    // Validate mobile number format (Indian mobile numbers)
    if (!/^[6-9]\d{9}$/.test(cleanNumber)) {
      throw new Error('Invalid mobile number format');
    }

    // Check if user has already voted
    const mobileHash = hashMobileNumber(cleanNumber);
    const { data: existingVote, error: checkError } = await supabase
      .from('cm_poll_votes')
      .select('id')
      .eq('mobile_hash', mobileHash)
      .maybeSingle();

    // If error and it's not "no rows found", throw it
    if (checkError && checkError.code !== 'PGRST116') {
      console.error('Error checking existing vote:', checkError);
      throw checkError;
    }

    if (existingVote) {
      throw new Error('ALREADY_VOTED');
    }

    // Generate OTP
    const otpCode = generateOTP();
    const expiresAt = new Date();
    expiresAt.setMinutes(expiresAt.getMinutes() + 10); // OTP valid for 10 minutes

    // Store OTP in database
    const { data, error } = await supabase
      .from('cm_poll_otp')
      .insert({
        mobile_number: cleanNumber,
        otp_code: otpCode,
        expires_at: expiresAt.toISOString(),
        is_verified: false,
        attempts: 0
      })
      .select()
      .single();

    if (error) {
      console.error('Error inserting OTP:', error);
      throw new Error(`Failed to generate OTP: ${error.message}`);
    }

    // Send OTP via SMS service
    try {
      await sendOTPViaSMS(cleanNumber, otpCode);
    } catch (smsError) {
      console.error('Failed to send SMS:', smsError);
      // Delete the OTP record since SMS failed
      await supabase.from('cm_poll_otp').delete().eq('id', data.id);
      throw new Error('Failed to send OTP. Please try again.');
    }

    // Return success
    return {
      success: true,
      message: 'OTP sent successfully',
      otpId: data.id
    };
  } catch (error) {
    console.error('Error requesting OTP:', error);
    throw error;
  }
};

/**
 * Verify OTP
 */
export const verifyOTP = async (mobileNumber, otpCode) => {
  try {
    const cleanNumber = mobileNumber.replace(/\s+/g, '');

    // Find the OTP record
    const { data: otpRecord, error: fetchError } = await supabase
      .from('cm_poll_otp')
      .select('*')
      .eq('mobile_number', cleanNumber)
      .eq('otp_code', otpCode)
      .eq('is_verified', false)
      .gt('expires_at', new Date().toISOString())
      .order('created_at', { ascending: false })
      .limit(1)
      .single();

    if (fetchError || !otpRecord) {
      throw new Error('Invalid or expired OTP');
    }

    // Check attempts
    if (otpRecord.attempts >= 3) {
      throw new Error('Too many attempts. Please request a new OTP');
    }

    // Update OTP as verified
    const { error: updateError } = await supabase
      .from('cm_poll_otp')
      .update({ is_verified: true })
      .eq('id', otpRecord.id);

    if (updateError) throw updateError;

    return {
      success: true,
      message: 'OTP verified successfully',
      sessionToken: otpRecord.id // Use this to authorize voting
    };
  } catch (error) {
    console.error('Error verifying OTP:', error);
    throw error;
  }
};

/**
 * Submit vote for a candidate
 */
export const submitVote = async (sessionToken, candidateId, mobileNumber) => {
  try {
    const cleanNumber = mobileNumber.replace(/\s+/g, '');
    const mobileHash = hashMobileNumber(cleanNumber);

    // Verify session token
    const { data: otpRecord, error: otpError } = await supabase
      .from('cm_poll_otp')
      .select('*')
      .eq('id', sessionToken)
      .eq('mobile_number', cleanNumber)
      .eq('is_verified', true)
      .single();

    if (otpError || !otpRecord) {
      throw new Error('Invalid session. Please verify OTP again');
    }

    // Check if already voted (double-check)
    const { data: existingVote } = await supabase
      .from('cm_poll_votes')
      .select('id')
      .eq('mobile_hash', mobileHash)
      .single();

    if (existingVote) {
      throw new Error('ALREADY_VOTED');
    }

    // Submit vote
    const { data, error } = await supabase
      .from('cm_poll_votes')
      .insert({
        candidate_id: candidateId,
        mobile_number: cleanNumber,
        mobile_hash: mobileHash
      })
      .select()
      .single();

    if (error) throw error;

    return {
      success: true,
      message: 'Vote submitted successfully',
      voteId: data.id
    };
  } catch (error) {
    console.error('Error submitting vote:', error);
    throw error;
  }
};

/**
 * Get all CM candidates
 */
export const getCMCandidates = async () => {
  try {
    const { data, error } = await supabase
      .from('cm_candidates')
      .select('*')
      .order('display_order', { ascending: true });

    if (error) throw error;

    return data || [];
  } catch (error) {
    console.error('Error fetching candidates:', error);
    throw error;
  }
};

/**
 * Get featured candidates (top 4)
 */
export const getFeaturedCandidates = async () => {
  try {
    const { data, error } = await supabase
      .from('cm_candidates')
      .select('*')
      .eq('is_featured', true)
      .order('display_order', { ascending: true });

    if (error) throw error;

    return data || [];
  } catch (error) {
    console.error('Error fetching featured candidates:', error);
    throw error;
  }
};

/**
 * Get other candidates (non-featured)
 */
export const getOtherCandidates = async () => {
  try {
    const { data, error } = await supabase
      .from('cm_candidates')
      .select('*')
      .eq('is_featured', false)
      .order('display_order', { ascending: true });

    if (error) throw error;

    return data || [];
  } catch (error) {
    console.error('Error fetching other candidates:', error);
    throw error;
  }
};

/**
 * Get poll results (real-time)
 */
export const getPollResults = async () => {
  try {
    const { data, error } = await supabase
      .rpc('get_cm_poll_results');

    if (error) throw error;

    return data || [];
  } catch (error) {
    console.error('Error fetching poll results:', error);
    throw error;
  }
};

/**
 * Subscribe to real-time poll results
 */
export const subscribeToPollResults = (callback) => {
  const subscription = supabase
    .channel('cm_poll_votes_changes')
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'cm_poll_votes'
      },
      async () => {
        // Fetch updated results when votes change
        const results = await getPollResults();
        callback(results);
      }
    )
    .subscribe();

  return subscription;
};

/**
 * Check if mobile number has already voted
 */
export const checkIfVoted = async (mobileNumber) => {
  try {
    const cleanNumber = mobileNumber.replace(/\s+/g, '');
    const mobileHash = hashMobileNumber(cleanNumber);

    const { data, error } = await supabase
      .from('cm_poll_votes')
      .select('id, voted_at')
      .eq('mobile_hash', mobileHash)
      .maybeSingle();

    if (error && error.code !== 'PGRST116') { // PGRST116 = no rows found
      console.error('Error checking vote status:', error);
      throw error;
    }

    return {
      hasVoted: !!data,
      votedAt: data?.voted_at
    };
  } catch (error) {
    console.error('Error checking vote status:', error);
    return { hasVoted: false };
  }
};
