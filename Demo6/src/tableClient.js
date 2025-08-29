// src/tableClient.js
const { TableClient } = require('@azure/data-tables');
const connStr   = process.env.AzureWebJobsStorage;
const tableName = 'LearningDB';
const partitionKey = 'BooksPartition';

const client = TableClient.fromConnectionString(connStr, tableName);

module.exports = { client, partitionKey };
