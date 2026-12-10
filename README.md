# 🚀 [WiZpro – AI-Powered Code Review](https://wiz-pro-g5pc.vercel.app/)

<p align="center">
  <a href="https://github.com/beyonder07" target="_blank">
    <img src="https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white" alt="GitHub" />
  </a>
  <a href="https://www.linkedin.com/in/rajul-mishra-621548258/" target="_blank">
    <img src="https://img.shields.io/badge/LinkedIn-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white" alt="LinkedIn" />
  </a>
</p>

> **Live Demo:** [https://wiz-pro-g5pc.vercel.app/](https://wiz-pro-g5pc.vercel.app/)

---

## ✨ Overview
WiZpro is an AI-powered code review platform that gives you instant feedback on your code quality, helps you find bugs, and improves your coding skills with personalized AI guidance. Built with Next.js (frontend) and Node.js/Express (backend), WiZpro leverages Google Gemini AI for smart, actionable code reviews.

---

## 🧩 Features
- **⚡ Instant Analysis:** Get immediate feedback on your code quality and improvements.
- **🐞 Bug Detection:** Automatically identify potential bugs and security vulnerabilities.
- **📈 Skill Improvement:** Learn best practices and improve your coding skills with AI guidance.
- **🌗 Dark/Light Mode:** Toggle between beautiful dark and light themes.
- **📝 Multi-language Support:** Review code in JavaScript, Python, C, C++, and more.
- **🎨 Interactive UI:** Modern, responsive, and user-friendly interface.

---

## 🛠️ Tech Stack
- **Framework:** Next.js 15 (App Router + API Routes monolith)
- **Frontend:** React 18, Tailwind CSS, GSAP, Radix UI
- **AI:** Google Gemini API (`@google/generative-ai`)
- **Deployment:** Single Vercel deployment

---

## 🚀 Getting Started

### 1. **Clone the Repository**
```bash
git clone https://github.com/beyonder07/WizPro.git
cd WizPro
```

### 2. **Install Dependencies**
```bash
npm install
```

### 3. **Configure Environment Variables**
Create a `.env.local` file in the project root:
```env
GOOGLE_GEMINI_KEY=your-google-gemini-api-key
# Optional: override default model (gemini-3.5-flash-lite)
# GEMINI_MODEL=gemini-3.5-flash-lite
```

### 4. **Run Locally**
```bash
npm run dev
```

---

## 🌐 Deployment
Deploy the repository directly on **Vercel** with Root Directory set to `.` (repository root) and add `GOOGLE_GEMINI_KEY` in Vercel Environment Variables.

---

## 📦 Environment Variables
| Variable            | Required | Description                                      |
|---------------------|----------|--------------------------------------------------|
| `GOOGLE_GEMINI_KEY` | Yes      | Google Gemini API Key (or `GEMINI_API_KEY`)      |
| `GEMINI_MODEL`      | No       | Gemini model name (defaults to `gemini-3.5-flash-lite`) |

---

## 🖥️ Usage
1. Paste or write your code in the editor.
2. Select the language and click **Review Code**.
3. Instantly receive AI-powered feedback, bug detection, and improvement suggestions.

---

## 📚 Documentation
- [Features](https://wiz-pro-g5pc.vercel.app/features)
- [How It Works](https://wiz-pro-g5pc.vercel.app/how-it-works)
- [Pricing](https://wiz-pro-g5pc.vercel.app/pricing)
- [Documentation](https://wiz-pro-g5pc.vercel.app/documentation)

---

## 🤝 Contributing
Pull requests are welcome! For major changes, please open an issue first to discuss what you would like to change.

---

## 📝 License
[MIT](LICENSE)

---

> **Deployed at:** [https://wiz-pro-g5pc.vercel.app/](https://wiz-pro-g5pc.vercel.app/) 

<!-- START_STATS_SECTION -->
### 📊 Auto-Update Stats
- **Last Active:** 12/10/2026, 12:57:53 AM
- **Latest Focus:** RESTful API Rate Limiting and Security Headers
- **Current Streak Status:** Active 🔥
- **Commit Mode:** Automated Daily Log System
<!-- END_STATS_SECTION -->
