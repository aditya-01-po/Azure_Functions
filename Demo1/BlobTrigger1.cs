using System.IO;
using System.Threading.Tasks;
using Microsoft.Azure.Functions.Worker;
using Microsoft.Azure.Functions.Worker.Extensions.Storage.Blobs;
using Microsoft.Extensions.Logging;
using SixLabors.ImageSharp;
using SixLabors.ImageSharp.Processing;

namespace Company.Function;

public class BlobTrigger1
{
    private readonly ILogger<BlobTrigger1> _logger;

    public BlobTrigger1(ILogger<BlobTrigger1> logger)
    {
        _logger = logger;
    }

    [Function(nameof(BlobTrigger1))]
    [BlobOutput("image-output/thumbnail-{name}", Connection = "learnfuncappb5df_STORAGE")]
    public byte[] Run(
        [BlobTrigger("image-input/{name}", Connection = "learnfuncappb5df_STORAGE")] byte[] inBlob,
        string name)
    {
        _logger.LogInformation($"New image uploaded: {name}");

        try
        {
            using var image = Image.Load(inBlob);
            image.Mutate(x => x.Resize(new ResizeOptions
            {
                Size = new Size(100, 100),
                Mode = ResizeMode.Crop
            }));

            using var ms = new MemoryStream();
            image.SaveAsPng(ms);
            return ms.ToArray();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error processing image");
            return null;
        }
    }
}
