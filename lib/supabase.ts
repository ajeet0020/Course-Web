import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

// Client-side / public Supabase client
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Server-side / admin Supabase client (only use this in API routes or Server Actions)
export const supabaseAdmin = supabaseServiceKey 
  ? createClient(supabaseUrl, supabaseServiceKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      }
    })
  : supabase;

/**
 * Ensures that a Supabase storage bucket exists and is public.
 * Automatically runs on backend actions to ensure storage is ready.
 */
export async function ensureBucketExists(bucketName: string = 'lms-assets') {
  if (!supabaseServiceKey) {
    console.warn('Supabase service role key not available, skipping bucket check.');
    return;
  }
  
  try {
    const { data: buckets, error: listError } = await supabaseAdmin.storage.listBuckets();
    
    if (listError) {
      console.error('Error listing buckets:', listError);
      return;
    }

    const bucketExists = buckets.some((b) => b.name === bucketName);

    if (!bucketExists) {
      console.log(`Bucket "${bucketName}" not found. Creating it...`);
      const { error: createError } = await supabaseAdmin.storage.createBucket(bucketName, {
        public: true,
        allowedMimeTypes: ['image/*', 'video/*', 'application/pdf'],
        fileSizeLimit: 104857600, // 100MB
      });

      if (createError) {
        console.error(`Error creating bucket "${bucketName}":`, createError);
      } else {
        console.log(`Bucket "${bucketName}" created successfully and set to public.`);
      }
    }
  } catch (err) {
    console.error('Unexpected error in ensureBucketExists:', err);
  }
}
