// Nimbra's window, redrawn for the web from photos of the real app on its sample mail
// (scripts/shots.mjs), at its own sizes: 1480 × 882, then zoomed to the room there is.
// Every color is one of appVariables' (theme.js).

import { appVariables } from './theme.js';

const WIDE = 1480;
const el = (tag, className, ...inside) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  node.append(...inside.filter((x) => x != null && x !== false));
  return node;
};
const icon = (name, more = '') => {
  const node = el('i', `ni ${more}`);
  node.style.setProperty('--m', `url(${new URL(`icons/${name}.svg`, import.meta.url)})`);
  return node;
};
const press = (className, label, act, ...inside) => {
  const node = el('button', className, ...inside);
  node.type = 'button';
  if (label) node.setAttribute('aria-label', label);
  if (act) node.addEventListener('click', act);
  return node;
};
const face = (initials, tone, more = '') => el('span', `n-face t-${tone} ${more}`, initials);

const CATEGORIES = [['Important', 'inbox'], ['Team', 'users', 4], ['Calendar', 'calendar', 2], ['Newsletters', 'mails', 31], ['Other', 'zap', 23]];
const MAILBOX = [['Starred', 'star'], ['Snoozed', 'clock', 3], ['Scheduled', 'clock-arrow-up', 2], ['Reminders', 'bell', 2], ['Drafts', 'draft', 1], ['Sent', 'send'], ['Done', 'done']];
const LABELS = ['Product', 'Design', 'Finance', 'Travel'];
const LINES = {
  Snoozed: 'Press H on a conversation to put it away until later.',
  Scheduled: 'Messages you Send later wait here until they go.',
  Reminders: 'Press H and pick “Remind me if no reply” to be told when nobody answers.',
};
// The day's thought under Inbox Zero's horizon: a week of the app's year of them.
const THOUGHTS = [
  'The best ideas rarely arrive by email.', 'Go look at the sky. It’s been working on something.', 'Call someone you’d normally email.', 'Take the long way to get coffee.',
  'Follow the thought you didn’t have time for.', 'Start it badly. You can fix it later.', 'Read ten pages of something nobody sent you.',
];

const mails = () => [
  {
    in: 'Important', who: 'Mira, Jo…', name: 'Mira Kovač', address: 'mira@northwind.studio', to: 'Luan Gjokaj, Jonah Reyes, launch@northwind.studio',
    faces: [['', 'amber'], ['MK', 'rose']], face: ['MK', 'violet'], count: 3, unread: true, reply: true, verified: true, tag: ['Needs reply', 'alert'], clip: true,
    title: 'Q4 launch plan, final review', more: 'Attached the deck with the updated timeline. Can you sign off before Friday?', time: '9:41',
    body: '<p>Hi Luan,</p><p>Final deck is attached with the updated timeline. We pushed the public launch to <b>December 9</b> so the new onboarding flow gets one more round of testing. Budget stays exactly where it was.</p><div class="n-note">Two things before Friday: the pricing tiers on slide 14, and a date for the press embargo.</div><p>Thanks,<br>Mira</p>',
    files: [['Q4-Launch-Plan.pdf', 'PDF · 4.2 MB', 'rose'], ['Pricing-tiers.fig', 'Figma · 1.1 MB', 'violet']],
    earlier: [
      { name: 'Mira Kovač', face: ['MK', 'violet'], more: 'First pass of the deck. Timeline still says Nov 28, fixing now.', time: 'Tue', body: '<p>First pass of the deck. Timeline still says <b>Nov 28</b>, fixing now.</p><p>Draft is here: <a>q4-launch-plan</a></p><p>Mira</p>' },
      { name: 'Jonah Reyes', face: ['JR', 'mint'], more: 'Numbers look right to me. Looping Luan in for final sign-off.', time: 'Yesterday', clip: true, body: '<p>Numbers look right to me. Looping Luan in for final sign-off.</p><p>The only open question on my side is the <i>embargo date</i>.</p>' },
    ],
  },
  { in: 'Important', name: 'Stripe', address: 'stripe@example.com', face: ['S', 'graphite'], unread: true, title: 'November payout', more: '€24,180.00 arrives Nov 22 in the account ending 4421.', time: '9:12', body: '<p>Hi Luan,</p><p>Your payout of €24,180.00 is on its way and should arrive on November 22 in the account ending 4421.</p><p>You can see the full breakdown in your dashboard.</p>' },
  { in: 'Important', name: 'Jonah Reyes', address: 'jonah@northwind.studio', face: ['JR', 'amber'], count: 5, unread: true, reply: true, title: 'Component audit', more: 'Two edge cases with focus rings in dark mode, otherwise solid.', time: '8:47', body: '<p>Hey,</p><p>Went through Button and Input end to end. Two edge cases with focus rings in dark mode, otherwise solid.</p><p>I can pair on it tomorrow morning if that works.</p>' },
  { in: 'Important', name: 'Ana Petrović', address: 'ana@example.com', face: ['AP', 'amber'], label: 'Travel', tag: ['Travel', 'sky'], clip: true, title: 'Lisbon offsite', more: 'Flights booked. Everyone lands Thursday afternoon.', time: '7:30', body: '<p>Hi all,</p><p>Flights are booked. Everyone lands Thursday afternoon and the hotel confirmation is inside.</p><p>Dinner on the first night is at 8:30, a short walk from the hotel.</p>' },
  { in: 'Important', name: 'Linear', address: 'linear@example.com', face: ['L', 'sky'], title: '3 issues assigned', more: 'NIM-214 Command palette fuzzy matching, NIM-219 Snooze presets', time: '7:02', body: '<p><b>3 issues</b> were assigned to you in <a>Nimbra</a>.</p><ol><li><b>NIM-214.</b> Command palette fuzzy matching, see <code>palette.rs</code></li><li><b>NIM-219.</b> Snooze presets</li><li><b>NIM-223.</b> Keyboard hints overlap on narrow windows</li></ol><p>Reply to this email directly or view it in Linear.</p>' },
  { in: 'Important', week: true, who: 'Elena, Luan', name: 'Elena Brooks', address: 'elena@example.com', faces: [['', 'sky'], ['EB', 'graphite']], face: ['EB', 'graphite'], count: 2, clip: true, title: 'Nimbra moodboard', more: 'Pulled a few references for the aurora wallpaper and the serif.', time: 'Wednesday', body: '<p>Hi Luan,</p><p>Pulled a few references for the <b>aurora wallpaper</b> and the serif. The <i>italic accent</i> on the last words of a subject line is my favourite detail.</p><h2>What I would keep</h2><ul><li>The violet to rose gradient on the primary button</li><li>Mono for timestamps and <code>keyboard hints</code></li><li>One accent colour per label, nothing more</li></ul>', files: [['aurora-wallpaper.png', 'PNG · 2.5 MB', 'sky'], ['moodboard.pdf', 'PDF · 6.1 MB', 'rose']], earlier: [{ name: 'Luan Gjokaj', face: ['LG', 'sky'], more: 'Could you pull a few references for the wallpaper?', time: 'Mon', body: '<p>Hi Elena,</p><p>Could you pull a few references for the <b>wallpaper</b> and the serif? Anything with an aurora feel is welcome.</p><p>Luan</p>' }] },
  { in: 'Important', week: true, name: 'Daniel Osei', address: 'daniel@example.com', face: ['DO', 'rose'], verified: true, title: 'Contract v3', more: 'Clause 4.2 updated per legal. Ready to countersign when you are.', time: 'Wednesday', body: '<p>Clause 4.2 is updated per legal. Ready to countersign when you are.</p>' },
  { in: 'Important', week: true, name: 'Figma', address: 'figma@example.com', face: ['F', 'violet'], title: 'Elena mentioned you', more: '“Can the unread counts be a touch quieter?”', time: 'Wednesday', body: '<p>“Can the unread counts be a touch quieter?”</p>' },
  { in: 'Calendar', week: true, name: 'Google Calendar', address: 'calendar@example.com', face: ['GC', 'sky'], title: 'Design crit moved', more: 'Now Thursday 2:00 PM, Studio B. Agenda attached.', time: 'Wednesday', clip: true, body: '<p>Design crit is now Thursday 2:00 PM in Studio B. Agenda attached.</p>', files: [['invite.ics', 'Calendar · 612 B', 'sky']] },
  { in: 'Newsletters', week: true, name: 'Notion', address: 'notion@example.com', face: ['N', 'amber'], title: 'Weekly digest: everything that changed', more: '12 pages updated, 4 new comments in Roadmap 2027.', time: 'Tuesday', body: '<p>12 pages updated and 4 new comments in Roadmap 2027.</p>' },
  { in: 'Drafts', week: true, name: 'Daniel Osei', address: 'luan@example.com', face: ['DO', 'graphite'], title: 'Re: Contract v3', more: 'Thanks Daniel, I will countersign this afternoon.', time: 'Wednesday', body: '<p>Thanks Daniel, I will countersign this afternoon.</p><p>Luan</p>' },
];
const TEAM = ['Mira Kovač', 'Jonah Reyes', 'Elena Brooks', 'Daniel Osei'];

/// Draws the window in `host`, zoomed to its width. `live` answers clicks and drops panes
/// where there is little room; without it, it is a picture.
export function replica(host, { live = true } = {}) {
  const all = mails();
  const counts = Object.fromEntries([...CATEGORIES, ...MAILBOX].map(([name, , count]) => [name, count ?? 0]));
  let view = 'Important';
  let tab = 'All';
  let query = '';
  let open = all[0];
  let before = null; // What was open in All, to open again back there.
  const unfolded = new Set();
  const root = el('div', 'nim');
  const side = el('div', 'n-side');
  const list = el('div', 'n-list');
  const reader = el('div', 'n-reader');
  root.append(side, list, reader);
  host.replaceChildren(root);

  const holds = (mail) => {
    if (query) return `${mail.name} ${mail.title} ${mail.more}`.toLowerCase().includes(query);
    if (LABELS.includes(view)) return mail.label === view && mail.in !== 'Deleted';
    if (view === 'Starred') return mail.starred && mail.in !== 'Deleted';
    if (view === 'Team') return mail.in === 'Important' && TEAM.includes(mail.name);
    return mail.in === view;
  };
  const inView = () => all.filter(holds);
  // Under Unread, the open one stays listed once read, until another is opened.
  const listed = () => inView().filter((mail) => query || tab === 'All' || (tab === 'Unread' ? mail.unread || mail === open : mail.reply));

  function go(to) {
    view = to;
    tab = 'All';
    query = '';
    if (!inView().length) counts[view] = 0;
    open = listed()[0] ?? null;
    root.classList.remove('reading');
    draw();
  }
  /// All, Unread or Needs reply. One with nothing in it leaves nothing open.
  function filter(to) {
    if (to === tab) return;
    if (tab === 'All') before = open;
    tab = to;
    if (tab === 'All') open ??= inView().includes(before) ? before : listed()[0] ?? null;
    else {
      if (tab === 'Unread' && !open?.unread) open = null;
      if (!listed().includes(open)) open = listed()[0] ?? null;
    }
    draw();
  }
  function pick(mail) {
    if (mail.in === 'Drafts') return compose(mail);
    open = mail;
    mail.unread = false;
    root.classList.add('reading');
    draw();
    reader.scrollTop = 0;
  }
  function move(mail, to) {
    const at = listed().indexOf(mail);
    if (mail.in === to) return;
    mail.in = to;
    if (to === 'Snoozed') counts.Snoozed += 1;
    const rest = listed();
    if (open === mail) open = rest[Math.min(at, rest.length - 1)] ?? null;
    if (!open) root.classList.remove('reading');
    draw();
  }
  const star = (mail) => {
    mail.starred = !mail.starred;
    draw();
  };

  /* Sidebar */
  const search = el('input');
  search.type = 'text';
  search.placeholder = 'Search mail';
  search.setAttribute('aria-label', 'Search the sample mail');
  search.addEventListener('input', () => {
    query = search.value.trim().toLowerCase();
    open = listed()[0] ?? null;
    draw();
  });
  const places = el('div', 'n-places');
  side.append(
    el('div', 'n-lights', el('b'), el('b'), el('b'), icon('sidebar'), icon('back'), icon('next'), icon('reload')),
    el('label', 'n-search', icon('search'), search, el('kbd', '', '/')),
    places,
    el('div', 'n-spaces', el('span', 'n-home', icon('house')), icon('plus')),
    el('div', 'n-foot', face('LG', 'sky'), el('div', '', el('strong', '', 'Settings'), el('span', '', 'Work · 3 accounts')), icon('settings')),
  );
  function drawPlaces() {
    counts.Important = all.filter((mail) => mail.in === 'Important' && mail.unread).length;
    const place = (name, picture, tint) => press(`n-place ${view === name && !query ? 'on' : ''} ${tint ?? ''}`, null, () => go(name),
      icon(picture), el('span', '', name), counts[name] ? el('em', '', String(counts[name])) : null);
    const head = (words) => el('div', 'n-head', words, icon('down'));
    places.replaceChildren(
      head('Inbox categories'), ...CATEGORIES.map(([name, picture]) => place(name, picture)),
      head('Mailbox'), ...MAILBOX.map(([name, picture]) => place(name, picture)),
      head('Labels'), ...LABELS.map((name, i) => place(name, 'tag', `n-tag${i + 1}`)),
    );
  }

  /* List */
  const short = (text, most) => ([...text].length > most ? `${[...text].slice(0, most - 1).join('').trimEnd()}…` : text);
  function row(mail) {
    const faces = mail.faces
      ? el('span', 'n-faces', face(...mail.faces[0]), face(...mail.faces[1]))
      : face(...mail.face);
    const act = (name, label, to) => press('n-act', `${label} ${mail.title}`, () => move(mail, to), icon(name));
    return el('div', `n-row ${mail === open ? 'on' : ''} ${mail.unread ? 'new' : ''}`,
      press('n-open', `${mail.name}: ${mail.title}`, () => pick(mail)),
      faces,
      el('div', 'n-lines',
        el('div', 'n-who', el('strong', '', mail.who ?? mail.name), mail.count && el('span', 'n-count', String(mail.count)),
          mail.tag && el('span', `n-pill is-${mail.tag[1]}`, el('b'), mail.tag[0]), mail.starred && icon('star-fill', 'n-starred'), el('time', '', mail.time),
          el('span', 'n-acts', act('done', 'Done:', 'Done'), act('clock', 'Snooze', 'Snoozed'), press('n-act', `Remind me about ${mail.title}`, () => move(mail, 'Reminders'), icon('bell')))),
        el('div', 'n-title', el('span', '', short(mail.title, 34)), mail.clip && el('span', 'n-count', icon('clip'))),
        el('div', 'n-more', short(mail.more, 42))));
  }
  /* With nothing to show, as the app's list.rs has it */
  const pictureOf = () => (query ? 'search' : [...CATEGORIES, ...MAILBOX].find(([name]) => name === view)?.[1] ?? 'tag');
  const stage = (title, line, ...more) => el('div', 'n-empty', el('span', 'n-tile', icon(pictureOf())), el('strong', '', title), el('span', '', line), ...more);
  /// The whole mailbox is empty: Inbox Zero in an inbox category, else what it is for.
  function empty() {
    if (!query && CATEGORIES.some(([name]) => name === view)) return zero();
    return stage(query ? 'No results' : `Nothing in ${view}`,
      query ? `Nothing matches “${short(search.value.trim(), 60)}”.` : LINES[view] ?? 'Conversations will show up here.',
      press('n-icon n-corner', 'Write a message', () => compose(), icon('draft')));
  }
  /// The mailbox has mail, but none under this filter.
  const nothing = () => (tab === 'Unread'
    ? el('div', 'n-none', icon('mail-dot'), el('strong', '', `Nothing unread in ${view}`), el('span', '', 'What you have read is still here.'))
    : el('div', 'n-none', icon('reply'), el('strong', '', 'Nothing needs a reply'), el('span', '', 'Everything else is still here.')));
  /// The reader, with nothing open.
  function idle() {
    const unread = inView().filter((mail) => mail.unread).length;
    const hint = (words, ...keys) => el('span', '', ...keys.map((key) => el('kbd', '', key)), words);
    return stage(view, unread ? `${unread === 1 ? 'One' : unread} unread conversation${unread === 1 ? '' : 's'}.` : 'Nothing unread.',
      el('div', 'n-hints', hint('Move', 'J', 'K'), hint('Open', icon('key-enter')), hint('Compose', 'C')));
  }
  /// Inbox Zero: the sun from six to six, then the moon, as high as the clock puts it.
  function zero() {
    const now = new Date();
    const hours = now.getHours() + now.getMinutes() / 60;
    const sun = hours >= 6 && hours < 18;
    const height = Math.sin(Math.PI * ((hours + (sun ? 18 : 6)) % 24) / 12);
    let seed = 7;
    const random = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
    const stars = Array.from({ length: 48 }, () => {
      const [x, y, light] = [random(), random() * 0.42, 0.2 + random() * 0.6];
      const star = el('i', light > 0.7 ? 'big' : '');
      star.style.left = `${x * 100}%`;
      star.style.top = `${y * 100}%`;
      star.style.opacity = light * (sun ? 1 - height : 1);
      return star;
    });
    const body = el('div', `n-body ${sun ? 'is-sun' : 'is-moon'}`, sun ? null : icon('crescent'));
    body.style.top = `calc(${100 - 50 * height}% + ${8 * height}px)`;
    const day = now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
    const node = el('div', 'n-zero', ...stars, el('div', 'n-sky', body, el('span', 'n-over', day)), el('div', 'n-horizon'),
      el('div', 'n-below', el('span', 'n-over', THOUGHTS[now.getDay()])),
      press('n-glass', 'Write a message', () => compose(), icon('draft'), 'Compose', el('kbd', '', 'C')));
    node.setAttribute('role', 'status');
    node.setAttribute('aria-label', 'Inbox zero.');
    return node;
  }
  function drawList() {
    if (!inView().length) {
      list.replaceChildren(empty());
      return;
    }
    const tabs = [['All', 'inbox'], ['Unread', 'mail-dot'], ['Needs reply', 'reply']].map(([name, picture]) => {
      const count = name === 'All' ? 0 : inView().filter((mail) => (name === 'Unread' ? mail.unread : mail.reply)).length;
      const button = press(`n-tab ${tab === name ? 'on' : ''} ${name === 'Needs reply' ? 'late' : ''}`, null, () => filter(name), icon(picture), name, count ? el('em', '', String(count)) : null);
      button.setAttribute('aria-pressed', String(tab === name));
      return button;
    });
    const shown = listed();
    const rows = el('div', 'n-rows');
    for (const [words, week] of [['Today', undefined], ['This week', true]]) {
      const some = shown.filter((mail) => mail.week === week);
      if (some.length) rows.append(el('div', 'n-day', words), ...some.map(row));
    }
    if (!shown.length) rows.append(nothing());
    const top = list.querySelector('.n-rows')?.scrollTop ?? 0;
    list.replaceChildren(el('div', 'n-bar', ...tabs, press('n-icon n-end', 'Write a message', () => compose(), icon('draft'))), rows);
    rows.scrollTop = top;
  }

  /* Reader */
  const mailBody = (html) => {
    const node = el('div', 'n-mail');
    node.innerHTML = html; // The sample mail above, never someone's words.
    return node;
  };
  function drawReader() {
    root.classList.toggle('bare', !inView().length);
    if (!open) {
      reader.replaceChildren(inView().length ? idle() : empty());
      return;
    }
    const mail = open;
    const rows = listed();
    const at = rows.indexOf(mail);
    const step = (by, name, label) => {
      const button = press('n-icon', label, () => pick(rows[at + by]), icon(name));
      button.disabled = !rows[at + by];
      return button;
    };
    const parts = [
      el('div', 'n-bar',
        press('n-icon n-back', 'Back to the list', () => root.classList.remove('reading'), icon('back')),
        el('span', 'n-icon n-book', icon('news')), el('span', 'n-rule'),
        press('n-verb', null, () => move(mail, 'Done'), icon('done'), 'Done'),
        press('n-verb', null, () => move(mail, 'Deleted'), icon('trash'), 'Delete'),
        press('n-verb', null, () => move(mail, 'Snoozed'), icon('clock'), 'Snooze'),
        el('span', 'n-gap'),
        press('n-icon', 'Mark unread', () => {
          mail.unread = !mail.unread;
          draw();
        }, icon('mail-open')),
        press('n-icon', mail.starred ? 'Remove the star' : 'Star', () => star(mail), icon(mail.starred ? 'star-fill' : 'star', mail.starred ? 'n-starred' : '')),
        el('span', 'n-icon', icon('tag')), el('span', 'n-icon', icon('folder-input')), el('span', 'n-icon', icon('more')), el('span', 'n-rule'),
        step(-1, 'up', 'Previous conversation'), step(1, 'down', 'Next conversation')),
      el('div', 'n-subject', el('strong', '', mail.title), icon('unfold')),
    ];
    for (const old of mail.earlier ?? []) {
      const isOpen = unfolded.has(old);
      const fold = press('n-old', null, () => {
        if (isOpen) unfolded.delete(old);
        else unfolded.add(old);
        drawReader();
      }, face(...old.face), el('strong', '', old.name), el('span', 'n-snip', old.more), old.clip && icon('clip'), el('time', '', old.time), icon(isOpen ? 'up' : 'down'));
      fold.setAttribute('aria-expanded', String(isOpen));
      parts.push(fold);
      if (isOpen) parts.push(mailBody(old.body));
    }
    parts.push(
      el('div', 'n-from', face(...mail.face),
        el('div', '', el('div', 'n-name', el('strong', '', mail.name), mail.verified && icon('badge-check', 'n-ok'), el('span', '', mail.address)),
          el('div', 'n-to', `to ${mail.to ?? 'Luan Gjokaj'}`, icon('down'))),
        press('n-icon', 'Reply', () => compose(null, mail), icon('reply')), press('n-icon', 'Reply all', () => compose(null, mail), icon('reply-all')),
        el('span', 'n-icon', icon('forward')), el('span', 'n-icon', icon('more')), mail.clip && icon('clip'), el('time', '', mail.time)),
      mailBody(mail.body));
    if (mail.files) {
      parts.push(el('div', 'n-files', ...mail.files.map(([name, size, tone]) =>
        el('div', 'n-file', el('span', `n-face t-${tone}`, icon('file')), el('div', '', el('strong', '', name), el('span', '', size))))));
    }
    reader.replaceChildren(...parts);
  }

  /* Composer */
  function compose(draft, answer) {
    root.querySelector('.n-compose')?.remove();
    const field = (label, value, placeholder) => {
      const input = el('input');
      input.type = 'text';
      input.value = value;
      input.placeholder = placeholder;
      input.setAttribute('aria-label', label);
      return input;
    };
    const to = field('To', draft ? 'daniel@example.com' : answer?.address ?? '', 'name@example.com');
    const subject = field('Subject', draft?.title ?? (answer ? `Re: ${answer.title}` : ''), 'Subject');
    const text = el('textarea');
    text.placeholder = 'Write your message…';
    text.setAttribute('aria-label', 'Message');
    text.value = draft?.more ?? '';
    const close = () => {
      box.remove();
      list.querySelector('.n-end')?.focus({ preventScroll: true });
    };
    const tools = [['font', 1], ['text-size', 1], 0, ['bold'], ['italic'], ['underline'], ['strikethrough'], ['text-color', 1], 0, ['link'], 0, ['align-left', 1], ['bullets'], ['numbers'], ['outdent'], ['indent'], ['quote'], 0, ['clear-format'], 0, ['undo'], ['redo']];
    const box = el('div', 'n-compose',
      el('div', 'n-line', el('span', '', 'From'), face('L', 'rose', 'tiny'), el('span', 'n-own', 'luan@example.com'), icon('detach'), press('n-icon', 'Close', close, icon('x'))),
      el('div', 'n-line', el('span', '', 'To'), to, el('span', 'n-cc', 'Cc Bcc')),
      el('div', 'n-line', el('span', '', 'Subject'), subject),
      el('div', 'n-tools', ...tools.map((tool) => (tool ? el('span', '', icon(tool[0]), tool[1] && icon('down', 'tiny')) : el('span', 'n-rule')))),
      el('div', 'n-write', text, el('strong', '', 'Luan Gjokaj'), el('span', '', 'UX Engineer & Designer'), el('u', '', 'nimbra.me')),
      el('div', 'n-send', icon('clip'), icon('badge-check'), icon('lock'), el('span', '', 'Sample mode: nothing is sent.'),
        press('n-icon', 'Delete the draft', close, icon('trash')),
        press('n-later', null, close, 'Send later', el('kbd', '', '⇧⌘↵')), press('n-go', null, close, 'Send', el('kbd', '', '⌘↵'))));
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-label', 'New message, a sample');
    box.addEventListener('keydown', (event) => event.key === 'Escape' && close());
    root.append(box);
    (answer || draft ? text : to).focus({ preventScroll: true });
  }

  function draw() {
    if (!query) search.value = '';
    // What had the keyboard's focus keeps it, in the window drawn anew.
    const had = root.contains(document.activeElement) && document.activeElement !== search && document.activeElement;
    const name = had && (had.getAttribute('aria-label') ?? had.textContent);
    drawPlaces();
    drawList();
    drawReader();
    if (name) [...root.querySelectorAll('button')].find((b) => (b.getAttribute('aria-label') ?? b.textContent) === name)?.focus({ preventScroll: true });
  }
  draw();
  if (!live) root.inert = true;

  const fit = () => {
    const width = host.clientWidth;
    if (!width) return;
    const panes = !live || width >= 960 ? 'all' : width >= 620 ? 'two' : 'one';
    root.dataset.panes = panes;
    root.style.zoom = panes === 'all' ? width / WIDE : 1;
  };
  new ResizeObserver(fit).observe(host);
  fit();
  /// Puts one side of a theme on the window.
  const wear = (theme, on) => {
    for (const [name, value] of Object.entries(appVariables(theme, on))) root.style.setProperty(name, value);
    root.style.colorScheme = on;
  };
  return { wear };
}
