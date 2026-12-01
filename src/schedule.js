// Calendar reminders from schedule.json (school's monthly schedule).
// dueReminders() returns the entries that fall today or tomorrow and have not been sent yet.
const fs = require('fs');
const path = require('path');

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const SCHEDULE = path.join(__dirname, '..', 'schedule.json');

function loadEntries() {
  try { return JSON.parse(fs.readFileSync(SCHEDULE, 'utf8')).entries || []; } catch { return []; }
}

// today: "dd-mm-yyyy" (India time, as the rest of the program uses)
function dueReminders(today, reminded, roll) {
  const [d, m, y] = today.split('-').map(Number);
  const t = Date.UTC(y, m - 1, d);
  const out = [];
  for (const e of loadEntries()) {
    if (reminded.has(e.id)) continue;
    const [ey, em, ed] = e.date.split('-').map(Number);
    const when = new Date(Date.UTC(ey, em - 1, ed));
    const diff = Math.round((when - t) / 864e5);
    if (diff < 0 || diff > 1) continue;
    let text = e.text;
    if (e.rolls) {
      if (!(roll >= e.rolls[0] && roll <= e.rolls[1])) continue;
      text += ` Roll nos ${e.rolls[0]} to ${e.rolls[1]} are on this day; roll ${roll} is in this group.`;
    }
    const label = diff === 0 ? 'Today' : 'Tomorrow';
    const dd = `${DAYS[when.getUTCDay()]} ${String(ed).padStart(2, '0')}-${String(em).padStart(2, '0')}-${ey}`;
    out.push({ id: e.id, text: `${label} (${dd}): ${text}` });
  }
  return out;
}

module.exports = { dueReminders, loadEntries };
