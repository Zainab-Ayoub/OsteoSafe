# OsteoSafe

**OsteoSafe is an AI-assisted exercise safety platform designed to help people with osteoporosis understand whether an exercise may be safe, needs to be modified, or is better to **avoid**.**

An exercise description, a public YouTube exercise video, or a PDF exercise routine can be provided by the user, OsteoSafe then analyzes the input and provides a safety-oriented recommendation with an explanation.

> **Disclaimer:** OsteoSafe can not be used as a replacement for a doctor or physical therapist, it is a hackathon prototype and decision-support tool.

---

## What does it do?

OsteoSafe helps people with osteoporosis select suitable exercise content they find online.

A user can:
Describe an exercise.
Submit a public YouTube exercise video.
Upload a PDF exercise routine.
Browse an exercise library.
Add exercises to a weekly routine.
Track consistency through a visual progress garden.
Use the interface in English, Spanish, or Urdu.

The main output is one of three recommendations:
**SAFE**: The exercise is low-impact. 
**MODIFY**: The exercise can be changed depending upon intesity. 
**AVOID**: The exercise may be inappropriate for osteoporosis patients. 

The system also explains **why?** it produced the recommendation instead of only showing a label.

---

## What inspired OsteoSafe?

This idea was inspired by my mother, who has osteoporosis.

I noticed it was difficult for her to find exercises that she felt comfortable doing. There are too many exercise videos online, but it is not always obvious which movements are appropriate for someone with osteoporosis.
That's why, I wanted to make something that could encourage her to keep moving instead of becoming afraid of exercise.

OsteoSafe helps to answer:
> **Can I do this exercise, should I change or modify it, or should I completely leave it?**

---

# Product Definition

## Target User
Mainly it is made for people who want to remain active without feeling any kind of burden.
The application can also help family members and caregivers.

## Primary Problem
Finding suitable exercises for people with osteoporosis can be quite confusing and this confusion can make people avoid exercise altogether.

## Job To Be Done
When someone with osteoporosis finds an exercise online, they should be able to put it into OsteoSafe and quickly understand whether it is suitable for them or not.

## Core Outcome
OsteoSafe aims to help users to feel more confident when choosing exercises and identify potentially risky movement patterns.

## Value Proposition
Generally, fitness apps usually focus on goals such as weight loss or strength but OsteoSafe focuses specifically on **exercise safety for osteoporosis patients**.

It combines:
Exercise discovery -> AI-assisted analysis -> Safety explanation -> Routine building -> Motivation

## MVP Scope

The minimum product demonstrates:

1. Exercise input in text, youtube link or pdf format.
2. AI-assisted classification.
3. SAFE / MODIFY / AVOID verdicts.
4. Explanation of the recommended exercise.
5. Weekly routine.
6. Progress/motivation system.
7. Multilingual support.

---

# How does OsteoSafe work?


# AI Integration

This project uses **Google Gemini 2.5 Flash-Lite** for exercise classification and explanation.
The model is can analyze exercise descriptions, classify movements & generate explanation for recommendation.
For this project, I have used **Gemini free tier**.

# Technologies Used

## Frontend

HTML5
CSS3
JavaScript
Browser LocalStorage

The frontend handles:
User input
Verdict display
Exercise library
Filtering
Weekly routines
Progress garden
Language switching
User interactions

## Backend

### Python + FastAPI

FastAPI provides the backend API and handles:
Exercise classification requests
PDF uploads
YouTube URLs
Communication with Gemini

### Main API endpoints

```text
GET  /api/health
POST /api/classify
POST /api/classify-pdf
POST /api/classify-youtube
```

## Storage

OsteoSafe uses browser **LocalStorage** for:
Weekly routine
Progress
Garden state

---

# Fallback Safety System

The prototype does not completely depend on the AI API.
When the AI service is unavailable, a local rule-based classifier is used as a fallback.

---

## Progress Garden

Exercise consistency is represented through a visual garden/progress experience to motivate users.

---

# Accessibility

The prototype supports:
English
Spanish
Urdu

---

# Hackathon Track

## Main Track: Health 
## Bonus Tracks: Wellness & Happiness 

---

# Running the Project

## 1. Clone the repository

```bash
git clone https://github.com/Zainab-Ayoub/OsteoSafe.git
cd OsteoSafe
```

## 2. Create venv

### Windows

```bash
python -m venv .venv
.venv\Scripts\activate
```

### macOS/Linux

```bash
python3 -m venv .venv
source .venv/bin/activate
```

## 3. Install dependencies

```bash
pip install -r backend/requirements.txt
```

## 4. Configure Gemini

Create a `.env` file containing:

```text
GEMINI_API_KEY=your_api_key_here
```

## 5. Start the server

```bash
uvicorn backend.main:app --reload
```

Then open:

```text
http://127.0.0.1:8000
```
API docs:

```text
http://127.0.0.1:8000/docs
```

-