import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'

const TWOFACTOR_API_KEY = Deno.env.get('TWOFACTOR_API_KEY')

serve(async (req) => {
  // CORS headers
  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  }

  // Handle OPTIONS request for CORS
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    // Get request body
    const { mobile, otp } = await req.json()

    console.log('📱 Sending OTP via 2Factor:', { mobile, otp })

    if (!TWOFACTOR_API_KEY) {
      throw new Error('2Factor API Key not configured')
    }

    if (!mobile || !otp) {
      throw new Error('Mobile number and OTP are required')
    }

    // Format mobile number (remove +91 if present, 2Factor needs 10 digits)
    const formattedMobile = mobile.replace(/^\+91/, '').replace(/\D/g, '')

    if (formattedMobile.length !== 10) {
      throw new Error('Mobile number must be 10 digits')
    }

    // 2Factor API endpoint
    const apiUrl = `https://2factor.in/API/V1/${TWOFACTOR_API_KEY}/SMS/${formattedMobile}/${otp}`

    console.log('🔗 Calling 2Factor API:', apiUrl.replace(TWOFACTOR_API_KEY, '***'))

    // Call 2Factor API
    const response = await fetch(apiUrl, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    })

    const data = await response.json()

    console.log('📤 2Factor Response:', data)

    if (response.ok && data.Status === 'Success') {
      return new Response(
        JSON.stringify({ 
          success: true, 
          message: 'OTP sent successfully via 2Factor',
          details: data.Details,
          sessionId: data.Details
        }),
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 200 
        }
      )
    } else {
      throw new Error(data.Details || 'Failed to send OTP via 2Factor')
    }
  } catch (error) {
    console.error('❌ 2Factor Error:', error)
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error.message || 'Failed to send OTP'
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500 
      }
    )
  }
})
