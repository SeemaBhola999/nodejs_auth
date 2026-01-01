const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 7100;
const auth=require("./src/v1/routers/auth_router")

// Middleware
app.use(cors());

app.use(express.text());
app.use(express.urlencoded({extended:false}));
app.use('/',require('./src/middleware/common').extractHeaderLanguage);
app.use('/',require('./src/middleware/common').validatApiKey);
app.use('/',require('./src/middleware/authMiddleware').verifyToken);
// Routes
app.use('/api/v1/auth',auth);

// Basic route
app.get('/', (req, res) => {
    res.json({ message: 'API is running!' });
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});