// Status lines, by the viewer's own clock. Add, remove or reword any line. Keep each under about 26 characters.
const STATUSES={
  morning:['Do not disturb.','Five more minutes.','Up early. Blame TRBL.','Coffee first, TRBL second.','Inbox can wait.','Commute soundtrack.','Camera off, sound on.'],   // 5am to noon
  afternoon:['Turn up the TRBL.','Skipping class.','brb, found a new song.','On my lunch break.','Meeting muted. TRBL on.','Back from lunch. Mostly.','Out of office (mentally).'],       // noon to 5pm
  evening:['Looking for TRBL?','Here comes TRBL.','Homework can wait.','Getting ready, volume up.','Clocked out. Turned up.','Dinner and a video.','Off the clock.'],      // 5pm to 10:59pm
  late:['You’re in TRBL now.','Don’t tell my mom.','One more video.','Should be asleep.','Alarm’s set. Still here.','Work in six hours.','Last one. For real.']                 // 10:59pm to 5am, and always on After Dark
};
