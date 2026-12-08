# Litholi Global Spark Centre — Public Website & Learner Portal

React + Vite institutional website connected to the Node.js / PostgreSQL platform in [Litholiprojects/litholiprojects](https://github.com/Litholiprojects/litholiprojects).

## Public website

- Institutional home page, mission, location and training divisions.
- Nine local scalable vector illustrations showing Black adult learners in navy branded training overalls and visible workshop contexts.
- Local vector recreation of the Litholi crest and compact crest mark used on training uniform illustrations.
- Programme catalogue driven by the live backend API, including search and category filters.
- Public admissions application with identity, contact, address, education, employment, programme, emergency-contact, support, funding-interest and privacy-consent fields.
- Bursary and scholarship listings populated only from administrator-published records.
- Accreditation and provider-registration disclosure for QCTO, relevant SETAs and CHIETA.
- Prospective collaborator section for Chartell Solutions, Estudy, Training Force, Transcend, Makwande Careers and Makwande Chemicals, clearly marked subject to formal confirmation.
- Public certificate verification.

## Learner portal

Learners can create an account with a full profile and programme application. The system creates a student number and application reference in one database transaction. The dashboard includes admissions tracking, enrolments, funding applications, learning progress, assessment results, certificates, invoices and profile updates.

## Admin portal

Authorised administrators can review admissions, publish verified bursary opportunities, view programme outlines and manage user roles. Additional workflows are delivered through protected backend APIs and can be expanded without replacing the existing data model.

## Environment

Set `VITE_API_URL` to the backend origin, for example `https://litholi-platform-api-o8br.onrender.com`.

## Local development

```bash
npm install
npm run dev
```

## Production build

```bash
npm run build
```

Publish the `dist` directory as a Render Static Site.

## Accuracy and institutional governance

- The crest in `public/litholi-crest.svg` is a scalable vector recreation of the supplied design; it is not a byte-for-byte copy of the uploaded WebP artwork.
- Programme illustrations are representative vector artwork, not photographs of current Litholi facilities or proof that a specific class or facility is operating.
- QCTO, SETA and CHIETA wording describes registration/accreditation processes as in progress; it does not claim completed accreditation.
- The organisations in the collaboration section are prospective/intended collaborators, not confirmed sponsors or formal partners unless separately confirmed in writing.
- Programme accreditation, availability, entry requirements, fees, duration and delivery mode must be confirmed for each intake before enrolment.
- Learner supporting documents should be collected only through an appropriately secured storage channel. The current form does not accept uploaded files.


## Fee disclosure

Each new programme/admissions application carries a compulsory R250 application fee and automatically generates an invoice. The invoice must be recorded as paid before the application can enter the admissions review process. Registration fees and tuition fees are separate charges and are confirmed independently. The current platform records payments manually; no online payment gateway is connected.
