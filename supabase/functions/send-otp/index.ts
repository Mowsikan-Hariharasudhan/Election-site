// Supabase Edge Function to Send OTP via MSG91
// Deploy this to Supabase Edge Functions

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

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
    const { mobileNumber, otpCode, testIP } = await req.json()

    // Test endpoint to get Edge Function's IP (for MSG91 whitelisting)
    if (testIP === true) {
      try {
        const ipResponse = await fetch('https://api.ipify.org?format=json')
        const ipData = await ipResponse.json()
        return new Response(
          JSON.stringify({ 
            success: true,
            edgeFunctionIP: ipData.ip,
            message: 'Whitelist this IP in MSG91 Dashboard → Settings → API Keys → IP Whitelisting'
          }),
          { 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 200 
          }
        )
      } catch (error) {
        return new Response(
          JSON.stringify({ success: false, error: 'Could not fetch IP' }),
          { 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 500 
          }
        )
      }
    }

    // Validate input
    if (!mobileNumber || !otpCode) {
      throw new Error('Missing required parameters')
    }

    // Get MSG91 credentials from environment variables
    const MSG91_AUTH_KEY = Deno.env.get('MSG91_AUTH_KEY')
    const MSG91_TEMPLATE_ID = Deno.env.get('MSG91_TEMPLATE_ID')
    const MSG91_SENDER_ID = Deno.env.get('MSG91_SENDER_ID') || 'TNELEC'

    if (!MSG91_AUTH_KEY || !MSG91_TEMPLATE_ID) {
      throw new Error('MSG91 credentials not configured')
    }

    // Format mobile number (remove +91 if present, MSG91 adds country code)
    const cleanMobile = mobileNumber.replace(/^\+?91/, '')
    
    // Send OTP via MSG91 SMS API
    const response = await fetch('https://control.msg91.com/api/v5/flow/', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'authkey': MSG91_AUTH_KEY
      },
      body: JSON.stringify({
        flow_id: MSG91_TEMPLATE_ID,
        sender: MSG91_SENDER_ID,
        mobiles: `91${cleanMobile}`,
        OTP: otpCode
      })
    })

    const result = await response.json()

    // Check MSG91 response
    if (!response.ok || result.type === 'error') {
      throw new Error(`MSG91 Error: ${result.message || 'Failed to send OTP'}`)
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
