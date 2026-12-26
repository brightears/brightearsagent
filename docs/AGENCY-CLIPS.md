# DJ clips and photos (/clips/<code>)

26 December 2026. A private page where our DJs send phone videos and photos. Off until its storage and code are set.

## Flow

1. A DJ opens `https://brightears.io/clips/<code>` from a message. English or Thai, no account. A wrong or missing code gives 404.
2. `POST /api/agency/clips` checks the code and the limits and saves the details (`ClipVisit`, `ClipFile`). No file passes through the site.
3. The browser sends each file straight to a private R2 bucket in 8 MB parts, three at a time, through links that last an hour and allow exactly the declared length. A dropped part is tried again by itself; "Try again" goes on where it stopped (`lib/agency/clips-upload.ts`).
4. `complete` asks storage which parts it holds, joins them, checks the total size and reads the first bytes. Anything that is not MOV, MP4, JPG, PNG or HEIC is deleted.
5. On the Mac, the fetch command (records root, `team/builder/tools/clips-fetch/clips_fetch.py`) reads finished visits with the existing `AGENCY_INQUIRY_TOKEN`, downloads through six-hour links, compares size and storage checksum, then acknowledges. Only then are the online copies deleted.

## Private by design

Raw clips can show guests' faces. The bucket is separate from the public photo bucket of `lib/uploads/r2.ts`; the code refuses to run if both names are the same. Never enable the bucket's public development URL or a custom domain. No page, sitemap, robots entry or API shows an upload. The network address is stored only as a hash and removed after the fetch.

The privacy page has its own section, `/privacy#dj-clips`. Change it together with the limits, the retention or who works with the files.

## Limits

| Limit | Value |
|---|---|
| File, visit | 1 GB, 3 GB, 12 files |
| Visits a day | 10 per network, 60 in all |
| Data a day | 20 GB |
| Held online at once | 30 GB, unfinished uploads included |
| Unfinished upload | dropped after a day; files of that visit that did arrive can be fetched |
| Not fetched | deleted after 30 days, details too |

The purge runs with the fetch command, with a new visit (at most once an hour) and with `POST /api/agency/applications/purge`, which the operating desk on the Mac calls once a day. The Render job for `/api/cron/margin-guardrail` was deleted on 9 September 2026, so nothing on Render starts the purge by itself. If the Mac is off, the 30-day rule on the bucket still deletes the files; the details in the database go with the next purge.

## Settings

`CLIPS_R2_ACCOUNT_ID`, `CLIPS_R2_BUCKET`, `CLIPS_R2_ACCESS_KEY_ID`, `CLIPS_R2_SECRET_ACCESS_KEY` (a key for this bucket only) and `CLIPS_UPLOAD_CODE` (12 to 64 letters, digits or hyphens). Changing the code closes the old link at once; uploads already running finish. `CLIPS_R2_TEST_ENDPOINT` works only for this computer's own address.

The bucket needs the CORS policy in `docs/clips-bucket-cors.json` and two lifecycle rules: delete objects after 30 days, and stop unfinished uploads after 2 days.

## Release

Migration `20261226120000_clip_uploads` adds two tables and changes nothing else. Deploying without the settings is safe: the page answers 404 and the routes 503. To undo: remove `CLIPS_UPLOAD_CODE`, or revert the pull request; the empty tables can stay.

## Tests

`tests/agency-clips.test.tsx`, and `tests/agency-clips.integration.ts` with an isolated database. Storage is played by `tests/support/fake-r2.ts`, which checks signatures with its own code and uses the real CORS file. It is not R2: after the bucket exists, send one real video before the link goes to a DJ.

Safari on iPhone converts videos and HEIC photos while they are being chosen, unless the DJ sets Options, Format to Current in the photo picker (seen on iOS 27.2). The page says so on iPhones.
