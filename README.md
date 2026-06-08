# Common Ground Cards

A small static hackathon app that pairs people through shared interests and complementary curiosities, then generates a conversation card.

## Run locally

Use any static server from this directory:

```powershell
npx serve .
```

Or open `index.html` directly in a browser.

## Deploy to Vercel

1. Push this folder to a GitHub repository.
2. In Vercel, create a new project from the repository.
3. Use the defaults for a static site. There is no build command and no output directory.
4. Deploy.

The app is intentionally database-free for the hackathon demo. It stores room data in local storage and can copy a shareable room link with the current people encoded in the URL.
