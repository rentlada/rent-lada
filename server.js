const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.static(path.join(__dirname, 'code')));

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'code', 'index.html'));
});

app.get('/admin', (req, res) => {
  res.redirect('/admin.html');
});

app.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
});
