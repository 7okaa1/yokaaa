// ===== Mahmoud: edit everything here =====
const CONFIG = {
  START_YEAR: 2026,
  MONTH: 11,          // December (months start at 0)
  START_DAY: 21,
  END_DAY: 31,
  UNLOCK_ALL: false,  // change to true to gift the whole cabinet unlocked
  MUSIC: "https://open.spotify.com/track/6g95dK7o7vVh8ZCnDAseU5?si=4419277837644a72",  // background song in the same folder ("" = none)
  MUSIC_VOLUME: 0.25, // 0 (silent) to 1 (full)
  SENDER_NAME: "Mahmoud",
  RECIPIENT_NAME: "Yara",
  THEME_TEXT: {
    hero: "I have something special for you, Yara...",
    title: "11 Little Surprises, Just For You",
    allOpen: "All 11 surprises are unlocked! Happy New Year, Yara ✨"
  }
};

// c = drawer color, light = dark numeral. p = letter paragraphs.
const DRAWERS = [
{ day:21, c:"#ebe0e6", light:true, type:"letter", title:"The Story Begins", emoji:"✨", sub:"Day one of our eleven",
  greet:"Hey, My Favorite Person",
  p:["I could have sent you a “Happy New Year!” text with three fireworks and called it a day. You’d have replied with four, and that would have been that.",
     "But a friendship like ours deserves more than copy and paste. You’ve been there through the boring Tuesdays and the big plot twists, and that kind of steady is rare.",
     "So I built you a cabinet. Eleven drawers, one a day, each holding a little proof that I notice and I’m grateful."] },

{ day:22, c:"#c2416f", type:"flipcards", title:"6 Reasons You’re Irreplaceable", emoji:"💎", sub:"Day two of our eleven",
  greet:"Exhibit A through F",
  p:["I tried to keep this list short. Tap each card for the evidence."],
  cards:[["Unfiltered Honesty","You tell me the truth, even when I was clearly fishing for a compliment."],
    ["Top-Tier Laugh Therapy","One sentence from you and my terrible day becomes a comedy."],
    ["Silent-Call Comfort","We can say nothing for ten minutes and it still helps."],
    ["Day-One Loyalty","You’re on my side first and ask for details second."],
    ["The Calm in Chaos","When I’m spiraling, you’re the one asking if I’ve eaten."],
    ["Zero-Judgment Vault","What goes in never comes out. Mostly because you forget it. Kidding."]] },

{ day:23, c:"#5d426c", type:"memories", title:"Our Memory Wall", emoji:"📸", sub:"Day three of our eleven",
  greet:"Remember when?",
  p:["My favorite chapters were rarely planned. They just happened, and you happened to be in all the good ones."],
  photos:[ // drop files next to index.html, e.g. image:"photo1.jpg"
    { image:"photo_2026-12-27_01-57-28 (2).jpg", caption:"That day we laughed until we couldn’t breathe" },
    { image:"photo_2026-12-27_01-57-28 (3).jpg", caption:"Random late-night plans that turned legendary" },
    { image:"photo_2026-12-27_01-57-28.jpg", caption:"Through every plot twist, still right here" }] },

{ day:24, c:"#6d5a7e", type:"jar", title:"Inside Jokes & Little Truths", emoji:"🫙", sub:"Day four of our eleven",
  greet:"Reach into the jar",
  p:["Scientifically collected over many years of nonsense."],
  notes:["“I’m five minutes away” has never once been true for either of us.",
    "We can turn a two-minute story into a three-hour documentary.",
    "One look across a room and we both have to leave.",
    "Our plans are 90% “we should” and 10% legendary.",
    "You know my food order and my excuses by heart.",
    "If we ever explain our jokes to outsiders, we’ll sound completely unwell."] },

{ day:25, c:"#dad4e8", light:true, type:"playlist", title:"Songs That Feel Like Our Friendship", emoji:"🎧", sub:"Day five of our eleven",
  greet:"Press play, Bestie",
  p:["Four moods that sound like us. Volume up, dignity optional."],
  songs:[ // paste Spotify or YouTube links into url
     { title:"NANO", mood:"descipre you", url:"https://open.spotify.com/track/6yrZoKcoa7EIx7e7uCCmPW?si=02b9a27bc0ab4ffc" },
    { title:"ashan habeby", mood:"Pure nostalgia", url:"https://open.spotify.com/track/47KL0buSc2RfvEARcAwj3r?si=b7bc9acb18a44073" },
    { title:"ya layale", mood:"Hard-day rescue", url:"https://open.spotify.com/track/2EmLwhd0RfEyFQjXNIenJG?si=cab059b3cc114c78" },
    { title:"kalam 3eneh", mood:"Kitchen dance party", url:"https://open.spotify.com/track/6g95dK7o7vVh8ZCnDAseU5?si=ab82584669064dc2" }] },


{ day:26, c:"#8d7f97", type:"coupons", title:"Official Best-Friend Vouchers", emoji:"🎟️", sub:"Day six of our eleven",
  greet:"Legally binding (emotionally)",
  p:["No expiry date. Screenshots accepted as proof."],
  coupons:["Emergency Rant Session: Zero Interruption","Coffee & Dessert On Me","One Free “You Were Right” Pass","Zero-Excuse Spontaneous Hangout"] },

{ day:27, c:"#798ba8", type:"quiz", title:"The Official Bestie Check", emoji:"🧠", sub:"Day seven of our eleven",
  greet:"Pop quiz!",
  p:["No studying. You’ve had years."],
  quiz:[ // right = index of the winning answer (0, 1, 2)
    { q:"It’s 2 a.m. and something happened. What now?", a:["Wait politely until morning","Call. Immediately.","Send a vague emoji"], right:1 },
    { q:"One of us has a truly terrible idea. The other says…", a:["“Absolutely not.”","“Have you considered therapy?”","“Fine, but I’m coming.”"], right:2 },
    { q:"What keeps this friendship alive?", a:["Loyalty, snacks and nonsense","A strict meeting schedule","Good luck alone"], right:0 }],
  yes:"100% locked in, obviously!", no:"Bold answer. The committee disagrees." },

{ day:28, c:"#a46b8b", type:"gratitude", title:"Things I Never Say Enough", emoji:"🤍", sub:"Day eight of our eleven",
  greet:"A serious one, for once",
  p:["You show up. When life gets loud and everyone has a good reason to be busy, you still find a way to check on me.",
     "On the days I don’t believe in myself, you do it for me, calmly, as if it were obvious. I’ve borrowed your faith in me more times than you know.",
     "We’ve grown through different versions of ourselves, and you stayed beside me through them all. Thank you. I don’t say it enough."] },

{ day:29, c:"#4f3560", type:"wishes", title:"My Wishes For Your Next Chapter", emoji:"🏮", sub:"Day nine of our eleven",
  greet:"Light them one by one",
  p:["Four lanterns, four things I want for your year."],
  wishes:[["Peace of mind","Quiet mornings, lighter thoughts and rest without guilt."],
    ["Proud milestones","Wins that make you stop and say, “I really did that.”"],
    ["Effortless laughter","The kind that ambushes you on an ordinary day."],
    ["People who treasure you","Even half as much as you deserve would be a lot."]] },

{ day:30, c:"#453056", type:"timecapsule", title:"One Promise Before Midnight", emoji:"⏳", sub:"Day ten of our eleven",
  greet:"One day to go",
  p:["Here’s my promise: however busy next year gets, you won’t have to wonder whether I’m around. Call, and I’ll answer, or call back with snacks.",
     "Now your turn. Leave a note for future us."] },

{ day:31, c:"#cdbfd8", light:true, type:"finale", title:"Happy New Year, Yara", emoji:"🎆", sub:"The Final Day · Day eleven of our eleven",
  greet:"We made it, Partner in Crime",
  p:["Another year, and somehow you’re still putting up with me. That might be the most impressive achievement of all.",
     "When I look back over the years, the details blur: which café, which crisis, which ridiculous plan. What stays clear is that you were there. You made good days louder and bad days survivable.",
     "I don’t know what next year holds. I do know I’d like to walk into it the way we always have: side by side, teasing each other, cheering each other on.",
     "Happy New Year, Yara. Thank you for being my lifelong friend."],
  signoff:"Forever your best friend, Mahmoud." }
];
