// Seed the LabDesk database with realistic help desk tickets.
//
//   node seed.js
//
// Safe to re-run: it clears the tickets table first and resets the id
// sequence, so you always end up with exactly this set of tickets.

const path = require('path');
const fs = require('fs');
const db = require('./db');

// --- Read ad_users.json (BOM-aware) -------------------------------------
// PowerShell's Out-File / ConvertTo-Json default to UTF-16 LE on Windows,
// so detect the byte-order mark rather than assuming UTF-8.
function readTextFile(filePath) {
  const buf = fs.readFileSync(filePath);
  if (buf[0] === 0xff && buf[1] === 0xfe) return buf.toString('utf16le').slice(1);
  if (buf[0] === 0xfe && buf[1] === 0xff) return buf.swap16().toString('utf16le').slice(1);
  if (buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf) return buf.toString('utf8').slice(1);
  return buf.toString('utf8');
}

const users = JSON.parse(readTextFile(path.join(__dirname, 'ad_users.json')));
const validSam = new Set(users.map((u) => u.SamAccountName));

// --- Helpers ------------------------------------------------------------
// Produce a 'YYYY-MM-DD HH:MM:SS' UTC string, matching SQLite datetime('now').
function ts(daysAgo, hour = 9) {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - daysAgo);
  d.setUTCHours(hour, 15, 0, 0);
  return d.toISOString().slice(0, 19).replace('T', ' ');
}

// --- Seed data ----------------------------------------------------------
// requester values are real SamAccountNames from ad_users.json.
const tickets = [
  {
    title: 'Password reset request',
    description:
      'User forgot their Windows password after returning from vacation and cannot sign in to their workstation.',
    requester: 'jsmith',
    category: 'Accounts',
    priority: 'Low',
    status: 'Resolved',
    notes:
      'Verified identity via manager callback. Reset password and walked user through setting a new one. Confirmed successful login.',
    createdDaysAgo: 9,
    updatedDaysAgo: 9,
  },
  {
    title: 'Account locked out',
    description:
      'Account repeatedly locking after a few minutes. User suspects a stale password cached on their phone.',
    requester: 'sconnor',
    category: 'Accounts',
    priority: 'Medium',
    status: 'Resolved',
    notes:
      'Lockout traced to Exchange ActiveSync on an old phone using the previous password. Removed the device partnership and unlocked the account. No further lockouts in 24h.',
    createdDaysAgo: 7,
    updatedDaysAgo: 6,
  },
  {
    title: 'New hire onboarding - Marketing intern',
    description:
      'HR submitted onboarding for a new intern starting Monday. Needs AD account, mailbox, laptop, and standard Sales distribution lists.',
    requester: 'ewatson',
    category: 'Onboarding',
    priority: 'High',
    status: 'In Progress',
    notes:
      'AD account and mailbox created. Laptop imaging in progress. Still pending: desk phone extension and add to Sales-All DL.',
    createdDaysAgo: 3,
    updatedDaysAgo: 1,
  },
  {
    title: 'Shared folder access request',
    description:
      'User needs read/write access to the \\\\fileserver\\Sales-Contracts shared folder to collaborate on Q3 deals.',
    requester: 'jbond',
    category: 'Access',
    priority: 'Medium',
    status: 'Open',
    notes: 'Logged via portal. Awaiting data-owner approval before granting NTFS permissions.',
    createdDaysAgo: 1,
    updatedDaysAgo: 1,
  },
  {
    title: 'Printer not working - 3rd floor',
    description:
      'The 3rd floor HP printer shows a paper jam error and will not print. Several users affected.',
    requester: 'thardy',
    category: 'Hardware',
    priority: 'Low',
    status: 'Resolved',
    notes:
      'Cleared a jam in the rear duplex unit and replaced the near-empty black toner. Ran two test pages successfully and confirmed with the floor.',
    createdDaysAgo: 6,
    updatedDaysAgo: 6,
  },
  {
    title: 'Software install - Adobe Acrobat Pro',
    description:
      'User requests Adobe Acrobat Pro to edit and combine contract PDFs. Manager has approved the license cost.',
    requester: 'dlee',
    category: 'Software',
    priority: 'Medium',
    status: 'In Progress',
    notes:
      'License assigned in Adobe Admin Console. Push scheduled via software center for tonight. Will confirm activation tomorrow.',
    createdDaysAgo: 4,
    updatedDaysAgo: 2,
  },
  {
    title: 'VPN access request - remote work',
    description:
      'User approved for hybrid work and needs VPN access to reach internal apps from home.',
    requester: 'rgreen',
    category: 'Access',
    priority: 'Medium',
    status: 'Open',
    notes: 'Logged via portal. Pending addition to the VPN-Users security group and MFA enrollment.',
    createdDaysAgo: 2,
    updatedDaysAgo: 2,
  },
  {
    title: 'VPN drops repeatedly - escalate to L2',
    description:
      'Multiple Sales users report the VPN disconnecting every 10-15 minutes since the weekend. Tier-1 troubleshooting has not resolved it.',
    requester: 'mross',
    category: 'Network',
    priority: 'High',
    status: 'Escalated',
    notes:
      'Confirmed reproducible across 4 users on different ISPs, so not client-side. Reinstalled client and updated profile with no change. Escalated to L2 Network team (ref NET-4471) to investigate the VPN concentrator idle-timeout / session limits.',
    createdDaysAgo: 5,
    updatedDaysAgo: 1,
  },
  {
    title: 'Outlook will not open - corrupt profile',
    description:
      'Outlook hangs on the loading screen and then crashes. Webmail works fine, so the issue is local.',
    requester: 'sconnor',
    category: 'Email',
    priority: 'Low',
    status: 'Resolved',
    notes:
      'Recreated the Outlook profile and let the OST re-sync from Exchange. Outlook opens normally and mail is current. User confirmed.',
    createdDaysAgo: 8,
    updatedDaysAgo: 8,
  },
  {
    title: 'MFA setup help for new phone',
    description:
      'User got a new phone and can no longer approve sign-in prompts. Needs the authenticator re-registered.',
    requester: 'thardy',
    category: 'Accounts',
    priority: 'Low',
    status: 'Open',
    notes: 'Logged via portal. Will schedule a quick call to remove the old MFA method and re-enroll.',
    createdDaysAgo: 0,
    updatedDaysAgo: 0,
  },
  {
    title: 'Laptop very slow after update',
    description:
      'Laptop became sluggish after the latest Windows update. High disk usage and long boot times.',
    requester: 'jbond',
    category: 'Hardware',
    priority: 'Low',
    status: 'In Progress',
    notes:
      'Ran disk cleanup and disabled three unnecessary startup apps. Boot time improved. Monitoring for a day before closing; may schedule an SSD health check.',
    createdDaysAgo: 3,
    updatedDaysAgo: 1,
  },
  {
    title: 'Map network drive (S:) missing',
    description:
      'The S: department drive disappeared for an HR user after a reboot and is no longer auto-mapping at logon.',
    requester: 'rgreen',
    category: 'Access',
    priority: 'Medium',
    status: 'Resolved',
    notes:
      'Logon script was referencing a decommissioned server path. Updated the GPO mapping to the new file server and re-ran gpupdate. S: drive maps correctly at logon; verified with user.',
    createdDaysAgo: 10,
    updatedDaysAgo: 9,
  },
];

// --- Validate requesters against the AD user list -----------------------
const unknown = tickets.filter((t) => !validSam.has(t.requester));
if (unknown.length > 0) {
  console.error('Aborting: these requesters are not in ad_users.json:');
  for (const t of unknown) console.error(`  - ${t.requester} ("${t.title}")`);
  process.exit(1);
}

// --- Seed in a single transaction ---------------------------------------
const clear = db.transaction(() => {
  db.exec('DELETE FROM tickets');
  // Reset AUTOINCREMENT so re-runs always produce ids 1..N.
  db.exec("DELETE FROM sqlite_sequence WHERE name = 'tickets'");
});

const insert = db.prepare(`
  INSERT INTO tickets (title, description, requester, category, priority, status, notes, created_at, updated_at)
  VALUES (@title, @description, @requester, @category, @priority, @status, @notes, @created_at, @updated_at)
`);

const seed = db.transaction((rows) => {
  for (const t of rows) {
    insert.run({
      title: t.title,
      description: t.description,
      requester: t.requester,
      category: t.category,
      priority: t.priority,
      status: t.status,
      notes: t.notes,
      created_at: ts(t.createdDaysAgo),
      updated_at: ts(t.updatedDaysAgo, 14),
    });
  }
});

clear();
seed(tickets);

// --- Summary ------------------------------------------------------------
const byStatus = db
  .prepare('SELECT status, COUNT(*) AS n FROM tickets GROUP BY status ORDER BY status')
  .all();

console.log(`Seeded ${tickets.length} tickets.`);
console.log('By status:');
for (const row of byStatus) console.log(`  ${row.status.padEnd(12)} ${row.n}`);
