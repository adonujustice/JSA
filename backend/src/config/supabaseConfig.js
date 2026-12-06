import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";


// loads envieonment variables
dotenv.config();

// get supabase credentials
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_PUBLISHABLE_KEY;

// checks if credentials are  present in the environment variables, if not throw an error
if (!supabaseUrl || !supabaseKey) {
    throw new Error("Supabase environment variables are missing.");
};

// connect to supabase using the credentials and export the supabase client for use in other parts of the application
export const supabase = createClient(supabaseUrl, supabaseKey);

// Authentication client
export function createAuthClient() {
    return createClient(
        supabaseUrl,
        supabaseKey,
        {
            auth: {
                persistSession: false, // prevent it from saving  login sessions in locally on the backend
                autoRefreshToken: false, // prevent it from automatically refreshing the token when it expires
                detectSessionInUrl: false // disable it from detecting the session in the URL, which is not needed in a backend environment
            }
        }
    );
}