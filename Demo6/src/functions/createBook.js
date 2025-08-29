const app = require('../../index.js');
const { HttpMethod } = require('@azure/functions');
const { v4: uuidv4 }   = require('uuid');
const { client, partitionKey } = require('../tableClient');

app.http('createBook', {
  route:     'books',
  methods:   ['POST'],
  authLevel: 'anonymous',
  handler:   async (req, context) => {
    const data = await req.json();
    const id   = uuidv4();
    await client.createEntity({
      partitionKey,
      rowKey: id,
      Title:  data.title,
      Author: data.author,
      Genre:  data.genre
    });
    return {
      status: 201,
      headers: { 'Location': `/api/books/${id}` },
      body:    { id, ...data }
    };
  }
});
