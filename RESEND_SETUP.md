# Resend on HostingRaja cPanel with Node.js

The website is static HTML/CSS/JavaScript. The enquiry forms POST to `/api/send-enquiry`; the Node.js server in `api/server.js` calls Resend. The API key is read from cPanel's server-side environment variables and is never sent to the browser.

> This setup requires **Setup Node.js App** (or an equivalent Node.js application tool) in your HostingRaja cPanel plan. Node.js availability depends on the specific plan/server. If that tool is absent, contact HostingRaja to confirm Node.js support; this Node endpoint will not run as static files by themselves.

## 1. Verify your sending domain in Resend

1. In Resend, open **Domains** and add `captainholidays.in`.
2. Add the DNS records Resend provides using the domain's DNS manager. If its nameservers are with HostingRaja, use cPanel **Zone Editor**; otherwise add records at the active DNS provider.
3. Wait for Resend to verify the domain. A sender such as `enquiries@captainholidays.in` must use that verified domain. The sender address does not need to be a mailbox you pay for or check.
4. Create a Resend API key with permission to send email. Keep it private.

Use the exact DNS values Resend displays. If there is already an SPF record, update it as Resend directs instead of adding a second SPF record.

## 2. Deploy the website

1. Keep the GitHub repository connected to HostingRaja cPanel Git Version Control, or upload the repository contents through **File Manager**.
2. Put the static website files in the domain's document root, usually `public_html`: `index.html` should sit beside the `api`, `assets`, `css`, and `js` folders.
3. In cPanel, look for **Software > Setup Node.js App** (the exact menu name can vary). Create an app with Node.js 18 or newer, application root set to the repository/document root, application URL `/api`, and startup file `app.js` (the cPanel Passenger default).
4. If cPanel asks to run NPM install, run it from the Node.js app screen. This server uses only Node built-in modules, so it has no third-party package dependencies.
5. Ensure the website is available over HTTPS.

If cPanel won't let the Node.js app use `/api` as its application URL or won't start `api/server.js`, ask HostingRaja support whether Node.js apps and Passenger/Apache proxy routing are enabled for your plan.

## 3. Set server environment variables

In the Node.js app's cPanel configuration, add these environment variables:

- `RESEND_API_KEY` - the private Resend key.
- `CONTACT_TO_EMAIL` - the personal inbox where you want to receive website enquiries (for example, your Gmail or Outlook address).
- `CONTACT_FROM_EMAIL` - `Captain Holidays <enquiries@captainholidays.in>` using the domain verified in Resend.

Save the app settings and restart the Node.js application. Do not put the Resend key in `js/`, HTML, or `js/google-reviews-config.js`.

## 4. Send a test enquiry

1. Open the deployed HTTPS homepage and submit the form using your own name, phone, and email.
2. Confirm the success message appears and the enquiry arrives in `CONTACT_TO_EMAIL`.
3. Check **Resend > Emails** if it does not arrive. Check cPanel's Node.js application logs if the endpoint reports an error.
4. Replies to the received message use the traveller's email as Reply-To when they provided one.

The cPanel startup file is `app.js`. The email HTML and plain-text template, validation, spam-trap, basic rate limit, and Resend request are in `api/server.js`.

## Local API preview

Set the three environment variables in your local shell and run `npm start`. It listens on port `3000` unless `PORT` is set. To exercise the real site forms locally, run the static site on the same origin and proxy `/api` to this Node server, or use the deployed HTTPS site for the first live submission.
