// @ts-ignore
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
// @ts-ignore
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0';
// @ts-ignore
import { format, parseISO } from "https://esm.sh/date-fns@2.30.0";
// @ts-ignore
import id from "https://esm.sh/date-fns@2.30.0/locale/id"; // Perbaikan: Mengubah dari named import menjadi default import

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const formatDate = (dateString: string) => {
  if (!dateString) return "";
  try {
    return format(parseISO(dateString), "d MMMM yyyy", { locale: id });
  } catch (error) {
    console.error("Error formatting date in Edge Function:", error);
    return dateString;
  }
};

// Variabel dummy untuk memaksa re-deployment yang lebih menyeluruh
const DEPLOYMENT_VERSION = "1.2"; 

serve(async (req) => {
  console.log(`Edge Function 'generate-document' received a request. Version: ${DEPLOYMENT_VERSION}`);
  if (req.method === 'OPTIONS') {
    console.log("Handling OPTIONS preflight request.");
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Initialize Supabase client for the Edge Function
    const supabaseClient = createClient(
      // @ts-ignore
      Deno.env.get('SUPABASE_URL') ?? '',
      // @ts-ignore
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      {
        global: {
          headers: { Authorization: req.headers.get('Authorization')! },
        },
      }
    );

    const { letterId, format: requestedFormat } = await req.json();

    if (!letterId || !requestedFormat) {
      return new Response(JSON.stringify({ error: 'letterId and format are required' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      });
    }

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

    let processedHtml = template?.template_html || "";

    const levelText = (letter.level || '').replace('Peringatan ', '').replace('Teguran ', '');
    const levelNumber = levelText.replace('I', '1').replace('II', '2').replace('III', '3');

    const placeholders = {
      "{{letterNumber}}": letter.letter_number || "",
      "{{employeeName}}": letter.employee_name || "",
      "{{employeeId}}": letter.employee_id || "",
      "{{position}}": letter.position || "",
      "{{department}}": letter.department || "",
      "{{level}}": levelText,
      "{{levelNumber}}": levelNumber,
      "{{reason}}": letter.reason || "",
      "{{dateIssued}}": formatDate(letter.date_issued),
      "{{validityPeriod}}": letter.validity_period || "",
      "{{endDate}}": formatDate(letter.end_date),
      "{{basis}}": letter.basis || "",
      "{{considerations}}": letter.considerations || "",
      "{{superiorName}}": letter.superior_name || "",
      "{{superiorPosition}}": letter.superior_position || "",
      "{{location}}": letter.location || "",
    };

    for (const [key, value] of Object.entries(placeholders)) {
      processedHtml = processedHtml.replace(new RegExp(key, "g"), value);
    }

    return new Response(JSON.stringify({ success: true, processedHtml: processedHtml, message: `Document content generated successfully for letter ${letterId}.` }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });

  } catch (error) {
    console.error('Unhandled error in Edge Function:', error);
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500,
    });
  }
});