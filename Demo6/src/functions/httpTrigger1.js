const { TableClient } = require('@azure/data-tables');
const app = require('../../index.js'); 
app.http('httpTrigger1', {
  methods: ['GET'],
  authLevel: 'anonymous',
  handler: async (request, context) => {
    context.log('Fetching books from Table Storage');

    // Connect to your table
    const connStr = process.env.AzureWebJobsStorage;
    const tableName = 'LearningDB';
    const client = TableClient.fromConnectionString(connStr, tableName);

    // Query all entities in partition "BooksPartition" or remove filter for all tables
    let books = [];
    try {
      // paginate through all entities
      for await (const entity of client.listEntities({ queryOptions: { filter: `PartitionKey eq 'BooksPartition'` } })) {
        books.push({
          id: entity.RowKey,
          title: entity.Title,
          author: entity.Author,
          genre: entity.Genre
        });
      }
    } catch (err) {
      context.log.error('Error querying table:', err);
      return {
        status: 500,
        body: { error: 'Failed to query books.' }
      };
    }

    return {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(books)
    };
  }
});
