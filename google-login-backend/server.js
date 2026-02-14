const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const { OAuth2Client } = require('google-auth-library');

const app = express();
const PORT = 3000; // tu peux changer en 80 si tu es sur IP publique

// Remplace par ton vrai Client ID Google
const CLIENT_ID = "272360633807-7ap43dkqi3kk3pidrge329543m2t11hn.apps.googleusercontent.com"; 
const client = new OAuth2Client(CLIENT_ID);

app.use(cors());
app.use(bodyParser.json());

// Endpoint pour recevoir le token Google depuis ton frontend
app.post('/auth/google/callback', async (req, res) => {
  const token = req.body.token;

  try {
    const ticket = await client.verifyIdToken({
      idToken: token,
      audience: CLIENT_ID
    });

    const payload = ticket.getPayload(); // infos de l'utilisateur
    console.log("Utilisateur connecté :", payload);

    // On renvoie au frontend les infos essentielles
    res.json({
      success: true,
      user: {
        name: payload.name,
        email: payload.email,
        picture: payload.picture
      }
    });
  } catch (err) {
    console.error(err);
    res.status(400).json({ success: false, message: "Token invalide" });
  }
});

app.listen(PORT, () => console.log(`Backend Google Login en écoute sur http://localhost:${PORT}`));
