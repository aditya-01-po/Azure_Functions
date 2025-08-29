const axios    = require('axios');
const postmark = require('postmark');

// initialize Postmark client
const pmClient = new postmark.ServerClient(process.env.POSTMARK_API_KEY);

module.exports = async function (context, myBlob) {
  const fileName = context.bindingData.name;
  context.log(`Blob trigger: ${fileName} (${myBlob.length} bytes)`);

  // 1) Call Computer Vision API
  let cvResult;
  try {
    const resp = await axios.post(
      process.env.CV_ENDPOINT,
      myBlob,
      {
        headers: {
          'Ocp-Apim-Subscription-Key': process.env.CV_SUBSCRIPTION_KEY,
          'Content-Type':              'application/octet-stream'
        }
      }
    );
    cvResult = resp.data;
  } catch (err) {
    context.log.error('CV API error:', err.toString());
    return;
  }

  // 2) Build email bodies
  const tags      = cvResult.tags || [];
  const tagsList  = tags.length
    ? tags.map(t => `• ${t.name} (${(t.confidence * 100).toFixed(1)}%)`).join('\n')
    : 'No tags found.';
  const textBody  = `
Analysis for "${fileName}"
Request ID: ${cvResult.requestId}

Tags:
${tagsList}
  `;
  const htmlBody  = `
    <h3>Analysis for "${fileName}"</h3>
    <p><strong>Request ID:</strong> ${cvResult.requestId}</p>
    <ul>
      ${tags.map(t => `<li>${t.name}: ${(t.confidence * 100).toFixed(1)}%</li>`).join('')}
    </ul>
  `;

  // 3) Send the email via Postmark
  try {
    const result = await pmClient.sendEmail({
      From:     process.env.EMAIL_FROM,
      To:       process.env.EMAIL_TO,
      Subject:  `Image Analysis: ${fileName}`,
      TextBody: textBody,
      HtmlBody: htmlBody
    });
    context.log(`Email sent! MessageID: ${result.MessageID}`);
  } catch (err) {
    context.log.error('Postmark send error:', err.toString());
  }
};
