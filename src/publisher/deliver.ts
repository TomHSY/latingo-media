import fs from 'fs';
import path from 'path';
import {
  getDrive,
  findOrCreateFolder,
  folderHasSentMarker,
  writeSentMarker,
  uploadContentPack,
  sendGmailPack,
  parentFolderId,
} from './gdrive';
import { writeJpegsFromPngs } from './jpeg';

export interface DeliverSection {
  subfolder: string;
  pngPaths: string[];
}

export interface DeliverPackOptions {
  dayFolderName: string;
  subject: string;
  captionBody: string;
  sections: DeliverSection[];
  skipIfSent?: boolean;
}

/**
 * Render JPEGs, upload to Drive, email caption + attachments, mark SENT.txt.
 */
export async function deliverPack(options: DeliverPackOptions): Promise<{ sent: boolean; folderUrl?: string }> {
  const dryRun = process.env.DRY_RUN === 'true';
  const allowRepublish = process.env.REPUBLISH === 'true';

  const hasFiles = options.sections.some((s) => s.pngPaths.length > 0);
  if (!hasFiles) {
    console.log('  Nothing to deliver — no images.');
    return { sent: false };
  }

  const tmpRoot = path.join(process.cwd(), 'output', 'deliver-tmp', options.dayFolderName);
  const jpegSections: { subfolder: string; jpegPaths: string[] }[] = [];

  for (const section of options.sections) {
    if (section.pngPaths.length === 0) continue;
    const jpegDir = path.join(tmpRoot, section.subfolder);
    const jpegs = await writeJpegsFromPngs(section.pngPaths, jpegDir);
    jpegSections.push({ subfolder: section.subfolder, jpegPaths: jpegs });
  }

  const allAttachments = jpegSections.flatMap((s) => s.jpegPaths);

  if (dryRun) {
    console.log('\n🧪 DRY_RUN=true — skipping Drive + email.\n');
    console.log(`  Subject: ${options.subject}`);
    console.log('  Caption:\n');
    console.log(options.captionBody);
    allAttachments.forEach((p) => console.log(`  JPEG: ${p}`));
    return { sent: false };
  }

  const drive = await getDrive();
  const dayFolderId = await findOrCreateFolder(drive, options.dayFolderName, parentFolderId());

  if (options.skipIfSent !== false && !allowRepublish) {
    const already = await folderHasSentMarker(drive, dayFolderId);
    if (already) {
      console.log(`⏭ Pack already sent for ${options.dayFolderName} (SENT.txt). Set REPUBLISH=true to resend.`);
      return { sent: false };
    }
  }

  const folderUrl = await uploadContentPack(
    options.dayFolderName,
    jpegSections.map((s) => ({ name: s.subfolder, filePaths: s.jpegPaths }))
  );

  console.log('\n📧 Sending email...\n');
  await sendGmailPack({
    subject: options.subject,
    bodyText: options.captionBody,
    driveFolderUrl: folderUrl,
    attachmentPaths: allAttachments,
  });

  await writeSentMarker(drive, dayFolderId);
  console.log(`\n✅ Delivered to Drive + ${process.env.NOTIFY_EMAIL}`);

  try {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  } catch {
    // ignore cleanup errors
  }

  return { sent: true, folderUrl };
}