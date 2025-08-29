using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Azure.Storage.Blobs;
using Microsoft.Azure.Functions.Worker;
//using Microsoft.Azure.Functions.Worker.Bindings;       // ← binding attributes live here
using Microsoft.Azure.Functions.Worker.Extensions.Timer;
using Microsoft.Extensions.Logging;

namespace Company.Function
{
    public class CleanupAndEnqueueFunction
    {
        private readonly ILogger _logger;

        public CleanupAndEnqueueFunction(ILoggerFactory loggerFactory)
        {
            _logger = loggerFactory.CreateLogger<CleanupAndEnqueueFunction>();
        }

        // 1) Apply the output binding to the method
        // 2) Return all blob names you want queued
        [Function("CleanupAndEnqueueFunction")]
        [QueueOutput("output-queue-name", Connection = "AzureWebJobsStorage")]
        public async Task<IEnumerable<string>> Run(
            [TimerTrigger("*/2 * * * * *")] TimerInfo myTimer)
        {
            var utcNow   = DateTime.UtcNow;
            var messages = new List<string>();

            _logger.LogInformation("Function ran at {Time}", utcNow);

            string connString = Environment.GetEnvironmentVariable("AzureWebJobsStorage")
                                 ?? throw new InvalidOperationException("Missing storage connection");
            var container = new BlobContainerClient(connString, "image-input");

            await foreach (var blob in container.GetBlobsAsync())
            {
                var createdOn = blob.Properties.CreatedOn.GetValueOrDefault();
                if ((utcNow - createdOn).TotalSeconds > 120)
                {
                    await container.DeleteBlobAsync(blob.Name);
                    _logger.LogInformation("Deleted blob: {Name}", blob.Name);

                    messages.Add(blob.Name);
                    _logger.LogInformation("Queued message: {Name}", blob.Name);
                }
            }

            return messages;
        }
    }
}
