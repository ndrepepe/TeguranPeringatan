import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      {
        global: {
          headers: { Authorization: req.headers.get('Authorization')! },
        },
      }
    );

    const { letterId, format } = await req.json();

    if (!letterId || !format) {
      return new Response(JSON.stringify({ error: 'letterId and format are required' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      });
    }

    // Fetch letter data
    const { data: letter, error: letterError } = await supabaseClient
      .from('letters')
      .select('*')
      .eq('id', letterId)
      .single();

    if (letterError) {
      console.error('Error fetching letter:', letterError);
      return new Response(JSON.stringify({ error: 'Failed to fetch letter data' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      });
    }

    // Fetch template data
    const { data: template, error: templateError } = await supabaseClient
      .from('letter_templates')
      .select('template_html')
      .eq('letter_type', letter.letter_type)
      .single();

    if (templateError) {
      console.error('Error fetching template:', templateError);
      return new Response(JSON.stringify({ error: 'Failed to fetch template data' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      });
    }

    // --- Placeholder for actual document generation logic ---
    // In a real scenario, you would use a library here (e.g., docx for Word, pdf-lib for PDF)
    // to combine `letter` data with `template.template_html` and generate the file.
    // For now, we'll return a dummy URL.
    const dummyFileUrl = `https://example.com/generated-document-${letterId}.${format}`;
    // ---------------------------------------------------------

    return new Response(JSON.stringify({ success: true, fileUrl: dummyFileUrl, message: `Document generated successfully for letter ${letterId} in ${format} format.` }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });

  } catch (error) {
    console.error('Unhandled error:', error);
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500,
    });
  }
});