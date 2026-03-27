import { getStore } from "@netlify/blobs";

export default async (req) => {
  const url = new URL(req.url);
  const password = url.searchParams.get("pw");

  if (password !== "songhan111") {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }

  try {
    const store = getStore("rsvp-responses");
    const { blobs } = await store.list();

    const responses = [];
    for (const blob of blobs) {
      const data = await store.get(blob.key, { type: "json" });
      if (data) responses.push(data);
    }

    responses.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));

    return new Response(JSON.stringify({ responses }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: "Failed to fetch RSVPs" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
};

export const config = {
  path: "/api/rsvps",
};
