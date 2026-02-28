# Thuva

API-only backend (AIBuddy) and React frontend for a social learning platform with AI chat, user matching by interests, and direct messaging.

## Project Structure

- **AIBuddy/** — Django REST API backend
- **Frontend/** — React + Vite + Tailwind CSS

## Features

- **Authentication** — JWT-based auth with email verification and 4-step registration
- **Matching** — Find users with similar interests and send/receive invites
- **Chats** — AI chat (OpenAI) and direct person-to-person chat
- **AI Commands** — `#topic`, `#task`, `#hint`, `#answer`, `#evaluate` in chats

## Prerequisites

- Python 3.10+
- Node.js 18+
- MySQL 8+
- OpenAI API key

## Backend Setup (AIBuddy)

1. Create and activate a virtual environment:

   ```bash
   cd AIBuddy
   python -m venv venv
   venv\Scripts\activate   # Windows
   ```

2. Install dependencies:

   ```bash
   pip install django djangorestframework djangorestframework-simplejwt drf-spectacular django-cors-headers environs mysqlclient openai
   ```

3. Create a `.env` file in `AIBuddy/`:

   ```
   DEBUG=True
   SECRET_KEY=your-secret-key
   ALLOWED_HOSTS=localhost,127.0.0.1
   DB_NAME=aibuddy
   DB_USER=root
   DB_PASSWORD=your-password
   DB_HOST=localhost
   DB_PORT=3306
   OPENAI_API_KEY=your-openai-key
   OPENAI_MODEL=gpt-4o-mini
   EMAIL_HOST=smtp.gmail.com
   EMAIL_HOST_USER=your-email
   EMAIL_HOST_PASSWORD=your-app-password
   ```

4. Run migrations:

   ```bash
   python manage.py migrate
   ```

5. Start the server:

   ```bash
   python manage.py runserver
   ```

   API: http://127.0.0.1:8000  
   Swagger: http://127.0.0.1:8000/api/schema/swagger-ui/

## Frontend Setup

1. Install dependencies:

   ```bash
   cd Frontend
   npm install
   ```

2. Start the dev server:

   ```bash
   npm run dev
   ```

   App: http://localhost:5173

## API Overview

| Area        | Endpoints                                                                 |
|------------|----------------------------------------------------------------------------|
| Auth       | Login, register (4 steps), logout, interests                               |
| Matching   | Candidates, invites (send, incoming, outgoing, accept, reject)            |
| Chats      | Select/create chat, list chats, messages, send message                    |

See the Swagger UI for full API documentation.

## License

Private.
