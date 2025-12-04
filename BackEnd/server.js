// Import necessary modules
const express = require('express');
const cors = require('cors');
const path = require('path');
const connectDB = require('./src/config/database');
const config = require('./src/config');
const plantRoutes = require('./src/api/routes/plantRoutes');
const authRoutes = require('./src/api/routes/authRoutes');
const userRoutes = require('./src/api/routes/userRoutes');
const modelRoutes = require('./src/api/routes/modelRoutes');
const adminRoutes = require('./src/api/routes/adminRoutes');
const chatbotRoutes = require('./src/api/routes/chatbotRoutes');
const datasetRoutes = require('./src/api/routes/datasetRoutes');
const modelNameRoutes = require('./src/api/routes/modelNameRoutes');

connectDB();

const app = express();

app.use(cors());
app.use(express.json());

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/plant', plantRoutes);
app.use('/api/model', modelRoutes);
app.use('/api/model', modelNameRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/admin/dataset', datasetRoutes);
app.use('/api/chatbot', chatbotRoutes);

app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Server is running' });
});

app.listen(config.port, () => {
  console.log(`Server is running on http://localhost:${config.port}`);
});

