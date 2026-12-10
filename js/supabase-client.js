/*
  Optional Supabase integration for shared, admin-only event file uploads.

  Everything degrades gracefully: if js/config.js has no Supabase url/anon key,
  configured is false, no network calls are made, and upload controls stay
  hidden. The anon key is public; writes are protected by Row Level Security.

  Required backend objects (see README):
    - Storage bucket "event-files" (public read)
    - Table "event_files" with RLS: public select, authenticated insert/delete
*/

(function () {
  const cfg = (SCHOOL_CONFIG && SCHOOL_CONFIG.supabase) || {};
  const url = String(cfg.url || "").trim();
  const anonKey = String(cfg.anonKey || "").trim();
  const bucket = String(cfg.bucket || "event-files").trim();
  const configured = Boolean(url && anonKey);

  const SDK_URL = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

  let clientPromise = null;

  function getClient() {
    if (!configured) {
      return Promise.resolve(null);
    }
    if (!clientPromise) {
      clientPromise = import(SDK_URL)
        .then(function (mod) {
          return mod.createClient(url, anonKey, {
            auth: { persistSession: true, autoRefreshToken: true }
          });
        })
        .catch(function (error) {
          clientPromise = null;
          throw error;
        });
    }
    return clientPromise;
  }

  async function getSession() {
    const client = await getClient();
    if (!client) {
      return null;
    }
    try {
      const result = await client.auth.getSession();
      return (result && result.data && result.data.session) || null;
    } catch (error) {
      return null;
    }
  }

  function onAuthChange(callback) {
    if (!configured || typeof callback !== "function") {
      return;
    }
    getClient()
      .then(function (client) {
        if (!client) {
          return;
        }
        client.auth.onAuthStateChange(function (_event, session) {
          callback(session || null);
        });
      })
      .catch(function () {
        /* Ignore auth wiring failures. */
      });
  }

  async function signIn(email, password) {
    const client = await getClient();
    if (!client) {
      throw new Error("Supabase is not configured");
    }
    const result = await client.auth.signInWithPassword({
      email: String(email || "").trim(),
      password: String(password || "")
    });
    if (result.error) {
      throw result.error;
    }
    return (result.data && result.data.session) || null;
  }

  async function signOut() {
    const client = await getClient();
    if (!client) {
      return;
    }
    await client.auth.signOut();
  }

  function safeFileName(name) {
    return String(name || "file")
      .replace(/[^\w.\-]+/g, "_")
      .slice(-140);
  }

  function publicUrl(client, path) {
    const result = client.storage.from(bucket).getPublicUrl(path);
    return result && result.data ? result.data.publicUrl : "";
  }

  async function listEventFiles(eventId) {
    const client = await getClient();
    if (!client) {
      return [];
    }

    const result = await client
      .from("event_files")
      .select("*")
      .eq("event_id", eventId)
      .order("created_at", { ascending: true });

    if (result.error) {
      throw result.error;
    }

    return (result.data || []).map(function (row) {
      return {
        id: row.id,
        name: row.name,
        type: row.type || "",
        size: row.size || 0,
        path: row.path,
        createdAt: row.created_at,
        url: publicUrl(client, row.path)
      };
    });
  }

  async function uploadEventFile(eventId, file) {
    const client = await getClient();
    if (!client) {
      throw new Error("Supabase is not configured");
    }

    const path =
      eventId +
      "/" +
      Date.now().toString(36) +
      "-" +
      Math.random().toString(36).slice(2, 8) +
      "-" +
      safeFileName(file.name);

    const upload = await client.storage.from(bucket).upload(path, file, {
      cacheControl: "3600",
      upsert: false,
      contentType: file.type || undefined
    });

    if (upload.error) {
      throw upload.error;
    }

    const inserted = await client
      .from("event_files")
      .insert({
        event_id: eventId,
        path: path,
        name: file.name,
        type: file.type || "",
        size: file.size
      })
      .select()
      .single();

    if (inserted.error) {
      await client.storage.from(bucket).remove([path]);
      throw inserted.error;
    }

    return inserted.data;
  }

  async function deleteEventFile(file) {
    const client = await getClient();
    if (!client) {
      throw new Error("Supabase is not configured");
    }

    const removed = await client.storage.from(bucket).remove([file.path]);
    if (removed.error) {
      throw removed.error;
    }

    const result = await client.from("event_files").delete().eq("id", file.id);
    if (result.error) {
      throw result.error;
    }
  }

  window.SchoolSupabase = {
    configured: configured,
    bucket: bucket,
    getClient: getClient,
    getSession: getSession,
    onAuthChange: onAuthChange,
    signIn: signIn,
    signOut: signOut,
    listEventFiles: listEventFiles,
    uploadEventFile: uploadEventFile,
    deleteEventFile: deleteEventFile
  };
})();
