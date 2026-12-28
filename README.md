<div align="center">

<img src="public/favicon.svg" alt="" width="96" height="96">

# hacettepe ai

An AI assistant for Hacettepe University.<br>
Ask in Turkish or English and get an answer with its sources.

[**Try it at hacettepe.ai**](https://hacettepe.ai) | [Türkçe README](README.tr.md)

</div>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/answer-en-dark.png">
  <img src="docs/images/answer-en-light.png" alt="An answer in hacettepe ai with numbered sources">
</picture>

Course rules, application steps, internship procedures and student services are spread across many Hacettepe websites and PDFs. hacettepe ai searches them for you, answers in plain language and shows which pages the answer came from. Students, staff and anyone curious about the university can use it.

## Features

- **Answers questions about Hacettepe by using thousands of webpages and documents from its knowledge base.** Hacettepe's public information is spread across tens of thousands of pages and this gives you one unified interface to ask all about it.
- **Shows sources of its answers.** Numbered bubbles in the answer link to the pages behind it.
- **It can check live Hacettepe pages.** When stored information may be out of date, it opens that web page before answering.
- **Shows its progress across tool calls.** You can see when it is searching or reading and the answer appears as it is written.
- **Follows the conversation,** so you can ask a follow-up without repeating yourself.
- **Works in Turkish and English,** on phones and computers, in light and dark themes.
- **All of that and it doesn't need any account!** Open the page and ask.

Like any AI assistant, it can make mistakes. Check important details against official Hacettepe sources.

## How it works

1. You ask a question.
2. The assistant searches a knowledge base built from Hacettepe's web pages and documents.
3. If a page may have changed, it reads the live version.
4. It writes a short answer and links each source.

This repository holds the web interface, built with React, TypeScript, Vite and Tailwind CSS. The backend on the other hand is not here, it runs on AWS and its code is not public.

## Your data

Your questions, the answers and your feedback are stored temporarily to improve the assistant, without asking for your name or an account. Please don't type personal information into the chat.

Questions: hacettepeai.contact@gmail.com

## Run it locally

You need Node.js 22.18 or newer.

```bash
git clone https://github.com/UfukTanriverdi8/hacettepe-ai-client.git
cd hacettepe-ai-client
npm ci
```

Start the mock backend, which replies to every question with the same sample answer:

```bash
node scripts/mock-chat.mjs --port 8000
```

Then start the app in a second terminal and open the address it prints:

```bash
npm run dev
```

## Contributing

Bug reports and ideas are welcome in [Issues](https://github.com/UfukTanriverdi8/hacettepe-ai-client/issues). To send code, start with [CONTRIBUTING.md](CONTRIBUTING.md). The longer technical notes are in [docs/](docs/).

## Developer

Designed and developed by **Ufuk Tanrıverdi**.

[GitHub](https://github.com/UfukTanriverdi8) | [LinkedIn](https://www.linkedin.com/in/ufuk-tanr%C4%B1verdi-91a503264/) | hacettepeai.contact@gmail.com

## License

[GPL-3.0](LICENSE). Copyright © 2026 Ufuk Tanrıverdi.
