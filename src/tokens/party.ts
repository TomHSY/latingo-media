import fs from 'fs';
import path from 'path';

/** Party graphic charter — aligned with latingo-app `Party` and NEW_GC.png */
export const partyColors = {
  ink: '#0B0B0B',
  surface: '#161616',
  hot: '#FF3E34',
  punch: '#FC5F68',
  butter: '#FFF6AD',
  white: '#FFFFFF',
  textSecondary: '#B8B8B8',
  overlay: 'rgba(11,11,11,0.55)',
} as const;

export const partyTypography = {
  display: 'Funtastic',
  body: "'Questrial', sans-serif",
} as const;

export const questrialFontUrl = 'https://fonts.googleapis.com/css2?family=Questrial&display=swap';

const FUNTASTIC_PATH = path.resolve(__dirname, '..', 'assets', 'fonts', 'Funtastic-Regular.woff2');

function loadFuntasticDataUri(): string | null {
  if (!fs.existsSync(FUNTASTIC_PATH)) return null;
  const b64 = fs.readFileSync(FUNTASTIC_PATH).toString('base64');
  return `data:font/woff2;base64,${b64}`;
}

/** Inline CSS for party templates (embedded Funtastic + Questrial link in head) */
export function getPartyHeadExtraCss(): string {
  const fontUri = loadFuntasticDataUri();
  const fontFace = fontUri
    ? `@font-face {
  font-family: 'Funtastic';
  src: url('${fontUri}') format('woff2');
  font-weight: 400;
  font-style: normal;
  font-display: swap;
}`
    : `@font-face {
  font-family: 'Funtastic';
  src: local('Fredoka One'), local('Fredoka');
  font-weight: 400;
  font-style: normal;
}`;

  return `${fontFace}
.funtastic-fill {
  font-family: 'Funtastic', 'Fredoka', sans-serif;
  font-weight: 400;
  color: ${partyColors.hot};
}
.funtastic-outline {
  font-family: 'Funtastic', 'Fredoka', sans-serif;
  font-weight: 400;
  color: ${partyColors.punch};
}
.questrial {
  font-family: ${partyTypography.body};
}
`;
}

export type LayoutTheme = 'noche' | 'party';