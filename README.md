# Family Party

A free New Year party for your family TV. The TV shows a countdown, your photos and games. Everyone joins by scanning a QR code with their phone. No app and no login.

![The TV screens: join with a QR code, Imposter, Draw it and the leaderboard](docs/preview.png)

## Get your own party

Every family deploys its own copy on its own free Vercel account. The easiest way is to let an AI agent do it, such as Claude Code. Send it this:

> Read the README of https://github.com/Sarwan-09/family-party and deploy it to my own Vercel account. Follow the section "Instructions for AI agents" and give me the TV link at the end.

You need a free [Vercel](https://vercel.com/signup) account on the Hobby plan. The agent will ask you to sign in to it once.

When it finishes:

1. Open the TV link on a laptop connected to the TV and press **Full screen with sound**.
2. Everyone else scans the QR code on the TV.
3. Keep the TV link to yourself. Your party password is in it, and whoever has it controls the TV. Guests only need the QR code.

## Instructions for AI agents

Goal: deploy this repository to the user's own Vercel account and give them a working TV link. The app is static pages plus two Vercel Functions (`api/ws.js` for WebSockets, `api/photo.js` for photos). It needs one secret, `HOST_KEY`, and one **public** Vercel Blob store. There is no database.

Rules:

- Use the free Hobby plan. Do not buy anything, upgrade the plan or add a payment method.
- Create a new project and a new Blob store. Do not change or delete anything else in the account.
- Never commit `HOST_KEY` or post it publicly. Show it only to the user.

You need Node.js 20 or newer, `git`, `openssl` and `curl`.

### 1. Ask the user

Ask which city the party is in. The default is Erbil. For another city, use its [time zone name](https://en.wikipedia.org/wiki/List_of_tz_database_time_zones), such as `Europe/Berlin`.

### 2. Get the code and sign in

```bash
git clone https://github.com/Sarwan-09/family-party.git family-party
cd family-party
npm install -g vercel@latest
vercel login
```

The user has to finish the sign-in in their browser. If the account has more than one team, ask which one to use and add `--scope <team>` to every `vercel` command below.

### 3. Create the project

```bash
vercel project add family-party
vercel link --yes --project family-party
```

If the name is taken in this account, choose another one, such as `family-party-2`. Do not reuse a project you did not create.

### 4. Set the party password

```bash
HOST_KEY=$(openssl rand -hex 12)
vercel env add HOST_KEY --environment production --value "$HOST_KEY" --yes
```

If the user wants their own password, it must have at least 12 characters, or the build stops. Letters and numbers are the safest, because the password goes in a link.

Only for a city other than Erbil:

```bash
vercel env add TIME_ZONE --environment production --value "Europe/Berlin" --yes
vercel env add PLACE --environment production --value "Berlin" --yes
```

### 5. Create the photo storage

```bash
vercel blob create-store family-party-photos --access public --region fra1 --environment production --yes
```

It must be `public`, because phones and the TV load the photos directly. Access cannot be private with this code. Run the command inside the linked folder so the store is connected to the project.

### 6. Deploy

```bash
vercel deploy --prod --yes
```

The settings are already in `vercel.json`. The build log should end with a line like `Ready for 2027 in Erbil: 2026-12-31T21:00:00.000Z`. Check that this is midnight in the user's city.

Use the **production domain**, such as `https://family-party-abc.vercel.app`, not the long address of the single deployment. The long one can ask guests to sign in. To find the production domain, run `vercel inspect <deployment-url>` and look under Aliases.

### 7. Check that it works

```bash
SITE=https://YOUR-PRODUCTION-DOMAIN
curl -s -o /dev/null -w '%{http_code}\n' "$SITE/tv"
curl -s -o /dev/null -w '%{http_code}\n' "$SITE/api/ws"
curl -s "$SITE/api/photo?k=$HOST_KEY"
printf '\xff\xd8\xff\xd9' | curl -s -X POST -H 'content-type: image/jpeg' --data-binary @- "$SITE/api/photo?k=$HOST_KEY&by=test"
```

| Check | Expected |
|---|---|
| `/tv` | `200` |
| `/api/ws` | `426`, because it only accepts WebSockets |
| Photo list | `[]` |
| Test photo | JSON with a `url` |

Then delete the test photo, using the `url` from the last answer:

```bash
curl -s -X DELETE "$SITE/api/photo?k=$HOST_KEY&url=PHOTO_URL"
```

If something fails:

| Problem | Fix |
|---|---|
| Build stops with a `HOST_KEY` message | The password is missing or too short. Set it again and redeploy |
| `Host only` or "That password did not work" | `HOST_KEY` was added after the last deployment, or the link has a typo. Redeploy or fix the link |
| The test photo returns an error | The Blob store is private or not connected. Check with `vercel blob list-stores`, connect it with `vercel storage connect family-party-photos --environment production --auth token --add-rw-token --yes`, then redeploy |
| The page asks for a Vercel sign-in | You are using the deployment address. Use the production domain |

Environment variables only take effect after a new deployment.

### 8. Give the user

- **The TV link:** `https://YOUR-PRODUCTION-DOMAIN/tv?k=HOST_KEY`. Tell them to keep it private.
- The steps under "Get your own party" for opening it on the TV.
- A reminder to open **Manage** and press **Rehearse midnight** before the guests arrive.

## Deploy without an agent

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FSarwan-09%2Ffamily-party&project-name=family-party&repository-name=family-party&env=HOST_KEY&envDescription=Your+party+password.+Make+up+at+least+12+letters+and+numbers+and+keep+it+secret.&stores=%5B%7B%22type%22%3A%22blob%22%2C%22access%22%3A%22public%22%7D%5D)

This also needs a free GitHub account. Set `HOST_KEY` to a password of at least 12 characters, and keep the Blob store **public**. When it finishes, open your new site on the TV laptop, press **This is the TV** and type the password.

## What is inside

- **Games:** Quiz, Most likely to, Tap race, Stop at ten, Guess the number, Imposter, Draw it, Caption battle and Party mix
- **Photos:** people send photos from their phones, and the TV shows them with funny captions
- **Countdown:** a big clock, then fireworks at midnight
- **Leaderboard:** the person with the most wins is the champion of the night

Keys on the TV laptop: `1` games, `2` photos, `3` countdown, `4` leaderboard. **Manage** has your own quiz questions, a phone remote, photo removal and a midnight rehearsal.

## Settings

Set these in Vercel under **Settings**, then **Environment Variables**, and redeploy.

| Name | Needed | What it does |
|---|---|---|
| `HOST_KEY` | Yes | The party password, at least 12 characters |
| `TIME_ZONE` | No | Midnight in your city, such as `Europe/Berlin`. The default is `Asia/Baghdad` |
| `PLACE` | No | The city name on the countdown. The default is Erbil, or the city in `TIME_ZONE` |

The year is set when the site is built, so redeploy before next year's party.

## Good to know

- Keep the party open on one laptop and turn off its sleep mode. The scores are saved in that browser.
- Anyone with the QR code can join and send photos. You can remove any photo in **Manage**, and people can remove their own.
- Photos are stored in your Vercel account. Anyone who has a photo's exact link can open it. Delete the Blob store when the party is over.
- It is made for the free plan. Vercel's free limits apply.

## Change it

Questions, captions and dares are in `web/words.js`. Imposter and drawing words are in `web/words2.js`. The TV is `web/tv.html` and the phones are `web/index.html`.

```bash
npm install
npm run build
```

The build writes the finished pages to `public/`. The live connection is in `api/ws.js` and the photos are in `api/photo.js`.

## License

MIT. Use it, change it, share it.
