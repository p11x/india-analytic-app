const fs = require('fs');
const path = require('path');

const files = [
  'src/pages/Compare.tsx',
  'src/pages/DashboardOverview.tsx',
  'src/pages/Forecasting.tsx',
  'src/pages/GlobalMapView.tsx',
  'src/pages/InflationMonetary.tsx',
  'src/pages/SocialDemographics.tsx',
  'src/pages/TradeInvestment.tsx',
];

for (const file of files) {
  const fullPath = path.resolve(__dirname, file);
  try {
    // Read as UTF-16LE (Windows Unicode)
    let content = fs.readFileSync(fullPath, 'utf16le');
    // Trim potential BOM
    if (content.charCodeAt(0) === 0xFEFF) content = content.slice(1);
    // Write back as UTF-8
    fs.writeFileSync(fullPath, content, 'utf8');
    console.log(`Converted: ${file}`);
  } catch (e) {
    console.error(`Error converting ${file}: ${e.message}`);
  }
}

// Special fix for DashboardOverview: ensure brace balance
const dashboardPath = path.resolve(__dirname, 'src/pages/DashboardOverview.tsx');
let dashContent = fs.readFileSync(dashboardPath, 'utf8');
const openBraces = (dashContent.match(/{/g) || []).length;
const closeBraces = (dashContent.match(/}/g) || []).length;
if (openBraces > closeBraces) {
  // Insert missing closing brace before the final export or at end of file
  // Find the last non-whitespace character; if not a '}', add one
  const trimmed = dashContent.trimEnd();
  if (!trimmed.endsWith('}')) {
    dashContent = dashContent.replace(/\s*$/, '') + '\n}\n';
    fs.writeFileSync(dashboardPath, dashContent, 'utf8');
    console.log(`Fixed missing closing brace in DashboardOverview.tsx (${openBraces} vs ${closeBraces})`);
  }
}
