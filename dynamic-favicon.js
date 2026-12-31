(function () {
  "use strict";

  function resolveStorageUrl(client, path) {
    if (/^https?:\/\//i.test(path || "")) return path;
    if (!path) return "";
    return client.storage.from("images").getPublicUrl(path).data.publicUrl;
  }

  function addCacheBust(url, updatedAt) {
    if (!url) return "";
    try {
      const parsed = new URL(url, window.location.href);
      const version = updatedAt
        ? String(updatedAt)
        : url;
      parsed.searchParams.set("v", version);
      return parsed.href;
    } catch (_) {
      return url;
    }
  }

  async function loadPublishedFavicon() {
    const faviconLink = document.getElementById("rw-favicon");
    if (!faviconLink) return;

    const fallbackUrl = faviconLink.href || faviconLink.getAttribute("href");
    const cfg = window.RAW_WAY_FIT_CONFIG || {
      supabaseUrl: window.RAWWAYFIT_SUPABASE_URL,
      supabasePublishableKey: window.RAWWAYFIT_SUPABASE_PUBLISHABLE_KEY
    };

    if (!window.supabase || !cfg.supabaseUrl || !cfg.supabasePublishableKey) {
      faviconLink.href = fallbackUrl;
      return;
    }

    try {
      const client = window.supabase.createClient(
        cfg.supabaseUrl,
        cfg.supabasePublishableKey
      );
      const { data, error } = await client
        .from("website_media")
        .select("storage_path,updated_at")
        .eq("category", "favicon")
        .eq("is_published", true)
        .order("updated_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (error || !data?.storage_path) {
        faviconLink.href = fallbackUrl;
        return;
      }

      const publicUrl = resolveStorageUrl(client, data.storage_path);
      faviconLink.href = addCacheBust(publicUrl, data.updated_at);
    } catch (_) {
      faviconLink.href = fallbackUrl;
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", loadPublishedFavicon);
  } else {
    loadPublishedFavicon();
  }
})();
