const { app, HttpMethod } = require('@azure/functions');

app.setup({
    enableHttpStream: true,
});
require('./src/functions/Weather');
module.exports = app;