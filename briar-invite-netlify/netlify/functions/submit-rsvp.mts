import { getStore } from "@netlify/blobs";

export default async (req) => {
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405 });
  }

  try {
    const body = await req.json();
    const { name, attending, pax, dietary, hasKids, kidsCount } = body;

    if (!name || attending === undefined) {
      return new Response(JSON.stringify({ error: "Name and attendance required" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    const store = getStore("rsvp-responses");
    const id = `rsvp-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

    const entry = {
      id,
      name,
      attending: Boolean(attending),
      pax: attending ? (pax || 1) : 0,
      dietary: dietary || "",
      hasKids: Boolean(hasKids),
      kidsCount: kidsCount || 0,
      timestamp: new Date().toISOString(),
    };

    await store.setJSON(id, entry);

    return new Response(JSON.stringify({ success: true, id }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: "Failed to save RSVP" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
};

export const config = {
  path: "/api/rsvp",
};
