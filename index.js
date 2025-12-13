const {RtcTokenBuilder, RtcRole} = require("agora-token");
const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors({ origin: true }));
app.use(express.json());

const generateToken = (req, res) => {
  const channelName = req.body.data?.channelName;
  if (!channelName) {
    return res.status(400).json({ error: 'channelName is required' });
  }

  const uid = req.body.data?.uid || 0;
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

app.get('/', (req, res) => {
  res.json({ 
    status: 'ok', 
    message: 'Agora Token Server is running',
    endpoints: {
      generateToken: 'POST /generateAgoraToken'
    }
  });
});

// --- ADDED FOR DEBUGGING ---
app.get('/debug-env', (req, res) => {
  res.json({
    agora_app_id_is_set: !!process.env.AGORA_APP_ID,
    agora_app_certificate_is_set: !!process.env.AGORA_APP_CERTIFICATE,
  });
});
// --------------------------

app.post('/generateAgoraToken', generateToken);

const port = process.env.PORT || 5000;
app.listen(port, '0.0.0.0', () => {
  console.log(`Token server listening on port ${port}`);
});
