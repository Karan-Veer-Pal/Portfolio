# Karan Veer Pal — Data Analyst Portfolio

A responsive, multi-section portfolio built with semantic HTML, CSS, and vanilla JavaScript, plus an optional Vercel serverless contact endpoint.

## Run locally

Because the contact endpoint is a serverless function, use Github & Netlify for a complete local preview:

## Live site using Github - https://karan-veer-pal.github.io/Portfolio/
## Live site using Netlify - https://karanveerpalportfolio.netlify.app/

Or open `index.html` directly for a static preview. The portfolio sections, theme switcher, skill filters, project filters, workflow explorer, navigation, resume download, and animations work without a backend. The contact form requires deployment/configuration of `/api/contact`.

## Deploy

1. Push this folder to a GitHub repository.
2. Import the repository into Vercel.
3. Add the environment variables below in Vercel Project Settings → Environment Variables.
4. Deploy and test the contact form with a real message.

### Contact form and Gmail icon

1. Open `config.js` and type your email address between the quotes.
2. Put the website online (Netlify, Vercel or GitHub Pages). The form does not send from a double-clicked `index.html`.
3. Send one test message from the live site.
4. Open your inbox (check Spam), find the FormSubmit activation email and click **Activate Form**.
5. Send a second test. It arrives with the PDF. Attachments sent before activation are not kept.

Delivery uses FormSubmit, a free third-party relay, so form details pass through their service. Visitors tick an "I am not a robot" box before the message is sent.

Optional: on Vercel you can set `RESEND_API_KEY` to send through `/api/contact` instead, without the robot check. See `api/contact.js`. Do not commit secrets to GitHub.

### Optional production rate limiting

Configure Upstash Redis and add:

```env
UPSTASH_REDIS_REST_URL=https://...
UPSTASH_REDIS_REST_TOKEN=...
```

The endpoint limits to 5 submissions per IP per hour when Upstash is configured. Without Upstash, the form still validates and sends through Resend, but persistent distributed rate limiting is not enabled. For production, configure Upstash.

## Personalization still needed

- Project cards currently open your GitHub repositories page (Swastik Shaadi opens the live site). Replace each `class="card-link"` `href` in `index.html` with the exact repository or live URL.
- Add certificate scans, issue dates, and credential verification URLs.
- Confirm the exact preferred dates for the Mayra Events internship if they differ from the supplied resume (the site currently follows the uploaded resume: June–September 2025).
- Review the displayed education records: the supplied resume lists MCA pursuing, Graduation 2025, and the same institution. This has been retained as written rather than inferred into another degree title.
- The phone number is intentionally not displayed publicly. Add it only if you want it public.

## Content accuracy

The supplied resume is included at `assets/Karan_Veer_Pal_Resume.pdf`. Resume facts used in this site include the Data Analytics with AI internship, Mayra Events internship, freelance work, GPay analysis, FNP sales dashboard, listed education, and six listed credentials. Additional portfolio examples from the brief are labelled as portfolio projects or concepts where the resume did not provide repository evidence or measurable results.

## Files

- `index.html` — all website sections
- `styles.css` — responsive themes and motion system
- `script.js` — interactions and workflow data
- `api/contact.js` — Resend email endpoint
- `lib/enquiry-pdf.js` — builds the PDF attached to each enquiry email
- `assets/Karan_Veer_Pal_Resume.pdf` — supplied resume
