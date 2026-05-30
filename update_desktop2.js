const fs = require('fs');
const path = require('path');

const file = path.join(__dirname, 'src/components/os/Desktop.tsx');
let content = fs.readFileSync(file, 'utf8');

// remove formatClock
content = content.replace(/function formatClock.*?\}\n\n/s, '');

// add imports
content = content.replace(
  "import type { ProgramInstance } from '#/os/types'",
  "import type { ProgramInstance } from '#/os/types'\nimport { DesktopTaskbar } from './DesktopTaskbar'\nimport { MobileTaskbar } from './MobileTaskbar'"
);

// remove now, clock, setNow interval from Desktop.tsx
content = content.replace(/  const \[now, setNow\] = useState\(\(\) => new Date\(\)\)\n\n/, '');
content = content.replace(/  const clock = useMemo\(\(\) => formatClock\(now\), \[now\]\)\n\n/, '');
content = content.replace(/  useEffect\(\(\) => \{\n    const timer = window.setInterval\(\(\) => setNow\(new Daconst fs = require('fs');
const path = require(rvconst path = require('path'