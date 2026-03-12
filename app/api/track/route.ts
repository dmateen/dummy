export async function POST(req: Request) {
  try {
    const body = await req.json();

    const WEBHOOK_URL = process.env.GOOGLE_SHEETS_WEBHOOK;

    if (!WEBHOOK_URL) {
      console.error("Missing GOOGLE_SHEETS_WEBHOOK env variable");
      return Response.json({ ok: false }, { status: 500 });
    }

    // Grab IP server-side
    const forwarded = req.headers.get("x-forwarded-for");
    const ip = forwarded
      ? forwarded.split(",")[0].trim()
      : req.headers.get("x-real-ip") ?? "unknown";

    await fetch(WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...body, ip }),
    });

    return Response.json({ ok: true });
  } catch (err) {
    console.error("Track error:", err);
    return Response.json({ ok: false }, { status: 500 });
  }
}