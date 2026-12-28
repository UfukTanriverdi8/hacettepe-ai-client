# Release 3.5.0: credit, data notice and homepage polish

Closes #34. The approved mockups are the "Seçimler" page of the private design canvas.

## Why

The app is live for real users, but nothing in it says who built it or that conversations are stored. This release adds both in a few quiet lines, and fixes small things a first-time visitor meets.

**Goals**
- A visitor can see who built the app and what happens to their questions, in Turkish and English, without leaving the page.
- A shared link shows a recognizable card.

**Not goals**
- A terms of service, privacy policy, consent popup or cookie banner.
- A formal KVKK notice. That needs the university's KVKK contact before the full launch.
- New colors, fonts or layout.
- Backend changes, React 19 (#11), the accessibility pass (#17) and the preamble question (#22).

## What changes

### Homepage
- The header shows only the name on an empty chat. The logo sits above the greeting at 56px.
- When the first question is sent, the logo moves to its 28px place in the header, over the same 500ms the input takes to slide down. "New chat" plays it in reverse.
- With reduced motion, or when a saved chat is loaded, the logo is simply in its final place.
- A credit line sits at the bottom of the page and disappears once a chat starts: "Geliştiren: **Ufuk Tanrıverdi**" / "Developed by **Ufuk Tanrıverdi**". The name links to LinkedIn. It is hidden when the window is under 416px tall, such as a phone on its side.
- The disclaimer under the input ends with a "Verileriniz" / "Your data" button, which opens About. It stays visible during a chat.
- The bottom of the page gets safe-area padding, so nothing sits under the iPhone home indicator. #21 stays open for the check on real phones.

### About
In order: the description, the data notice, the credit with GitHub and LinkedIn links, then a footer with the source link and "© 2026 Ufuk Tanrıverdi · v3.5.0". The dialog scrolls if the screen is too short.

> Hacettepe AI, Hacettepe Üniversitesi hakkındaki sorularınızı yanıtlayan bir yapay zeka asistanıdır. Öğrenciler, personel ve üniversiteyi merak eden herkes kullanabilir. Yanıtlarını Hacettepe kaynaklarına dayandırır, gerektiğinde güncel web sayfalarına da bakar.

> Hacettepe AI is an AI assistant that answers questions about Hacettepe University. Students, staff and anyone curious about the university can use it. It bases its answers on Hacettepe resources and checks live web pages when needed.

> **Verileriniz.** Sorularınız, yanıtlar ve geri bildirimleriniz asistanı geliştirmek için isim veya hesap bilgisi istenmeden, geçici olarak saklanır. Lütfen sohbete kişisel bilgi yazmayın. Sorularınız için: hacettepeai.contact@gmail.com

> **Your data.** Your questions, the answers and your feedback are stored temporarily to improve the assistant, without asking for your name or an account. Please don't type personal information into the chat. Questions: hacettepeai.contact@gmail.com

| | Turkish | English |
|---|---|---|
| Credit | Tasarlayan ve geliştiren | Designed and developed by |
| Source link | Arayüzün kaynak kodu | Frontend source code |

### Copy button
- An icon button to the left of the feedback button, with a "Kopyala" / "Copy" tooltip and label. It shows a check mark for two seconds after copying.
- It appears when the answer has finished, and stays after the answer is rated.
- It copies readable text without Markdown symbols such as `**` and `#`, because most answers will be pasted into chat apps. Lists keep their dashes and numbers, and links keep their address. Source numbers are not copied.
- If the browser refuses, a toast says the answer could not be copied.

### Question box
Added during the build.
- It starts at one line and grows to six (three on a phone held sideways), then scrolls. The send button stays at the bottom right.
- Enter sends and Shift+Enter breaks the line. On touch screens Enter breaks the line and the button sends.
- A counter shows from 1,800 characters. Past 2,000, the backend's limit, the question cannot be sent and nothing is cut off.
- A long word or address in a sent question wraps inside its bubble.

### New chat dialog
The text says the chat is removed from this browser, because the server keeps its own copy for a while.

> Bu sohbet tarayıcınızdan silinir ve asistan önceki soruları hatırlamaz.

> This chat is removed from your browser, and the assistant will not remember earlier questions.

### Link preview
- A 1200x630 PNG in `public/`: red background, white box with a red deer, "hacettepe ai" in white. No sentence and no credit.
- `index.html` gets the title "Hacettepe AI", the description "Hacettepe Üniversitesi yapay zeka asistanı" and the author name.
- Preview tags need a full address, so the image is always loaded from `https://hacettepe.ai`. The card therefore works only after Bilgi İşlem puts the new build there.

### Project files
- `package.json` gets the author.
- The README gets its screenshot, taken from the finished app in light and dark.
- `CLAUDE.md` and `docs/components.md` describe the new pieces.

## Approaches

**Moving the logo**
1. Two logos, one in each place. On the first question, the header logo starts from the measured position of the center one and animates to its own. *Chosen:* the layout stays as it is, and `ChatInput` never remounts.
2. One floating logo positioned by hand. Every window resize and language change would need new coordinates.
3. Fade one out and the other in. Simplest, but it loses the movement you picked.

**Copied text**
1. A small function that strips Markdown symbols. *Chosen:* easy to test in a script like the repo's other checks.
2. Copy the raw Markdown. Symbols show up when pasted.
3. Copy the text from the page. Lists lose their dashes, and source numbers get mixed in.

## How it is checked

- A new `check:copy-text` script, added to CI and to the lists in `CLAUDE.md` and `CONTRIBUTING.md`.
- `check:browser` also opens About from the data link and presses the copy button.
- All existing CI checks.
- By eye against the mock backend: both languages, both themes, desktop and phone widths, a short screen, reduced motion, and the logo's move in both directions.

## Release

1. Build on `dev`. Each push updates staging.
2. Bump the version to 3.5.0 in its own commit.
3. Open the pull request into `main` with `Closes #34`. Merging deploys production on CloudFront.
4. Change the GitHub description to "An AI assistant for Hacettepe University".
5. Build the zip for Bilgi İşlem from the released commit, with the full CloudFront addresses in `config.json`, for hacettepe.ai and huai.hacettepe.edu.tr.
6. After they deploy it, ask one question on each site and share a hacettepe.ai link to see the card.
