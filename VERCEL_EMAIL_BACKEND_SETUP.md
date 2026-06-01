# Backend Email Setup on Vercel — Like You're 5

Your website is already updated.

Forms now send to:

/api/lead

The backend file is already included here:

/api/lead.js

You only need to do the Vercel/Resend setup below.

---

## What happens after setup

Visitor fills form
↓
Website sends it to Vercel backend
↓
Backend emails YOU the lead
↓
Backend sends confirmation email to the visitor
↓
Visitor goes to thank-you page

---

## Step 1: Create Resend account

1. Go to https://resend.com
2. Sign up.
3. Go to API Keys.
4. Click Create API Key.
5. Copy the key.

It looks something like:

re_xxxxxxxxxxxxxxxxx

---

## Step 2: Open Vercel

1. Go to https://vercel.com
2. Open your website project.
3. Click Settings.
4. Click Environment Variables.

---

## Step 3: Add these 3 variables

Add this:

RESEND_API_KEY

Value:

your Resend API key

---

Add this:

NOTIFY_EMAIL

Value:

seizonshatrades@gmail.com

---

Add this:

FROM_EMAIL

Value:

Global Publishers House <onboarding@resend.dev>

---

## Step 4: Redeploy

1. In Vercel, go to Deployments.
2. Click the latest deployment.
3. Click Redeploy.

OR push the updated code again.

---

## Step 5: Test

1. Open your live website.
2. Fill the form using your own name/email/phone.
3. Submit.
4. You should land on thank-you page.
5. Check seizonshatrades@gmail.com.
6. Check the email you used in the form. It should receive confirmation.

---

## Important note

For testing, this sender is okay:

Global Publishers House <onboarding@resend.dev>

For real business use, later verify your domain inside Resend and change it to:

Global Publishers House <hello@globalpublishershouse.com>

Do not use Gmail as FROM_EMAIL.
Use Gmail only as NOTIFY_EMAIL.
