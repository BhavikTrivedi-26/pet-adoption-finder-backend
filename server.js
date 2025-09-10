// server.js
const express = require("express");
const axios = require("axios");
const dotenv = require("dotenv");
const cors = require("cors");

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;

// Store token in memory
let accessToken = null;
let tokenExpires = null;

// Get Petfinder OAuth token
async function getAccessToken() {
  if (accessToken && tokenExpires && new Date() < tokenExpires) {
    return accessToken; // return cached token if still valid
  }

  try {
    const response = await axios.post("https://api.petfinder.com/v2/oauth2/token", {
      grant_type: "client_credentials",
      client_id: process.env.PETFINDER_CLIENT_ID,
      client_secret: process.env.PETFINDER_CLIENT_SECRET,
    });

    accessToken = response.data.access_token;
    tokenExpires = new Date(Date.now() + response.data.expires_in * 1000);
    return accessToken;
  } catch (error) {
    console.error("Error getting access token:", error.response?.data || error.message);
    throw new Error("Failed to get access token");
  }
}

// Example endpoint: /api/pets?type=dog&location=NYC
app.get("/api/pets", async (req, res) => {
  try {
    const { type, location } = req.query;
    const token = await getAccessToken();

    const response = await axios.get("https://api.petfinder.com/v2/animals", {
      headers: { Authorization: `Bearer ${token}` },
      params: { type, location, limit: 10 },
    });

    res.json(response.data);
  } catch (error) {
    console.error("Error fetching pets:", error.response?.data || error.message);
    res.status(500).json({ error: "Failed to fetch pets" });
  }
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
