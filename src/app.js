const express = require('express');
const path = require('path');
const routes = require('./routes'); // Apunta a src/routes/index.js

const app = express();

app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));
app.use('/api', routes);

module.exports = app;
