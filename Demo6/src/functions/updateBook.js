const app = require('../../index.js');
const { HttpMethod } = require('@azure/functions');
const { client, partitionKey } = require('../tableClient');

app.http('updateBook', {
  route:     'books/{id}',
  methods:   ['PUT'],
  authLevel: 'anonymous',
  handler:   async (req, context) => {
    const id   = req.params.id;
    const data = await req.json();
    try {
      await client.upsertEntity({
        partitionKey,
        rowKey: id,
        Title:  data.title,
        Author: data.author,
        Genre:  data.genre
      }, 'Merge');
      return { status: 204 };
    } catch {
      return { status: 404, body: { error: 'Book not found' } };
    }
  }
});
