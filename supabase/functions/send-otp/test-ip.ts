// Temporary file to check Edge Function's outgoing IP
// Deploy this, call it, then check the response

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'

serve(async (req) => {
  // Check what IP MSG91 sees from this Edge Function
  try {
    const response = await fetch('https://api.ipify.org?format=json')
    const data = await response.json()
    
    return new Response(
      JSON.stringify({
        edgeFunctionIP: data.ip,
        message: 'Whitelist this IP in MSG91 Dashboard'
      }),
      {
        headers: { 'Content-Type': 'application/json' },
        status: 200
      }
    )
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500 }
    )
  }
})
