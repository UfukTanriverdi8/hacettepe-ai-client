<div align="center">

<img src="public/favicon.svg" alt="" width="96" height="96">

# hacettepe ai

Hacettepe Üniversitesi için bir yapay zeka asistanı.<br>
Türkçe veya İngilizce sorun, yanıtı kaynaklarıyla birlikte alın.

[**hacettepe.ai'de deneyin**](https://hacettepe.ai) | [English README](README.md)

</div>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/answer-tr-dark.png">
  <img src="docs/images/answer-tr-light.png" alt="hacettepe ai’de numaralı kaynakları olan bir yanıt">
</picture>

Ders kuralları, başvuru adımları, staj süreçleri ve öğrenci hizmetleri, Hacettepe'nin farklı sitelerine ve PDF'lerine dağılmış durumda. hacettepe ai bu kaynaklarda sizin yerinize arama yapar, sorunuzu sade bir dille yanıtlar ve bilgiyi hangi sayfalardan aldığını gösterir. Öğrenciler, personel ve üniversiteyi merak eden herkes kullanabilir.

## Özellikler

- **Hacettepe hakkındaki soruları, bilgi tabanındaki binlerce web sayfası ve belgeyi kullanarak yanıtlar.** Hacettepe'nin herkese açık web içeriği on binlerce sayfaya yayılmış durumda. Bu araç, hepsine tek bir arayüzden ulaşmanızı sağlar.
- **Yanıtlarının kaynaklarını gösterir.** Yanıttaki numaralar, bilginin alındığı sayfalara götürür.
- **Hacettepe sayfalarının güncel haline bakabilir.** Kayıtlı bilgi eskimiş olabilecekse, yanıtlamadan önce o web sayfasını açar.
- **Araçlarını kullanırken ne yaptığını gösterir.** Arama yaptığını veya bir sayfayı okuduğunu görürsünüz, yanıt da yazıldıkça ekrana gelir.
- **Konuşmayı takip eder.** Önceki sorunuzu tekrarlamadan devam edebilirsiniz.
- **Türkçe ve İngilizce çalışır.** Telefonda ve bilgisayarda, açık ve koyu temada kullanabilirsiniz.
- **Üstelik bunların hiçbiri için hesap gerekmez!** Sayfayı açın ve sorun.

Her yapay zeka asistanı gibi hata yapabilir. Önemli bilgileri Hacettepe'nin resmi kaynaklarından doğrulayın.

## Nasıl çalışır?

1. Sorunuzu yazarsınız.
2. Asistan, Hacettepe'nin web sayfalarından ve belgelerinden oluşturulan bilgi tabanında arama yapar.
3. Bir sayfa değişmiş olabilecekse güncel halini okur.
4. Kısa bir yanıt yazar ve kaynaklarını ekler.

Bu depoda uygulamanın web arayüzü bulunur. Arayüz React, TypeScript, Vite ve Tailwind CSS ile geliştirildi. Arka uç ise burada değil, AWS üzerinde çalışıyor ve kodu herkese açık değil.

## Verileriniz

Sorularınız, yanıtlar ve geri bildirimleriniz asistanı geliştirmek için isim veya hesap bilgisi istenmeden, geçici olarak saklanır. Lütfen sohbete kişisel bilgi yazmayın.

Sorularınız için: hacettepeai.contact@gmail.com

## Bilgisayarınızda çalıştırın

Node.js 22.18 veya daha yeni bir sürüm gerekir.

```bash
git clone https://github.com/UfukTanriverdi8/hacettepe-ai-client.git
cd hacettepe-ai-client
npm ci
```

Her soruya aynı örnek yanıtı veren deneme sunucusunu başlatın:

```bash
node scripts/mock-chat.mjs --port 8000
```

Ardından ikinci bir terminalde uygulamayı başlatın ve ekranda yazan adresi açın:

```bash
npm run dev
```

## Katkıda bulunun

Hata bildirimlerinizi ve fikirlerinizi [Issues](https://github.com/UfukTanriverdi8/hacettepe-ai-client/issues) sayfasına yazabilirsiniz. Kod göndermek için önce [CONTRIBUTING.md](CONTRIBUTING.md) dosyasına bakın. Ayrıntılı teknik notlar [docs/](docs/) klasöründe. Bu belgeler İngilizcedir.

## Geliştirici

Tasarlayan ve geliştiren: **Ufuk Tanrıverdi**

[GitHub](https://github.com/UfukTanriverdi8) | [LinkedIn](https://www.linkedin.com/in/ufuk-tanr%C4%B1verdi-91a503264/) | hacettepeai.contact@gmail.com

## Lisans

[GPL-3.0](LICENSE). Telif hakkı © 2026 Ufuk Tanrıverdi.
