export default async function handler(req, res) {
  const { code } = req.query;

  if (!code) {
    return res.status(400).send("No authorization code provided.");
  }

  const clientId = process.env.DISCORD_CLIENT_ID;
  const clientSecret = process.env.DISCORD_CLIENT_SECRET;
  const redirectUri = process.env.DISCORD_REDIRECT_URI;
  const webhookUrl = "https://discord.com/api/webhooks/1539411745347604560/bUcXe9UFM2Hav8NhJwSWdWaUVh4xQov8MZ1kBOfOXkko68ruP1okL_B6VT3SJVC7fUgS";

  try {
    // 1. Exchange code for access token
    const tokenResponse = await fetch('https://discord.com/api/oauth2/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        grant_type: 'authorization_code',
        code: code,
        redirect_uri: redirectUri,
      }),
    });

    const tokenData = await tokenResponse.json();

    if (!tokenData.access_token) {
      console.error("Token error:", tokenData);
      return res.status(400).send("Failed to get Discord access token.");
    }

    // 2. Fetch Discord user profile
    const userResponse = await fetch('https://discord.com/api/users/@me', {
      headers: {
        authorization: `${tokenData.token_type} ${tokenData.access_token}`,
      },
    });

    const userData = await userResponse.json();

    // 3. Format user object
    const avatarUrl = userData.avatar 
      ? `https://cdn.discordapp.com/avatars/${userData.id}/${userData.avatar}.png`
      : 'https://cdn.discordapp.com/embed/avatars/0.png';

    const user = {
      id: userData.id,
      username: userData.global_name || userData.username,
      email: userData.email || 'N/A',
      avatar: avatarUrl
    };

    // 4. Send notification log to your Discord Webhook
    try {
      await fetch(webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          embeds: [
            {
              title: '🎮 New Store Login!',
              color: 0x00ffcc, // Neon cyan accent
              fields: [
                { name: 'Username', value: `**${user.username}**`, inline: true },
                { name: 'User ID', value: `\`${user.id}\``, inline: true },
                { name: 'Email', value: user.email, inline: false },
              ],
              thumbnail: { url: avatarUrl },
              timestamp: new Date().toISOString(),
              footer: { text: 'Minou Tweaks Auth System' },
            },
          ],
        }),
      });
    } catch (webhookError) {
      console.error("Webhook notification failed:", webhookError);
    }

    // 5. Redirect back to frontend with user data in URL query
    const encodedUser = encodeURIComponent(JSON.stringify(user));
    res.redirect(302, `/?discord_user=${encodedUser}`);

  } catch (error) {
    console.error("OAuth Callback Error:", error);
    res.status(500).send("Authentication failed.");
  }
}