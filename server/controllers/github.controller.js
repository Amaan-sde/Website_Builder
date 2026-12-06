/**
 * GitHub OAuth Controller
 * Handles GitHub OAuth 2.0 flow + token storage + push via GitHub REST API
 * No PAT required from user — token obtained via OAuth and stored server-side
 */

const User = require('../models/user.model.js');

const GITHUB_CLIENT_ID = process.env.GITHUB_CLIENT_ID;
const GITHUB_CLIENT_SECRET = process.env.GITHUB_CLIENT_SECRET;
const APP_URL = process.env.APP_URL || 'https://code2cloud.online';
const CALLBACK_URL = `${APP_URL}/api/github/oauth/callback`;

// ─── 1. Initiate OAuth ─────────────────────────────────────────────────────────
// GET /api/github/oauth/connect?userId=...
// Opens GitHub OAuth authorize page in a popup
exports.initiateOAuth = (req, res) => {
    if (!GITHUB_CLIENT_ID) {
        return res.status(500).send('GitHub OAuth not configured. Add GITHUB_CLIENT_ID to .env');
    }

    // Pass userId as state so we know which user to update on callback
    const userId = req.query.userId || '';
    const state = Buffer.from(JSON.stringify({ userId, ts: Date.now() })).toString('base64');

    const params = new URLSearchParams({
        client_id: GITHUB_CLIENT_ID,
        redirect_uri: CALLBACK_URL,
        scope: 'repo user:email',
        state,
        allow_signup: 'true'
    });

    res.redirect(`https://github.com/login/oauth/authorize?${params.toString()}`);
};

// ─── 2. OAuth Callback ─────────────────────────────────────────────────────────
// GET /api/github/oauth/callback?code=...&state=...
// GitHub redirects here after user approves
exports.handleCallback = async (req, res) => {
    const { code, state, error } = req.query;

    // Send HTML that closes the popup and posts message to parent window
    const sendPopupMessage = (data) => {
        const json = JSON.stringify(data);
        return res.send(`<!DOCTYPE html>
<html>
<head><title>GitHub OAuth</title></head>
<body>
<script>
  try {
    window.opener && window.opener.postMessage(${json}, '*');
  } catch(e) {}
  window.close();
</script>
<p style="font-family:sans-serif;color:#888;text-align:center;margin-top:40px">
  Closing window...
</p>
</body>
</html>`);
    };

    if (error) {
        return sendPopupMessage({ type: 'GITHUB_OAUTH_ERROR', error: error });
    }

    if (!code) {
        return sendPopupMessage({ type: 'GITHUB_OAUTH_ERROR', error: 'No code received' });
    }

    try {
        // Decode state to get userId
        let userId = null;
        try {
            const decoded = JSON.parse(Buffer.from(state || '', 'base64').toString());
            userId = decoded.userId;
        } catch (_) {}

        // Exchange code for access_token
        const tokenRes = await fetch('https://github.com/login/oauth/access_token', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify({
                client_id: GITHUB_CLIENT_ID,
                client_secret: GITHUB_CLIENT_SECRET,
                code,
                redirect_uri: CALLBACK_URL
            })
        });

        const tokenData = await tokenRes.json();

        if (tokenData.error || !tokenData.access_token) {
            return sendPopupMessage({
                type: 'GITHUB_OAUTH_ERROR',
                error: tokenData.error_description || 'Failed to get access token'
            });
        }

        const accessToken = tokenData.access_token;

        // Fetch GitHub user info
        const ghUserRes = await fetch('https://api.github.com/user', {
            headers: {
                'Authorization': `Bearer ${accessToken}`,
                'Accept': 'application/vnd.github+json',
                'User-Agent': 'Code2Cloud-AI'
            }
        });

        if (!ghUserRes.ok) {
            return sendPopupMessage({ type: 'GITHUB_OAUTH_ERROR', error: 'Could not fetch GitHub user' });
        }

        const ghUser = await ghUserRes.json();
        const githubUsername = ghUser.login;

        // Store token + username in DB
        if (userId) {
            await User.findByIdAndUpdate(userId, {
                githubAccessToken: accessToken,
                githubUsername,
                githubConnectedAt: new Date()
            });
        }

        return sendPopupMessage({
            type: 'GITHUB_OAUTH_SUCCESS',
            username: githubUsername,
            avatar: ghUser.avatar_url
        });

    } catch (err) {
        console.error('[GitHub OAuth] Callback error:', err);
        return sendPopupMessage({ type: 'GITHUB_OAUTH_ERROR', error: 'Internal server error' });
    }
};

// ─── 3. Status ─────────────────────────────────────────────────────────────────
// GET /api/github/status   (requires auth)
exports.getStatus = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).select('githubAccessToken githubUsername githubConnectedAt');
        if (!user || !user.githubAccessToken) {
            return res.json({ connected: false });
        }
        return res.json({
            connected: true,
            username: user.githubUsername,
            connectedAt: user.githubConnectedAt
        });
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
};

// ─── 4. Disconnect ─────────────────────────────────────────────────────────────
// DELETE /api/github/disconnect   (requires auth)
exports.disconnect = async (req, res) => {
    try {
        await User.findByIdAndUpdate(req.user._id, {
            githubAccessToken: null,
            githubUsername: null,
            githubConnectedAt: null
        });
        res.json({ message: 'GitHub disconnected' });
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
};
