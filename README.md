
# Rankd

Rankd is a web app where you can create and share custom lists for ranking anything you want—movies, games, restaurants, or your own unique ideas.

---

This project is built with [Next.js](https://nextjs.org).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Importing list items

On a list you own, select **Import Items** to paste names or upload a CSV file. Choose new lines, commas, or semicolons as separators and review the preview before importing. Comma- and semicolon-separated input also accepts new lines and quoted values (use two quotes for a literal quote). Every CSV cell, including a header, becomes an item; remove unwanted headers in the editor. Empty cells are ignored. Imports append up to 500 names at a time, each at most 100 characters.

## Editing a list

On a list you own, select **Edit List** to change its title, description, tags, or visibility. Private lists are not access-restricted and can still be viewed by others.


You can start editing the landing page by modifying `app/page.tsx`. The page auto-updates as you edit the file.


This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font).

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
