// Supabase Edge Function to Send OTP via Fast2SMS
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { mobileNumber, otpCode } = await req.json()

    if (!mobileNumber || !otpCode) {
      throw new Error('Mobile number and OTP are required')
    }

    // Get Fast2SMS credentials from environment
    const FAST2SMS_API_KEY = Deno.env.get('FAST2SMS_API_KEY')
    const FAST2SMS_ROUTE = Deno.env.get('FAST2SMS_ROUTE') || 'otp'
    const FAST2SMS_SENDER_ID = Deno.env.get('FAST2SMS_SENDER_ID') || 'FSTSMS'

    if (!FAST2SMS_API_KEY) {
      throw new Error('Fast2SMS API key not configured')
    }

    // Format mobile number (remove +91 if present)
    const cleanMobile = mobileNumber.replace(/^\+?91/, '')

    // Prepare message
    const message = `Your TN Election Poll OTP is ${otpCode}. Valid for 10 minutes. Do not share this code.`

    // Fast2SMS API URL - Using simple SMS API (works without verification)
    const url = new URL('https://www.fast2sms.com/dev/bulkV2')
    url.searchParams.append('authorization', FAST2SMS_API_KEY)
    url.searchParams.append('message', message)
    url.searchParams.append('language', 'english')
    url.searchParams.append('route', 'q') // 'q' = Quick SMS (works immediately)
    url.searchParams.append('numbers', cleanMobile)

    console.log('Sending SMS to:', cleanMobile)

    // Send SMS via Fast2SMS
    const response = await fetch(url.toString(), {
      method: 'GET',
      headers: {
        'cache-control': 'no-cache'
      }
    })

    const result = await response.json()

    console.log('Fast2SMS Response:', result)

    // Check response
    if (!result.return || result.return === false) {
      throw new Error(`Fast2SMS Error: ${result.message || 'Failed to send OTP'}`)
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'OTP sent successfully',
        data: result 
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200 
      }
    )

  } catch (error) {
    console.error('Fast2SMS Error:', error)
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error.message 
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400 
      }
    )
  }
})
