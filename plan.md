# LegalFlow AI — MVP Roadmap

## Goal

Build a platform where a lawyer can:

1. Manage clients
2. Manage cases
3. Track hearings
4. Generate legal documents using AI
5. Store all documents in one place
6. Later connect a public website to the same system

---

# Phase 1 — Foundation (Week 1)

## Tech Stack

### Frontend

* Next.js
* TypeScript
* Tailwind CSS
* shadcn/ui

### Backend

* FastAPI
* SQLAlchemy
* Alembic
* Pydantic

### Database

* PostgreSQL

### Storage

* [Supabase](https://supabase.com?utm_source=chatgpt.com) Storage

### AI

* OpenAI API

---

## Project Structure

```text
frontend/
    nextjs

backend/
    fastapi

database/
    postgres

storage/
    supabase
```

---

# Phase 2 — Database Design (Week 1)

Build this first.

## firms

```text
id
name
subscription_plan
created_at
```

---

## users

```text
id
firm_id
name
email
password_hash
role

created_at
```

Roles:

```text
firm_admin
advocate
assistant
client
```

---

## clients

```text
id
firm_id

name
phone
email
address

notes

created_at
```

---

## cases

```text
id
firm_id
client_id

case_number
case_title
case_type

court_name

status

next_hearing_date

description

created_at
```

---

## hearings

```text
id
case_id

hearing_date

remarks

status
```

---

## documents

```text
id
case_id

title
file_url

document_type

uploaded_by

created_at
```

---

## generated_documents

```text
id
case_id

template_type

prompt_data

generated_content

created_at
```

This table becomes your AI engine.

---

# Phase 3 — Authentication (Week 1)

## Build

### Login

```text
Email
Password
```

### Roles

```text
Firm Admin
Advocate
Assistant
```

Skip Client Login for now.

---

# Phase 4 — Dashboard (Week 2)

After login:

## Cards

```text
Total Clients

Active Cases

Today's Hearings

Generated Documents
```

---

## Recent Activity

```text
Recent Cases

Recent Documents

Upcoming Hearings
```

---

# Phase 5 — Client Management (Week 2)

## Features

### Add Client

```text
Name
Phone
Email
Address
```

### View Client

```text
All Cases

Documents

Notes
```

### Edit Client

### Delete Client

---

# Phase 6 — Case Management (Week 2)

## Add Case

```text
Client

Case Number

Case Title

Case Type

Court

Status

Description
```

---

## Case Details

Show:

```text
Client

Hearings

Documents

Generated Drafts
```

---

# Phase 7 — Hearing Management (Week 3)

This becomes daily-use functionality.

## Upcoming Hearings

```text
Today

Tomorrow

This Week
```

---

## Add Hearing

```text
Date

Remarks
```

---

## Dashboard Widget

```text
Today's Hearings
```

Lawyers will check this daily.

---

# Phase 8 — AI Draft Generator (Week 3)

This is the selling feature.

Create:

## Document Templates

### Affidavit

### Legal Notice

### Rent Agreement

### Power of Attorney

### Partnership Deed

---

Workflow:

```text
Select Template

Fill Details

Generate

Review

Save

Download
```

---

Example:

### Rent Agreement

Form Fields

```text
Landlord

Tenant

Address

Rent

Security Deposit

Duration
```

Generate Draft.

Store in:

```text
generated_documents
```

---

# Phase 9 — Document Repository (Week 4)

Store:

## Uploaded Files

```text
PDF

DOCX

Images
```

Using Supabase Storage.

---

Display:

```text
Case Documents

Generated Drafts
```

in one place.

---

# Phase 10 — Export (Week 4)

Allow:

```text
Download PDF

Download DOCX
```

for AI-generated documents.

This is extremely important.

---

# MVP Navigation

```text
Dashboard

Clients

Cases

Hearings

Documents

AI Drafts

Settings
```

Nothing more.

---

# DO NOT BUILD YET

❌ Website Builder

❌ Billing

❌ Payments

❌ WhatsApp

❌ Mobile App

❌ AI Legal Research

❌ Judgment Search

❌ Video Calls

❌ Chat

❌ Calendar Sync

❌ Multi-Branch Firms

---

# First Demo Goal

A lawyer should be able to:

```text
Login
↓
Add Client
↓
Create Case
↓
Add Hearing
↓
Generate Affidavit
↓
Download DOCX
```

If that workflow works smoothly, you already have something valuable to show.

---

# Deployment

### Frontend

Deploy Next.js on:

[Vercel](https://vercel.com)

### Backend

Deploy FastAPI on:

[Railway](https://railway.com)

or

[Render](https://render.com)

### Database

Use:

[Supabase PostgreSQL](https://supabase.com)

### Storage

Use:

[Supabase Storage](https://supabase.com)

---

## Success Metric

Don't measure code written.

Measure:

```text
Can one advocate use it for a real case?

Can one advocate generate a real document?

Would one advocate pay ₹999/month for it?
```
