const functions = require("firebase-functions");
const {RtcTokenBuilder, RtcRole} = require("agora-token");
const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors({ origin: true }));
app.use(express.json());

// IMPORTANT: Set your Agora App ID and App Certificate in your Heroku environment variables.
// Use these commands in your terminal after creating the Heroku app:
// heroku config:set AGORA_APP_ID="YOUR_APP_ID"
// heroku config:set AGORA_APP_CERTIFICATE="YOUR_APP_CERTIFICATE"

const generateToken = (req, res) => {
  const channelName = req.body.data.channelName;
  if (!channelName) {
    return res.status(400).json({ error: 'channelName is required' });
  }

  const uid = req.body.data.uid || 0;
  const role = RtcRole.PUBLISHER;
  const expirationTimeInSeconds = 3600; // 1 hour
  const currentTimestamp = Math.floor(Date.now() / 1000);
  const privilegeExpiredTs = currentTimestamp + expirationTimeInSeconds;

  const appId = process.env.AGORA_APP_ID;
  const appCertificate = process.env.AGORA_APP_CERTIFICATE;

  if (!appId || !appCertificate) {
    return res.status(500).json({ error: 'Agora App ID or App Certificate not configured.' });
  }

  const token = RtcTokenBuilder.buildTokenWithUid(appId, appCertificate, channelName, uid, role, privilegeExpiredTs);
  
  return res.json({ result: { token: token } });
};

app.post('/generateAgoraToken', generateToken);

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`Token server listening on port ${port}`);
});

// Keep the original Firebase Function export if you need it for other purposes
exports.generateAgoraToken = functions.https.onCall(async (data, context) => {
  // ... (original Firebase function code remains here) ...
});
