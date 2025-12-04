
const dotenv = require('dotenv');


dotenv.config();


module.exports = {
  port: process.env.PORT || 5001,
  predictionApiUrl: process.env.PREDICTION_API_URL,
  mongoURI: process.env.MONGODB_URI,
  jwtSecret: process.env.JWT_SECRET,
  geminiApiKey: process.env.GEMINI_API_KEY,
};
