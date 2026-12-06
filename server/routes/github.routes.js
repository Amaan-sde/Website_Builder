const express = require('express');
const router = express.Router();
const isAuth = require('../middleware/isAuth.js');
const githubCtrl = require('../controllers/github.controller.js');

// OAuth flow (no auth middleware — these are public, but state carries userId)
router.get('/oauth/connect', githubCtrl.initiateOAuth);        // GET /api/github/oauth/connect?userId=...
router.get('/oauth/callback', githubCtrl.handleCallback);       // GET /api/github/oauth/callback

// Protected endpoints
router.get('/status', isAuth, githubCtrl.getStatus);            // GET /api/github/status
router.delete('/disconnect', isAuth, githubCtrl.disconnect);    // DELETE /api/github/disconnect

module.exports = router;
