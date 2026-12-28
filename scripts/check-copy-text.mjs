// Checks what the copy button puts on the clipboard (src/copyText.ts).
//
//     npm run check:copy-text
//
// It fails quietly otherwise: a wrong rule drops or mangles part of an answer, and nobody sees it
// until the text is pasted somewhere else.

import assert from 'node:assert/strict'
// A .ts import, run under Node's built-in type stripping (Node 22.18+ / 23.6+).
import { toPlainText } from '../src/copyText.ts'

const cases = [
    ['plain text is untouched', 'Kayıt 15 Eylül’de başlar.', 'Kayıt 15 Eylül’de başlar.'],
    ['bold and italic', '**Önemli:** *son* gün ***yarın***', 'Önemli: son gün yarın'],
    ['underscore emphasis', '__Önemli__ ve _son_ gün', 'Önemli ve son gün'],
    ['underscores inside a word', 'ders_kayit_formu.pdf', 'ders_kayit_formu.pdf'],
    ['a multiplication is not emphasis', '3 * 4 * 5', '3 * 4 * 5'],
    ['headings', '## Başvuru\n\nMetin', 'Başvuru\n\nMetin'],
    ['a hash that is not a heading', 'C# dersi, #1', 'C# dersi, #1'],
    ['bullets keep a dash', '* bir\n+ iki\n- üç\n  * dört', '- bir\n- iki\n- üç\n  - dört'],
    ['a bullet that starts bold', '* **Tarih:** 1 Eylül', '- Tarih: 1 Eylül'],
    ['numbered lists', '1. **bir**\n2. iki', '1. bir\n2. iki'],
    [
        'a link keeps its address',
        '[ÖİDB](https://oidb.hacettepe.edu.tr)',
        'ÖİDB (https://oidb.hacettepe.edu.tr)',
    ],
    ['a bold link', '**[ÖİDB](https://a.tr/x)**', 'ÖİDB (https://a.tr/x)'],
    ['bold inside a link', '[**ÖİDB**](https://a.tr/x)', 'ÖİDB (https://a.tr/x)'],
    ['a link whose text is its address', '[https://a.tr](https://a.tr)', 'https://a.tr'],
    ['marks inside an address', 'https://a.tr/_x_/b_c_d ve **son**', 'https://a.tr/_x_/b_c_d ve son'],
    ['a bold bare address', '**https://a.tr/x**', 'https://a.tr/x'],
    ['parentheses in an address', '[Ders](https://a.tr/D_(2026))', 'Ders (https://a.tr/D_(2026))'],
    ['an autolink', '<https://a.tr/x>', 'https://a.tr/x'],
    ['inline code is literal', '`a * b * c` ve `**x**`', 'a * b * c ve **x**'],
    ['fenced code is literal', '```py\nx = "**a**"\n# not\n```', 'x = "**a**"\n# not'],
    ['escaped marks', '\\*zorunlu\\* 1\\. madde', '*zorunlu* 1. madde'],
    ['quotes and rules', '> alıntı\n\n---\n\nson', 'alıntı\n\nson'],
    ['tables', '| Ders | AKTS |\n|---|:-:|\n| **BBM101** | 6 |', 'Ders | AKTS\nBBM101 | 6'],
    ['a one-column table', '| Ders |\n|---|\n| BBM101 |', 'Ders\nBBM101'],
    ['a date range is not a table rule', '1-5 Eylül - kayıt', '1-5 Eylül - kayıt'],
    ['empty', '', ''],
]

for (const [name, markdown, expected] of cases) {
    assert.equal(toPlainText(markdown), expected, name)
}

console.log(`copy text: ${cases.length} cases ok`)
