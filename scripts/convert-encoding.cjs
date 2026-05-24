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

const projectRoot = path.resolve(__dirname, '..');

for (const file of files) {
  const fullPath = path.resolve(projectRoot, file);
  // ...
}

const dashboardPath = path.resolve(projectRoot, 'src/pages/DashboardOverview.tsx');
try {
  let dash = fs.readFileSync(dashboardPath, 'utf8');
  const open = (dash.match(/{/g) || []).length;
  const close = (dash.match(/}/g) || []).length;
  if (open > close) {
    const trimmed = dash.trimEnd();
    if (!trimmed.endsWith('}')) {
      dash = dash.replace(/\s*$/, '') + '\n}\n';
      fs.writeFileSync(dashboardPath, dash, 'utf8');
      console.log(`Added missing closing brace to DashboardOverview.tsx (${open} vs ${close})`);
    }
  }
} catch (e) {
  console.error(`Error fixing DashboardOverview: ${e.message}`);
}
