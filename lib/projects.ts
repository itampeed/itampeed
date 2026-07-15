import { createClient } from "@supabase/supabase-js";
import { fallbackProjects, type Project } from "@/app/data";

/**
 * Fetches portfolio projects from Supabase.
 *
 * Expects a `projects` table (see README for the SQL) and these env vars
 * in .env.local:
 *   NEXT_PUBLIC_SUPABASE_URL
 *   NEXT_PUBLIC_SUPABASE_ANON_KEY
 *
 * Until Supabase is configured, sample projects are shown instead.
 */
export async function getProjects(): Promise<{
  projects: Project[];
  live: boolean;
}> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    return { projects: fallbackProjects, live: false };
  }

  try {
    const supabase = createClient(url, key);
    const { data, error } = await supabase
      .from("projects")
      .select("id, title, category, description, image_urls, live_url, tags")
      .order("sort_order", { ascending: true });

    if (error || !data || data.length === 0) {
      return { projects: fallbackProjects, live: false };
    }
    return { projects: data as Project[], live: true };
  } catch {
    return { projects: fallbackProjects, live: false };
  }
}
