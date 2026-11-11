# App Store listing (draft)

Copy these into App Store Connect. Edit anything that doesn't sound like you.

## Basics

| Field | Value |
|---|---|
| Name (30) | ZeroStim |
| Subtitle (30) | Chores and allowance, together |
| Primary category | Lifestyle |
| Secondary category | Productivity |
| Age rating | 4+ (answer "None" to every content question) |
| Price | Free |
| Privacy policy URL | https://zerostim.vercel.app/privacy |
| Support URL | https://zerostim.vercel.app/privacy (swap for a support page or email later) |

Don't put it in the **Kids** category. That category has extra rules (no outside links, parental gates, strict review) and ZeroStim is run by parents.

## Promotional text (170)

Kids check off their chores, a parent signs off, and the weekly allowance takes care of itself. Penny keeps everyone honest.

## Description

ZeroStim turns the chore chart on the fridge into something the whole family actually uses.

Each kid starts the week with their full allowance. Every day's chores add up to that amount. Kids check off what they've done, and Mom or Dad signs off. Anything not signed off by the end of the day comes off the total, so kids can see exactly what each chore is worth.

• A dashboard for both kids: today's chores, what's waiting for you, and how much each kid has left
• Kids check off chores and bonuses themselves. Nothing changes the money until a parent approves
• Notifications when a kid finishes the day, plus an 8pm wrap-up of anything still waiting
• Bonuses and deductions you set, week by week
• Penny, the family's coin, cheers kids on and gets grumpy when chores slide
• Day, week and month views to see how things are trending
• No logins for kids. Each kid gets a private link
• A fresh start every Monday

## Keywords (100, comma separated, no spaces)

chores,allowance,chore chart,kids,family,pocket money,responsibility,parents,rewards,tasks

## What's new (first version)

First release.

## App Review information

- **Sign-in required:** Yes. Give Apple a demo login with sample data. Create it in /admin > New family, e.g. family "App Review", parent "Reviewer", email `review@zerostim.app`, password of your choice, two kids. Check off a few chores first so the screens aren't empty.
- **Notes for the reviewer:**
  > ZeroStim is a family chore and allowance tracker. Parents log in with the demo account above. Kids don't log in: each kid opens a private link (Settings > Share). To see the kid view, open Settings > Share and tap a kid's link. Tap a chore to mark it done; as a parent, tap it again on the dashboard to approve. Turn on notifications in Settings to receive the "all done" alert. Accounts can be deleted in Settings > Family > Delete account.

## App Privacy ("nutrition label")

Data is not used for tracking and is not shared with third parties.

| Data type | Collected | Linked to user | Purpose |
|---|---|---|---|
| Contact info: Name | Yes (parents) | Yes | App functionality |
| Contact info: Email address | Yes (parents) | Yes | App functionality |
| User content: Other user content (kids' first names, chores, approvals) | Yes | Yes | App functionality |
| Identifiers, Location, Health, Financial info, Browsing, Usage data, Diagnostics | No | | |

No real money moves through ZeroStim. Amounts are a record for the family, so this isn't "financial info".

## Export compliance

Already answered in the app (`ITSAppUsesNonExemptEncryption = NO`): it only uses standard HTTPS.

## Screenshots

Required: 6.9" iPhone (1320 × 2868 or 1290 × 2796). Take them in the iOS Simulator (iPhone 16 Pro Max) with the demo family:

1. Parent dashboard (Day view)
2. A kid's page with chores checked
3. Waiting for approval
4. Week view
5. Settings: chores and bonuses for the week
