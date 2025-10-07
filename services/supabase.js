import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";
dotenv.config(); // in case this file runs before index.js

console.log("SUPABASE_URL =>", process.env.SUPABASE_URL);
console.log("SUPABASE_KEY =>", process.env.SUPABASE_KEY ? "✅ Loaded" : "❌ Missing");

export const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_KEY
)