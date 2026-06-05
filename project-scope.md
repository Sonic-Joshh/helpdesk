# AI-powered Ticket Management System
## Problem
We have hundreds of thousands of emails everyday. Human agents dealing with repetitive questions is slow, time consuming and honestly boring for the agents

## Solution
We build an AI-powered ticketing app that classifies each email into a category. Decides whether it can solve it or not. If yes, it provides a solution or response in a human-friendly way. If no, the problem is handed over to the agent.

## Email Handling
- Email infrastructure to be determined during development
- AI replies are sent maintaining the same thread as the original email (conversation continuity)
- Attachments up to a defined file size limit are fed into the AI for context (exact limit depends on chosen AI model's capabilities)

## Ticket Structure

### Statuses
- **Open** — newly received, not yet resolved
- **Resolved** — AI or agent has provided a response/solution
- **Closed** — confirmed done, no further action needed

### Categories
Tickets are classified into one of three categories. Priority is derived from the category.

| Category | Description | Priority |
|----------|-------------|----------|
| General Question | General enquiries, information requests | Low |
| Technical Question | Product/service technical issues | Medium |
| Refund Request | Billing disputes, refund requests | High |

## User Roles

### Admin
- Deployed with the system (one initial admin on setup)
- Can create and manage agent accounts
- Full access to all tickets, settings, and the dashboard

### Agent
- Created by an admin
- Can view, manage, and respond to tickets assigned or escalated to them

## Features
- Receive support emails and create tickets
- Auto-gen human-friendly responses using a knowledge base
- AI decides whether to auto-resolve or escalate to a human agent
- Email thread continuity — replies maintain the original email thread
- Attachment support (fed into AI, up to a model-dependent file size limit)
- Ticket listing with filtering and sorting
- Ticket detail view
- Ticket statuses: open, resolved, closed
- Ticket categories: general question, technical question, refund request
- Priority derived from ticket category
- AI-powered ticket classification
- AI-powered summaries
- AI-powered replies
- User management (admin only — create and manage agents)
- Dashboard to view and manage all tickets
