// A small stand-in for Supabase Auth (and GitHub issues), for tests on this machine only.
// It keeps accounts in memory and signs tokens with a fixed secret.
import { createHmac, randomUUID } from "node:crypto";
import { createServer } from "node:http";

const SECRET = "test-only";
const users = new Map();
const issues = [];

const encode = (value) => Buffer.from(JSON.stringify(value)).toString("base64url");
const sign = (body) => createHmac("sha256", SECRET).update(body).digest("base64url");

function publicUser(user) {
  return {
    id: user.id,
    aud: "authenticated",
    role: "authenticated",
    email: user.email,
    app_metadata: { provider: "email", providers: ["email"] },
    user_metadata: user.metadata,
    identities: [],
    created_at: user.createdAt,
    updated_at: user.createdAt,
    email_confirmed_at: user.createdAt,
  };
}

function session(user) {
  const now = Math.floor(Date.now() / 1000);
  const expiresIn = 36000;
  const body = `${encode({ alg: "HS256", typ: "JWT" })}.${encode({
    sub: user.id,
    aud: "authenticated",
    role: "authenticated",
    iat: now,
    exp: now + expiresIn,
    email: user.email,
    app_metadata: { provider: "email" },
    user_metadata: user.metadata,
    session_id: randomUUID(),
  })}`;
  return {
    access_token: `${body}.${sign(body)}`,
    token_type: "bearer",
    expires_in: expiresIn,
    expires_at: now + expiresIn,
    refresh_token: user.id,
    user: publicUser(user),
  };
}

function userFromToken(header) {
  const [head, payload, signature] = (header ?? "").replace("Bearer ", "").split(".");
  if (!signature || sign(`${head}.${payload}`) !== signature) return null;
  const { sub } = JSON.parse(Buffer.from(payload, "base64url").toString());
  return [...users.values()].find((user) => user.id === sub) ?? null;
}

createServer(async (request, response) => {
  const chunks = [];
  for await (const chunk of request) chunks.push(chunk);
  const body = JSON.parse(Buffer.concat(chunks).toString() || "{}");
  const { pathname } = new URL(request.url, "http://localhost");
  const send = (status, value) => {
    // The version header makes the client read error codes from `code`, as with real Supabase.
    response.writeHead(status, { "content-type": "application/json", "x-supabase-api-version": "2024-01-01" });
    response.end(JSON.stringify(value));
  };

  if (pathname.endsWith("/health")) return send(200, {});

  // A stand-in for GitHub's issues, for the suggestion box. Tests read /github/test-issues to see what arrived.
  if (pathname === "/github/test-issues") return send(200, issues);
  if (pathname.startsWith("/github/")) {
    if (request.method !== "POST") return send(200, issues.slice(0, 5));
    const issue = { ...body, html_url: `https://github.com/aliffirfan4523/NihoLearn/issues/${issues.length + 1}`, created_at: new Date().toISOString() };
    issues.unshift(issue);
    return send(201, issue);
  }
  if (pathname.endsWith("/signup")) {
    if (users.has(body.email)) return send(422, { code: "user_already_exists", msg: "User already registered" });
    const user = {
      // The admin page is for one account, so its test needs an id it knows beforehand.
      id: body.email === "owner@example.test" ? "00000000-0000-4000-8000-000000000001" : randomUUID(),
      email: body.email,
      password: body.password,
      metadata: body.data ?? {},
      createdAt: new Date().toISOString(),
    };
    users.set(user.email, user);
    return send(200, session(user));
  }
  if (pathname.endsWith("/token") && body.id_token) {
    // A made-up credential is the address to sign in as. "bad" is refused.
    if (body.id_token === "bad") return send(400, { code: "validation_failed", msg: "Bad ID token" });
    const user = users.get(body.id_token) ?? { id: randomUUID(), email: body.id_token, metadata: { full_name: "Test Learner" }, createdAt: new Date().toISOString() };
    users.set(user.email, user);
    return send(200, session(user));
  }
  if (pathname.endsWith("/token")) {
    const user = body.refresh_token
      ? [...users.values()].find((candidate) => candidate.id === body.refresh_token)
      : users.get(body.email);
    if (!user || (body.password && body.password !== user.password)) {
      return send(400, { code: "invalid_credentials", msg: "Invalid login credentials" });
    }
    return send(200, session(user));
  }
  if (pathname.endsWith("/user")) {
    const user = userFromToken(request.headers.authorization);
    if (user && request.method === "PUT") user.password = body.password ?? user.password;
    return user ? send(200, publicUser(user)) : send(403, { code: "bad_jwt", msg: "invalid JWT" });
  }
  if (pathname.endsWith("/recover")) return send(200, {});
  if (pathname.endsWith("/logout")) return send(204, {});
  return send(404, { msg: "Not found" });
}).listen(Number(process.env.PORT ?? 9999));
