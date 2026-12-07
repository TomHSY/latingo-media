/**
 * Publish Thursday stages pack after founder review.
 * Run with: DRY_RUN=false npm run publish:thursday-stages-if-approved
 */
import 'dotenv/config';
import { runThursdayStagesPipeline } from './thursday-stages-pipeline';

async function main() {
  if (process.env.DRY_RUN !== 'false') {
    console.error('❌ Set DRY_RUN=false to publish Thursday stages after founder review.');
    process.exit(1);
  }

  const result = await runThursdayStagesPipeline({ publish: true });

  if (result.skipped) {
    console.log('Nothing to publish.');
    process.exit(0);
  }

  console.log('\n✅ Thursday stages publish complete.');
}

main().catch((err) => {
  console.error('❌ Thursday stages publish failed:', err);
  process.exit(1);
});
