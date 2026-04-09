import { createClient } from "@supabase/supabase-js";

// Use the explicit variables since we know the keys
const supabaseUrl = "https://cjzqlygmpdacjggtvels.supabase.co";
const supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNqenFseWdtcGRhY2pnZ3R2ZWxzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjgzNDIwOTMsImV4cCI6MjA4MzkxODA5M30.TD9OENPlJn9P2N_r3pdEGK246AQJol4COprOZeq4b90"; // Using standard anon key for simplicity

export const supabase = createClient(supabaseUrl, supabaseKey);
