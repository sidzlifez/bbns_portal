export async function onRequest(context) {
  const { request, env } = context;
  const clientId = env.GITHUB_CLIENT_ID;
  if (!clientId) {
    return new Response("Missing GITHUB_CLIENT_ID in Cloudflare Pages Environment Variables.", { status: 500 });
  }
  const url = new URL(request.url);
  const redirectUri = `${url.origin}/api/callback`;
  const githubAuthUrl = new URL("https://github.com/login/oauth/authorize");
  githubAuthUrl.searchParams.set("client_id", clientId);
  githubAuthUrl.searchParams.set("redirect_uri", redirectUri);
  githubAuthUrl.searchParams.set("scope", "repo,user");
  githubAuthUrl.searchParams.set("state", crypto.randomUUID());

  return Response.redirect(githubAuthUrl.toString(), 302);
}
