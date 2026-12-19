# Collect the waitlist in a Google Sheet

About five minutes, once. Use the Google account that should own the list.

1. Create a new sheet at <https://sheets.new> and name it, for example "V2R waitlist".
2. In the sheet, open **Extensions → Apps Script**.
3. Delete the sample code, paste in everything from [`Code.gs`](Code.gs), and save.
4. Click **Deploy → New deployment**. Next to "Select type", click the gear and choose **Web app**.
   - **Execute as:** Me
   - **Who has access:** Anyone
5. Click **Deploy**, approve the access Google asks for, and copy the **Web app URL**. It ends in `/exec`.
6. Give the website that URL as `WAITLIST_WEBHOOK_URL`:
   - On your computer: put it in a file called `.env.local` in the project folder, then restart the site.
   - On Vercel: **Project → Settings → Environment Variables**, then redeploy.
7. Join the waitlist on the site. A "Waitlist" tab appears with your details in the first row.

"Anyone" lets the website add a row. It doesn't let anyone read the sheet, which stays private to you. Anyone who has the URL could add rows, so keep it out of the code and out of messages.

If you change the script later, use **Deploy → Manage deployments → Edit → New version**. Saving alone doesn't update the live one.
