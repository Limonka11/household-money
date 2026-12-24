# Our money

Type an amount, tap a category, done. Both phones save to one Google Sheet.

## Set it up once, on a computer

1. Sign in to your personal Google account and open [sheets.new](https://sheets.new).
2. Open **Extensions > Apps Script**. Delete what is there, paste all of `google/Code.gs`, and save.
3. Click **Deploy > New deployment**, pick **Web app** behind the gear, and set:
   - Execute as: **Me**
   - Who has access: **Anyone**
4. Click **Deploy** and allow access. Google warns that it hasn't verified the app, because you just made it yourself. Click **Advanced**, then **Go to (your project)**.
5. Open the **Web app** link it gives you, click **Open the app**, and scan the code with both phones.

Each phone then shows how to put the app on the home screen and asks for a name.

**Keep the link private.** Anyone who has it can see and change your transactions. To shut an old link off, go to **Deploy > Manage deployments** and archive it.

## Good to know

- Without internet the app still works. It sends what you typed the next time it is open and online.
- The app shows this year and last year. The sheet keeps everything.
- The sheet has a **Transactions** tab with every entry and a **Months** tab with totals per month and category. You can edit Transactions by hand.
- To change categories, edit the list in both `web/src/categories.js` and `google/Code.gs`.

## For development

`npm run dev` starts the app with a pretend Google Sheet in memory. `npm test` runs the tests.

`google/Code.gs` needs the address of the hosted `web` folder in `APP_ADDRESS`.
