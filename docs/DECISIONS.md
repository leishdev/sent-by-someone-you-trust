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
- **Open question:** the SMS link to Rohan (B5 to D0b) may teach people to trust links in SMS. The text also gives a path without the link.
- **Phases were built together.** Phases 1 to 6 share one commit and there is one critique, not one per phase.
- **App files use a neutral grid icon.** The Android robot is a Google mark.
- **The mobile "Prototype" chip sits where the status bar would be,** so it never covers a button.
- **The phone is drawn smaller on short laptop screens** so all of it stays visible. Its layout is still 360x780.
- **Flow D is translated too,** so the language switch never does nothing.

## Redesign: WhatsApp for iPhone, dark (December 2026)
- **iPhone frame, Android file.** This replaces the first decision above. The page says so: "Shown on iPhone. The scam file itself only runs on Android."
- **References are published iPhone images plus Leishemba's Android phone.** Options: wait for iPhone screenshots, or use published ones. Leishemba chose published ones. See WHATSAPP-SPEC.md.
- **Outgoing bubble is #104D36, not #005C4B.** That is the current colour; the older green is from before the redesign.
- **Back button shows no unread count.** The current iPhone reference has a plain round button.
- **Light mode is removed.** Only dark is being matched to a reference.
- **The metal frame and the fade behind the glass bars use gradients.** The page and the app UI do not.
- **The phone leaves about 100px below it, not 40,** to fit the two lines of text under it without scrolling.
