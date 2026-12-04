/**
 * Google Drive upload + Gmail send for content packs.
 */
import { google } from 'googleapis';
import fs from 'fs';
import path from 'path';
import 'dotenv/config';

export const DRIVE_SCOPES = [
  'https://www.googleapis.com/auth/drive.file',
  'https://www.googleapis.com/auth/gmail.send',
];

async function getAuth() {
  const serviceKeyEnv = process.env.GOOGLE_SERVICE_ACCOUNT_KEY;
  const serviceKeyPath =
    serviceKeyEnv || path.resolve(__dirname, '..', '..', 'secrets', 'google-service-account.json');

  const useServiceAccount =
    process.env.GOOGLE_USE_SERVICE_ACCOUNT === 'true' && fs.existsSync(serviceKeyPath);

  if (useServiceAccount) {
    const auth = new google.auth.GoogleAuth({
      keyFile: serviceKeyPath,
      scopes: DRIVE_SCOPES,
    });
    return await auth.getClient();
  }

  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const refreshToken = process.env.GOOGLE_REFRESH_TOKEN;

  if (!clientId || !clientSecret || !refreshToken) {
    throw new Error(
      'Missing Google credentials. Set GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REFRESH_TOKEN (run: npx tsx src/scripts/gdrive-auth.ts).'
    );
  }

  const oauth2 = new google.auth.OAuth2(clientId, clientSecret);
  oauth2.setCredentials({ refresh_token: refreshToken });
  return oauth2;
}

export function parentFolderId(): string {
  const id = process.env.GOOGLE_DRIVE_FOLDER_ID;
  if (!id) {
    throw new Error('Missing GOOGLE_DRIVE_FOLDER_ID in .env');
  }
  return id;
}

export async function getDrive() {
  const auth = await getAuth();
  return google.drive({ version: 'v3', auth: auth as never });
}

export async function getGmail() {
  const auth = await getAuth();
  return google.gmail({ version: 'v1', auth: auth as never });
}

async function listChildFolders(
  drive: ReturnType<typeof google.drive>,
  parentId: string,
  name: string
): Promise<string | null> {
  const q = [
    `'${parentId}' in parents`,
    `mimeType='application/vnd.google-apps.folder'`,
    `name='${name.replace(/'/g, "\\'")}'`,
    'trashed=false',
  ].join(' and ');
  const res = await drive.files.list({
    q,
    fields: 'files(id, name)',
    supportsAllDrives: true,
    includeItemsFromAllDrives: true,
    pageSize: 5,
  });
  return res.data.files?.[0]?.id ?? null;
}

export async function findOrCreateFolder(
  drive: ReturnType<typeof google.drive>,
  name: string,
  parentId: string
): Promise<string> {
  const existing = await listChildFolders(drive, parentId, name);
  if (existing) return existing;

  const res = await drive.files.create({
    requestBody: {
      name,
      mimeType: 'application/vnd.google-apps.folder',
      parents: [parentId],
    },
    fields: 'id',
    supportsAllDrives: true,
  });
  return res.data.id!;
}

async function uploadFileToFolder(
  drive: ReturnType<typeof google.drive>,
  filePath: string,
  folderId: string
): Promise<void> {
  const fileName = path.basename(filePath);
  let mimeType = 'application/octet-stream';
  if (fileName.endsWith('.png')) mimeType = 'image/png';
  else if (fileName.endsWith('.jpg') || fileName.endsWith('.jpeg')) mimeType = 'image/jpeg';
  else if (fileName.endsWith('.txt')) mimeType = 'text/plain';

  await drive.files.create({
    requestBody: {
      name: fileName,
      parents: [folderId],
    },
    media: {
      mimeType,
      body: fs.createReadStream(filePath),
    },
    supportsAllDrives: true,
  });
}

export async function folderHasSentMarker(drive: ReturnType<typeof google.drive>, folderId: string): Promise<boolean> {
  const q = `'${folderId}' in parents and name='SENT.txt' and trashed=false`;
  const res = await drive.files.list({ q, fields: 'files(id)', pageSize: 1, supportsAllDrives: true });
  return (res.data.files?.length ?? 0) > 0;
}

export async function writeSentMarker(drive: ReturnType<typeof google.drive>, folderId: string): Promise<void> {
  const tmp = path.join(process.cwd(), '.drive-sent-marker.txt');
  fs.writeFileSync(tmp, `sent at ${new Date().toISOString()}\n`);
  await uploadFileToFolder(drive, tmp, folderId);
  fs.unlinkSync(tmp);
}

export async function readDriveFileText(
  drive: ReturnType<typeof google.drive>,
  parentId: string,
  fileName: string
): Promise<string | null> {
  const q = `'${parentId}' in parents and name='${fileName.replace(/'/g, "\\'")}' and trashed=false`;
  const list = await drive.files.list({ q, fields: 'files(id)', pageSize: 1, supportsAllDrives: true });
  const id = list.data.files?.[0]?.id;
  if (!id) return null;
  const res = await drive.files.get({ fileId: id, alt: 'media' }, { responseType: 'text' });
  return res.data as string;
}

export async function writeDriveFileText(
  drive: ReturnType<typeof google.drive>,
  parentId: string,
  fileName: string,
  content: string
): Promise<void> {
  const q = `'${parentId}' in parents and name='${fileName.replace(/'/g, "\\'")}' and trashed=false`;
  const list = await drive.files.list({ q, fields: 'files(id)', pageSize: 1, supportsAllDrives: true });
  const existingId = list.data.files?.[0]?.id;
  const media = { mimeType: 'application/json', body: content };
  if (existingId) {
    await drive.files.update({
      fileId: existingId,
      media,
      supportsAllDrives: true,
    });
    return;
  }
  await drive.files.create({
    requestBody: {
      name: fileName,
      parents: [parentId],
    },
    media,
    supportsAllDrives: true,
  });
}

export interface DriveSubfolderUpload {
  /** e.g. carousel, stories, feed */
  name: string;
  filePaths: string[];
}

/** Upload pack folders; returns web link to day folder. */
export async function uploadContentPack(
  dayFolderName: string,
  subfolders: DriveSubfolderUpload[],
  rootFiles: string[] = []
): Promise<string> {
  const drive = await getDrive();
  const parent = parentFolderId();
  const dayFolderId = await findOrCreateFolder(drive, dayFolderName, parent);

  for (const sub of subfolders) {
    if (sub.filePaths.length === 0) continue;
    const subId = await findOrCreateFolder(drive, sub.name, dayFolderId);
    for (const filePath of sub.filePaths) {
      console.log(`  ↑ ${sub.name}/${path.basename(filePath)}`);
      await uploadFileToFolder(drive, filePath, subId);
    }
  }

  for (const filePath of rootFiles) {
    console.log(`  ↑ ${path.basename(filePath)}`);
    await uploadFileToFolder(drive, filePath, dayFolderId);
  }

  return `https://drive.google.com/drive/folders/${dayFolderId}`;
}

export async function sendGmailPack(options: {
  subject: string;
  bodyText: string;
  driveFolderUrl: string;
  attachmentPaths: string[];
}): Promise<void> {
  const to = process.env.NOTIFY_EMAIL;
  if (!to) {
    throw new Error('Missing NOTIFY_EMAIL in .env');
  }

  const from = to;
  const fullBody = `${options.bodyText.trim()}\n\n${options.driveFolderUrl}`;
  const boundary = `boundary_${Date.now()}`;
  const lines: string[] = [
    `To: ${to}`,
    `From: ${from}`,
    `Subject: =?UTF-8?B?${Buffer.from(options.subject, 'utf8').toString('base64')}?=`,
    'MIME-Version: 1.0',
    `Content-Type: multipart/mixed; boundary="${boundary}"`,
    '',
    `--${boundary}`,
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: 7bit',
    '',
    fullBody,
  ];

  for (const filePath of options.attachmentPaths) {
    const filename = path.basename(filePath);
    const mime = filename.endsWith('.jpg') ? 'image/jpeg' : 'image/png';
    lines.push(
      `--${boundary}`,
      `Content-Type: ${mime}; name="${filename}"`,
      `Content-Disposition: attachment; filename="${filename}"`,
      'Content-Transfer-Encoding: base64',
      '',
      fs.readFileSync(filePath).toString('base64')
    );
  }

  lines.push(`--${boundary}--`);

  const raw = Buffer.from(lines.join('\r\n'))
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');

  const gmail = await getGmail();
  await gmail.users.messages.send({
    userId: 'me',
    requestBody: { raw },
  });
}

/**
 * Legacy week upload (render:week --upload).
 */
export async function uploadToDrive(outputDir: string, folderName: string): Promise<string> {
  const carouselDir = path.join(outputDir, 'carousel');
  const storiesDir = path.join(outputDir, 'stories');
  const subfolders: DriveSubfolderUpload[] = [];

  if (fs.existsSync(carouselDir)) {
    subfolders.push({
      name: 'carousel',
      filePaths: fs
        .readdirSync(carouselDir)
        .filter((f) => f.endsWith('.png'))
        .sort()
        .map((f) => path.join(carouselDir, f)),
    });
  }
  if (fs.existsSync(storiesDir)) {
    subfolders.push({
      name: 'stories',
      filePaths: fs
        .readdirSync(storiesDir)
        .filter((f) => f.endsWith('.png'))
        .sort()
        .map((f) => path.join(storiesDir, f)),
    });
  }

  const captionPath = path.join(outputDir, 'caption.txt');
  const rootFiles = fs.existsSync(captionPath) ? [captionPath] : [];
  return uploadContentPack(folderName, subfolders, rootFiles);
}