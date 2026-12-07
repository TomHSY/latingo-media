/**
 * Render Thursday stages carousel (standalone, opportunistic).
 * Run with: npm run render:thursday-stages
 */
import 'dotenv/config';
import { runThursdayStagesPipeline } from './thursday-stages-pipeline';

async function main() {
  if (process.env.DRY_RUN !== 'false') {
    process.env.DRY_RUN = 'true';
  }

  const result = await runThursdayStagesPipeline({ publish: false });
  if (result.skipped) {
    process.exit(0);
  }
  console.log('\n✅ Thursday stages preview complete. Review PNGs before publishing.');
}

main().catch((err) => {
  console.error('❌ Thursday stages render failed:', err);
  process.exit(1);
});
