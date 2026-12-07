import { S3Client } from '@aws-sdk/client-s3';
export const s3 = new S3Client({
  region: process.env.B2_REGION,
  endpoint: 'https://' + process.env.B2_ENDPOINT,
  credentials: { accessKeyId: process.env.B2_KEY_ID, secretAccessKey: process.env.B2_APPLICATION_KEY },
  // B2 rejects the extra checksum headers newer SDK versions add by default
  requestChecksumCalculation: 'WHEN_REQUIRED',
  responseChecksumValidation: 'WHEN_REQUIRED',
});
export const Bucket = process.env.B2_BUCKET;
