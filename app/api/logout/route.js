export async function POST() {
  const res = Response.json({ ok: true });
  res.headers.append('Set-Cookie', 's=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0');
  return res;
}
