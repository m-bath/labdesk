# LabDesk — Help Desk Ticketing System

A full-stack help desk ticketing application built to manage IT support tickets,
with its requester list imported directly from **Active Directory**. Built as the
application layer of an [Active Directory home lab](#related-project) — to
demonstrate that software-development skills and IT operations connect.

> Tickets are raised against **real directory users** exported from a Windows
> domain, so the app reflects how a help desk tool sits alongside Active
> Directory in a real environment.

**Stack:** React (Vite) · Node.js · Express · SQLite

---

## Screenshots

The ticket queue — filterable by status, with priority and requester:

![Ticket queue](screenshots/labdesk-queue.png)

A ticket detail view — update status and add resolution notes:

![Ticket detail](screenshots/labdesk-detail.png)

---

## Features

- **Create tickets** with title, description, requester, category, and priority
- **Ticket queue** with filtering by status (Open / In Progress / Resolved / Escalated)
- **Ticket detail view** to update status and record resolution notes
- **Priority and status tracking** across the ticket lifecycle
- **Active Directory integration** — the requester dropdown is populated from
  users exported from a live AD domain (`ad_users.json`)
- **Persistent storage** in a SQLite database
- **Seed data** — a script populates the app with realistic sample tickets

---

## Architecture

```
React (Vite) frontend  ──►  Express API  ──►  SQLite database
                                  │
                                  └──►  ad_users.json  (users exported from Active Directory)
```

- The **frontend** is a React single-page app (Vite dev server).
- The **backend** is an Express REST API backed by SQLite.
- The requester list comes from `ad_users.json`, generated on the domain
  controller with PowerShell (`Get-ADUser ... | ConvertTo-Json`) and served
  through the `/api/users` endpoint. Built-in system accounts
  (`Administrator`, `Guest`, `krbtgt`) are filtered out.

---

## Project Structure

```
labdesk/
├── backend/          # Express API + SQLite
│   ├── ad_users.json # Users exported from Active Directory
│   └── ...
├── frontend/         # React (Vite) app
│   └── ...
└── README.md
```

---

## Getting Started

> Adjust the commands below to match your project's actual scripts and ports if
> they differ.

**Prerequisites:** Node.js installed.

**1. Start the backend**
```bash
cd backend
npm install
npm start
```

**2. Start the frontend** (in a second terminal)
```bash
cd frontend
npm install
npm run dev
```

**3. Open the app** at the URL Vite prints (typically `http://localhost:5173`).

---

## API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/users` | List directory users (from `ad_users.json`, system accounts filtered) |
| GET | `/api/tickets` | List all tickets |
| GET | `/api/tickets/:id` | Get a single ticket |
| POST | `/api/tickets` | Create a ticket |
| PATCH/PUT | `/api/tickets/:id` | Update a ticket's status and notes |

---

## Active Directory Integration

The requester list is exported from the domain controller with PowerShell:

```powershell
Get-ADUser -Filter * -Properties Department |
  Where-Object { $_.SamAccountName -notin @("Administrator","Guest","krbtgt") } |
  Select-Object Name, SamAccountName, Department |
  ConvertTo-Json | Out-File "ad_users.json" -Encoding utf8
```

The resulting `ad_users.json` is read by the backend and served to the frontend,
so every ticket is tied to a real directory user.

---

## Future Enhancements

- Live LDAP lookup against the domain (replacing the static `ad_users.json` export)
- User authentication and role-based access (technician vs requester)
- Email notifications on ticket updates
- SLA timers and priority-based escalation rules
- Dashboard with ticket metrics (volume, average resolution time)

---

## Related Project

**[Active Directory Home Lab](https://github.com/m-bath/ad-home-lab)** — the
Windows domain environment (AD DS, DNS, Group Policy, file server, PowerShell
automation) whose users power this application.

---

*Built as a hands-on project to demonstrate full-stack development integrated
with a real Active Directory environment.*
