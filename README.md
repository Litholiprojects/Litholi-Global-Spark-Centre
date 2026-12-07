# Litholi Global Spark Centre — Frontend

React + Vite public institutional website and authenticated learner/administration portal.

## Features
- Institutional home page, programmes, industry training areas and admissions.
- Live course catalogue from the backend API, with search and category filters.
- Public bursary listing and authenticated bursary applications.
- Student registration, login, student dashboard and profile.
- Staff and administrator dashboard views with enrolment, admissions, bursary review and management summaries.
- Public certificate verification.
- Mobile-first responsive design and custom SVG academic crest.

## Environment
Set VITE_API_URL to the backend API base URL (for example https://your-api.onrender.com/api). The public website remains browsable when the API is temporarily unavailable, but submissions and portal functions require the live API.

## Local development
npm install
npm run dev

## Production build
npm run build
Publish the dist directory on Render Static Site.

## Important
The crest is a vector web adaptation of the supplied institutional logo. Training photographs are illustrative stock imagery and should be replaced with genuine centre and learner photographs before launch. Programme outlines do not imply accreditation; the backend records accreditation as Not yet confirmed until documentary verification is completed.