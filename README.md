# Personal Server

A private and public file-management dashboard built with Next.js and Backblaze B2. It supports uploads, folders, search, file sharing, usage tracking, and password-protected private storage.

**Live demo:** https://personal-server-five.vercel.app

## Features

- Public and password-protected private file areas
- Direct browser uploads to Backblaze B2
- Folder creation, navigation, renaming, moving, and deletion
- Recursive search
- Public file download links
- 24-hour private file sharing links
- Drag-and-drop uploads and folder moves
- Storage usage and file-type breakdown
- Responsive file browser interface
- Server-side signed session cookies

## Tech Stack

- Next.js 15 with the App Router
- React 19
- Backblaze B2 S3-compatible API
- AWS SDK for JavaScript v3
- Web Crypto API
- Vercel-compatible deployment

## Project Structure

```text
app/
├── api/
│   ├── list/          # Browse and search files
│   ├── login/         # Dashboard authentication
│   ├── logout/        # Session removal
│   ├── manage/        # Rename, move, delete, and share
│   ├── me/            # Authentication status
│   ├── upload-url/    # Generate signed upload URLs
│   └── usage/         # Calculate storage usage
├── f/[...key]/        # Download and private sharing routes
├── page.js            # File-manager interface
├── layout.js          # Root layout
└── globals.css        # Application styles

lib/
├── auth.js            # HMAC signing and verification
├── b2.js              # Backblaze S3 client configuration
├── ops.js             # Bucket key operations
├── session.js         # Session authentication
└── types.js           # File type and category detection
```

## Prerequisites

- Node.js 18 or newer
- A Backblaze B2 account
- A Backblaze B2 bucket
- A Backblaze application key with access to that bucket

## Backblaze B2 Setup

1. Create a B2 bucket.
2. Choose a region and record its region code, such as `us-west-004`.
3. Create an application key for the bucket.
4. Configure CORS for browser uploads:

```json
[
  {
    "corsRuleName": "fileServer",
    "allowedOrigins": ["*"],
    "allowedHeaders": ["*"],
    "allowedOperations": ["s3_put", "s3_get", "s3_head"],
    "exposeHeaders": ["ETag"],
    "maxAgeSeconds": 3600
  }
]
```

For production, replace `"*"` with the exact application domain.

## Local Development

```bash
git clone https://github.com/Dinesh8778/personal-server.git
cd personal-server
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

## Environment Variables

Create `.env.local` using `.env.example`:

```dotenv
B2_KEY_ID=
B2_APPLICATION_KEY=
B2_BUCKET=
B2_ENDPOINT=
B2_REGION=
DASHBOARD_PASSWORD_HASH=
SESSION_SECRET=
```

### Variable Reference

| Variable | Description |
|---|---|
| `B2_KEY_ID` | Backblaze application key ID |
| `B2_APPLICATION_KEY` | Backblaze application key secret |
| `B2_BUCKET` | Backblaze bucket name |
| `B2_ENDPOINT` | S3 endpoint hostname, without protocol |
| `B2_REGION` | Backblaze region code |
| `DASHBOARD_PASSWORD_HASH` | Scrypt password hash in `salt:hash` format |
| `SESSION_SECRET` | Long random secret for signing session tokens |

`B2_ENDPOINT` should resemble:

```text
s3.us-west-004.backblazeb2.com
```

Do not include `https://`.

## Create the Dashboard Password

Generate a Scrypt password hash with Node.js:

```bash
node -e "const c=require('crypto');const s=c.randomBytes(16).toString('hex');const h=c.scryptSync(process.argv[1],s,64).toString('hex');console.log(s+':'+h)" 'YOUR_PASSWORD'
```

Set the output as `DASHBOARD_PASSWORD_HASH`.

For example:

```dotenv
DASHBOARD_PASSWORD_HASH=salt-value:hexadecimal-password-hash
SESSION_SECRET=replace-with-a-long-random-secret
```

## Production Build

```bash
npm run build
npm start
```

## Deployment

The application can be deployed directly to Vercel or another Next.js-compatible platform.

Add all variables from `.env.example` to the deployment environment.

For Vercel:

```bash
npx vercel
```

After deployment:

1. Add the deployment domain to the Backblaze CORS configuration.
2. Configure all environment variables.
3. Redeploy the application.
4. Sign in using the configured dashboard password.

## Object Layout

Files are stored under one of two prefixes:

```text
public/...
private/...
```

Public files can be downloaded or opened directly. Private files require an authenticated dashboard session or a valid signed sharing link.

Empty folders are represented using a `.keep` object and are hidden from normal file listings.

## Security

- Private content requires a signed authenticated session.
- Passwords are verified with Scrypt and timing-safe comparison.
- Sessions are signed using HMAC-SHA256.
- Session cookies use `HttpOnly`, `Secure`, and `SameSite=Lax`.
- Private sharing links expire after 24 hours by default.
- Object keys are sanitized before S3 operations.
- S3 credentials remain on the server.

## License

No license is currently specified. All rights remain with the repository owner unless a license is added.
