const express = require('express');
const path = require('path');
const app = express();

// Loyiha turgan asosiy papkani (c:\Users\Раср\Desktop\it park) to'g'ridan-to'g'ri ulash
app.use(express.static(__dirname));

const PORT = 8080;
app.listen(PORT, () => {
  console.log(`✅ Server ishga tushdi! Brauzerda oching: http://localhost:${PORT}`);
});