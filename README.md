# Personal Archive

A self-hosted file manager for one person. Files sit in a private Backblaze B2 bucket, and a small Next.js app on Vercel handles login, folders, search, sharing and previews. Anyone can browse the public folder. Only the owner sees the rest.

Live: https://files.dinesh8778.dpdns.org

## What it does

- Browse, search and download public files without an account.
- Log in with one password to open the private space and manage everything.
- Create folders, rename or delete items, and drag them into other folders.
- Move any file or folder between the public and private spaces.
- Upload with the button or by dropping files on the page. Uploads go from the browser straight to B2.
- Copy a permanent link for a public file, or a link that expires after 24 hours for a private one.
- See a storage meter at the top of every page, split by file type.
- Preview files in the browser, read-only: images, PDF, audio, video, Word (.docx), Excel (.xlsx), plain text and source code.

## How it works

The bucket is never public, and the browser never sees the B2 credentials. To upload, the server checks your login cookie and signs a PUT URL that lasts 10 minutes. The browser sends the file to that URL.

Downloads go through one route, `/f/<key>`. For a public file it redirects to a signed URL that lasts 60 seconds. For a private file it requires either the login cookie or a share token. A share token is a string holding the file key and an expiry time, signed with HMAC, so it can't be altered.

Folders don't exist in B2. They are key prefixes such as `public/photos/` and `private/cv/`. An empty folder is kept alive by a zero-byte `.keep` object. Renaming and moving copy the object to its new key and delete the old one.

Login is a single password. Only its scrypt hash is stored, in an environment variable. The session cookie is HMAC-signed, HttpOnly and lasts 7 days. There is no database.

## Stack

Next.js 15 (App Router), React 19, the AWS SDK v3 pointed at B2's S3-compatible API, `docx-preview` and `read-excel-file` for previews, hosted on Vercel.

## Setup

### 1. Backblaze B2

Create a private bucket. Create an application key limited to that bucket with read and write access, and note the key ID, the key, the bucket name, and the S3 endpoint (for example `s3.us-east-005.backblazeb2.com`). The region is the middle part of the endpoint (`us-east-005`).

### 2. CORS for browser uploads

The console's built-in CORS options did not cover uploads in my setup, so set the rule with the B2 command line tool. The key you authorize with needs the `writeBuckets` permission.

```bash
b2 account authorize
b2 bucket update --cors-rules '[{"corsRuleName":"archive","allowedOrigins":["*"],"allowedHeaders":["*"],"allowedOperations":["s3_put","s3_get","s3_head"],"exposeHeaders":["ETag"],"maxAgeSeconds":3600}]' YOUR_BUCKET allPrivate
```

On Windows Command Prompt, escape the inner double quotes with backslashes. The `*` origin is acceptable here because every request still needs a signed URL.

### 3. Environment variables

Copy `.env.example` to `.env.local` and fill it in:

```
B2_KEY_ID=
B2_APPLICATION_KEY=
B2_BUCKET=
B2_ENDPOINT=            # host only, no https://
B2_REGION=
DASHBOARD_PASSWORD_HASH=
SESSION_SECRET=
```

Generate the password hash and the session secret:

```bash
node -e "const c=require('crypto');const s=c.randomBytes(16).toString('hex');console.log(s+':'+c.scryptSync(process.argv[1],s,64).toString('hex'))" "your-password"
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 4. Run it

```bash
npm install
npm run dev
```

Open http://localhost:3000.

### 5. Deploy

Push the repository to GitHub, import it in Vercel, and add the same seven variables before the first deploy. For a custom subdomain, add it under the project's Domains settings and create the CNAME record Vercel shows at your DNS provider. Changing an environment variable later needs a redeploy.

## Project layout

```
app/
  page.js            file manager UI
  Viewer.js          read-only preview
  f/[...key]/        download and share-link route
  api/
    login, logout, me
    list             folder listing and search
    usage            storage totals by type
    upload-url       signed upload URLs
    manage           create folder, move, rename, delete, share
lib/
  auth.js            signed tokens (Web Crypto)
  session.js         login check for route handlers
  b2.js              S3 client
  ops.js             listing, move, path cleaning
  types.js           icon labels and usage categories
  viewKind.js        which files can be previewed
```

## Limits and things to know

- The free B2 tier covers 10 GB of storage, and downloads are free up to a multiple of what you store. Check Backblaze's current pricing before relying on it.
- Uploading a file with the same name in the same folder replaces the old one.
- File names are cleaned: anything other than letters, digits, dots, dashes and spaces becomes an underscore.
- A share link can't be cancelled on its own. Changing `SESSION_SECRET` invalidates all of them and logs everyone out.
- Moving or deleting a large folder works object by object and can hit the 60-second function limit on Vercel.
- The usage meter lists the whole bucket (cached for 30 seconds). That is fine for a personal archive and slow for tens of thousands of files.
- Visitors can see the total storage used and its split by file type, including private files, but never names or paths.
- `.doc`, `.xls`, PowerPoint files and archives can't be previewed and download instead.
- There is one owner account. Multiple users and per-file permissions are not supported.

Never commit `.env.local`. It holds the B2 key.

## Author

Dinesh Kumar, https://github.com/Dinesh8778
