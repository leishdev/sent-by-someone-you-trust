# Decisions
- **Android, not iPhone.** App files can't be installed on an iPhone. Options: iPhone frame, Android frame.
- **Supporting text is #54656F, not #667781.** The brief's grey is only 3.88:1 on the chat background. The new one is 5.06:1.
- **Dark primary buttons use dark text.** White on #00A884 is only 3.03:1; #0B141A is 6.14:1.
- **Palette not confirmed against WhatsApp.** WhatsApp Web would not serve its styles to a script. Check by eye.
- **"Warn your family" in Flow C goes by SMS.** Step 1 turns the internet off, so a WhatsApp message could not be sent.
- **Step 5 says to use another phone or computer,** for the same reason.
- **The details to read out also show on the 1930 and bank call screens.** Otherwise the call would cover them.
- **If the app won't uninstall, D5 does not say "secure".** Sending stays paused.
- **"Your bank"** replaces "State Bank" from the Figma frame C2.
- **Phases were built together.** Phases 1 to 6 share one commit and there is one critique, not one per phase.
- **App files use a neutral grid icon.** The Android robot is a Google mark.
- **The phone is drawn smaller on short laptop screens** so all of it stays visible. Its layout is still 360x780.
- **Flow D is translated too,** so the language switch never does nothing.

## Redesign: WhatsApp for iPhone, dark (December 2026)
- **iPhone frame, Android file.** This replaces the first decision above. The page says so: "Shown on iPhone. This scam file only runs on Android."
- **References are published iPhone images plus Leishemba's Android phone.** Options: wait for iPhone screenshots, or use published ones. Leishemba chose published ones. See WHATSAPP-SPEC.md.
- **Outgoing bubble is #104D36, not #005C4B.** That is the current colour; the older green is from before the redesign.
- **Back button shows no unread count.** The current iPhone reference has a plain round button.
- **Light mode is removed.** Only dark is being matched to a reference.
- **The metal frame and the fade behind the glass bars use gradients.** The page and the app UI do not.
- **The phone leaves about 100px below it, not 40,** to fit the two lines of text under it without scrolling.
- **No Android system screens inside the iPhone.** Install unknown apps, Play Protect, internet settings and App info are gone. A2 and "Opened anyway" end in WhatsApp, and a line beside the phone says what Android does next.
- **Turning off the internet and removing the app are written instructions** with an "I've done it" button, because an iPhone frame can't show Android settings.
- **"Play Protect misses the app" is no longer a scenario.** It only changed a screen that is gone. The blueprint still covers it.
- **"Already opened it? Get help now" also shows on the file after someone opens it anyway.** That is when they need it.
- **The SMS from Papa (D0b) is the one screen that is neither WhatsApp nor a call.** Rohan's account is hacked, so the message has to come another way.
- **Sheets have a close button as well as the grabber,** for people who don't know they can drag.
- **Tab bar says "You", not "Settings".** WhatsApp changed it in March 2026.
- **One blurred layer,** behind the chat's top bar. The other glass parts are solid enough to read without it.

## Fixes and polish (31 December 2026)
- **WhatsApp does warn about app files today.** Meta says so: https://engineering.fb.com/2026/01/27/security/rust-at-scale-security-whatsapp/. The "no warning" line was wrong and is gone everywhere. The concept's claim is now narrower: a general warning doesn't say what the file isn't, or suggest calling the sender.
- **The real warning isn't drawn.** Meta doesn't show it, so Flow A only describes it until there is a screenshot from an Android phone.
- **The SMS to Rohan has no link.** A security link in a text is what a scam looks like. It tells him where to go in WhatsApp instead, so the way from the SMS to "Was this you?" sits beside the phone, not in the message.
- **Flow D does money first.** Pause, internet off, bank, remove the app, internet on, log out the device, PIN, tell people. The first three work offline and the last three can't, so turning the internet back on is a step of its own.
- **If the app won't uninstall, Flow D stops there.** The other steps need the internet, which isn't safe while the app is on the phone. The old version let Rohan carry on.
- **Five seconds, in one constant** (`WAIT_SECONDS` in `data/files.ts`), only for apps, scripts and disguised files nobody has confirmed. To test at 0, 5 and 10. No test has been run, so five is a guess.
- **Archives get the sheet but no wait.** People send zip files for work every day.
- **"Check risky files" is in Settings, never on the warning sheet.** A caller could talk someone into turning it off there. Off removes the sheet and the wait. The label stays.
- **A PDF with extra code gets a label only.** Honest PDFs have code too, such as forms.
- **"This is an app, not an invitation" only appears for the wedding file.** Other files get a heading that is true for them.
- **The blueprint says the check runs on the phone.** Meta's post doesn't state this. It follows from end-to-end encryption.
- **One round button for the prototype controls.** It takes the lowest free spot on the right. The full chat list has none, so there it goes in the top bar.
- **Messages from the prototype replace the clock for two seconds,** where there is never a control.
- **The service worker is gone.** It was only there for demos with poor signal, and its update check is the likeliest cause of "An unknown error occurred when fetching the script". `/sw.js` now only removes the old one.
- **safety-feature.vercel.app is the one address.** The first address redirects to it once this version is live.
- **On the home page the phone never holds the scroll.** In the prototype it does, but only while its content is longer than the screen.

## Final pass (31 December 2026)
Where this list and an older one disagree, this one is right.

**Two spaces left on purpose**
- **The number of people interviewed.** Set `INTERVIEWED` in `data/research.ts` and the home page and blueprint use it. Until then they say "interviews with people aged 40 to 50+".
- **The real WhatsApp warning on Android.** Add it as a new step in Flow A, where `data/flows.ts` marks the place.

**Recovery**
- **One recovery, one file.** `data/recovery.ts` holds both parts for Papa and Rohan. Only the times, the devices and who gets told are different.
- **The way back for Papa ends in a chat (`c-chat`) where the file is gone,** so "Done" doesn't send him back to the file.
- **"No" and "I'm not sure" are one button.** Both lead to the same safe steps.
- **No second question before logging out a device.** The button already names it: "Log out Chrome on Windows".
- **Reporting online is a grey line, not a step.** It can wait until the money is safe.
- **The space for a second choice is always kept,** so the main button is in the same place on every step.
- **Files opened on a computer finish after part one.** The Android steps would be wrong there, and the computer needs checking by someone.
- **On "Your phone still needs fixing" there is a pause mark and "Internet turned off".** It is not finished, so it has no tick.

**Files and calls**
- **An unusual PDF gets a calm sheet with no wait,** no mention of hacking and no "Already opened it?". Honest PDFs can have code in them, such as forms. This replaces the label-only decision above.
- **The reminder after opening changes with the file.** "Don't install it" would be wrong for a file for computers or an archive.
- **A call ends only when someone taps End call,** also when nobody answers.
- **The only thing that moves by itself is the five-second wait.** The SMS reply comes when you press "Show his reply" beside the phone.

**Website**
- **Language, text size and the iPhone and Android note are under Scenarios,** to keep the Steps list short.
- **The bar on phones is 36px taller on the few steps with a link** to what comes next.
- **The page is called Screens and keeps the address `/states`,** so links people already have still work. Old step addresses redirect to the new ones.
- **The toggles for linked devices and for an app that won't uninstall are gone.** Both people now have their own devices, and "It won't uninstall" is a button on the phone.
- **Text that carries on below the edge fades out,** so no line looks cut in half.
- **The phone changes screen before the address does.** Safari's engine sometimes left the address change waiting for seconds, and a tap must show at once.
- **The chat fits itself from the first HTML,** so a slow connection never shows half a message.
- **Pulling a sheet down uses about 20 lines of our own code.** The animation library sometimes missed the finger lifting, and Safari sometimes dragged the heading's text instead of the sheet.
- **On Screens, the first phones are in the HTML and the rest appear one per frame,** so the page answers taps while it fills.
