/* ==========================================================================
   SafeSphere — AI Safety Assistant (rule-based)
   Keyword-matched guidance for common emergency categories. This is not a
   real AI model call — it's a fast, offline-friendly assistant that gives
   immediate first-response guidance while the user gets real help on the way.
   ========================================================================== */

const ASSISTANT = {
  rules: [
    {
      keywords: ['fire', 'burning', 'smoke', 'flames'],
      response:
        "FIRE SAFETY GUIDANCE\n" +
        "1. Get out immediately. Don't stop for belongings.\n" +
        "2. Stay low if there's smoke — cleaner air is near the floor.\n" +
        "3. Feel doors before opening. If a door is hot, use another exit.\n" +
        "4. Once outside, call the Fire Service on 16163 or 999.\n" +
        "5. Don't go back in for any reason. Wait for the fire service.",
    },
    {
      keywords: ['medical', 'injur', 'bleeding', 'unconscious', 'breath', 'heart attack', 'choking', 'faint'],
      response:
        "MEDICAL EMERGENCY GUIDANCE\n" +
        "1. Call 999 for an ambulance right away.\n" +
        "2. Check if the person is breathing and responsive.\n" +
        "3. If they're bleeding, apply firm pressure with a clean cloth.\n" +
        "4. If unconscious but breathing, place them in the recovery position on their side.\n" +
        "5. Don't give food or water. Stay with them until help arrives.",
    },
    {
      keywords: ['crime', 'robbery', 'violence', 'attack', 'assault', 'theft', 'gun', 'weapon'],
      response:
        "CRIME / VIOLENCE GUIDANCE\n" +
        "1. Move to a safe location if you can do so without escalating danger.\n" +
        "2. Call the Police on 999 as soon as it's safe to do so.\n" +
        "3. Don't confront an armed or aggressive person directly.\n" +
        "4. Note details that help responders: description, direction, location.\n" +
        "5. If it's safe, help others nearby move away from danger too.",
    },
    {
      keywords: ['earthquake', 'quake', 'tremor'],
      response:
        "EARTHQUAKE GUIDANCE\n" +
        "1. Drop, cover, and hold on — get under sturdy furniture.\n" +
        "2. Stay away from windows, mirrors, and things that can fall.\n" +
        "3. If outdoors, move to an open area away from buildings and poles.\n" +
        "4. After shaking stops, check for injuries and gas leaks before using flames.\n" +
        "5. Be ready for aftershocks. Call 999 if anyone is hurt or trapped.",
    },
    {
      keywords: ['flood', 'flooding', 'water rising', 'cyclone', 'storm'],
      response:
        "FLOOD / STORM GUIDANCE\n" +
        "1. Move to higher ground immediately — don't wait for water to rise further.\n" +
        "2. Avoid walking or driving through moving water.\n" +
        "3. Turn off electricity at the mains if it's safe to reach the switch.\n" +
        "4. Keep phones charged and follow local disaster alerts.\n" +
        "5. Call 999 if you or anyone nearby is trapped or in danger.",
    },
    {
      keywords: ['accident', 'crash', 'collision', 'road'],
      response:
        "ROAD ACCIDENT GUIDANCE\n" +
        "1. Turn on hazard lights and move to a safe spot if you're able to.\n" +
        "2. Call 999 for police and ambulance.\n" +
        "3. Don't move injured people unless they're in immediate danger (e.g. fire risk).\n" +
        "4. Keep traffic warned with a triangle or by waving people around the scene.\n" +
        "5. Note the time, location, and vehicles involved for responders.",
    },
    {
      keywords: ['missing', 'lost person', 'disappeared'],
      response:
        "MISSING PERSON GUIDANCE\n" +
        "1. Call 999 and file a report with your local police station.\n" +
        "2. Share a recent photo and description with responders.\n" +
        "3. Check with people the person was last with, and retrace known routes.\n" +
        "4. Avoid searching alone in unfamiliar or unsafe areas.\n" +
        "5. Use SafeSphere's report form to log details for follow-up.",
    },
  ],

  fallback:
    "I don't have specific guidance for that yet. If this is a life-threatening " +
    "emergency, call 999 right now. You can also submit a full report from the " +
    "'Report emergency' tab so a responder can follow up.",

  respond(message) {
    const text = message.toLowerCase();
    for (const rule of this.rules) {
      if (rule.keywords.some(k => text.includes(k))) {
        return rule.response;
      }
    }
    return this.fallback;
  },
};
