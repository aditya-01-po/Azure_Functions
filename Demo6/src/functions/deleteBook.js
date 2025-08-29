const app = require('../../index.js');
const { HttpMethod } = require('@azure/functions');
const { client, partitionKey } = require('../tableClient');

app.http('deleteBook', {
  route:     'books/{id}',
  methods:   ['DELETE'],
  authLevel: 'anonymous',
  handler:   async (req, context) => {
    const id = req.params.id;
    try {
      await client.deleteEntity(partitionKey, id);
      return { status: 204 };
    } catch {
      return { status: 404, body: { error: 'Book not found' } };
    }
  }
});
