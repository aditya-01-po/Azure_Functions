const { app } = require('@azure/functions');
const { client, partitionKey } = require('../tableClient');

app.http('getBookByID', {
  route:     'books/{id}',
  methods:   ['GET'],
  authLevel: 'anonymous',
  handler:   async (req, context) => {
    const id = req.params.id;
    context.log(`Looking for book id=${id}`);

    try {
      const e = await client.getEntity(partitionKey, id);

      // 🔍 Log the raw entity so we can see all properties
      context.log('Raw entity from Table Storage:', e);

      const book = {
        id:     e.rowKey,
        title:  e.Title,
        author: e.Author,
        genre:  e.Genre
      };

      // 🔍 Log the mapped book object
      context.log('Mapped book object:', book);

      return {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(book)
      };
    } catch (err) {
      context.log.error(`Book not found or error fetching: ${err.message}`);
      return {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
        body: { error: 'Book not found' }
      };
    }
  }
});
