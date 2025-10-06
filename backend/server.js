const express = require('express');
const connectDB = require('./config/db');
const admin = require('firebase-admin');
const cors = require('cors'); 

const serviceAccount = require('./config/serviceAccountKey.json');

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  databaseURL: 'https://gradutrack-app-default-rtdb.firebaseio.com'
});

connectDB();

const app = express();

app.use(express.json());
app.use(cors()); 
app.get('/', (req, res) => {
  res.send('<h1>Welcome to the GraduTrack Backend!</h1><p>API is running...</p>');
});

app.use('/api/students', require('./routes/student.routes.js'));

const PORT = 3000;

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});