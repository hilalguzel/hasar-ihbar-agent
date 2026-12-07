<<<<<<< HEAD
# Hasar ihbar agent'ı (küçük prototip)

Bir hasar ihbarı e-postasını ve ekindeki kaza tutanağını okuyup çalışanın onaylayacağı bir taslak kayıt hazırlar.

Örnekte müşteri "dün akşam" diyor (13 Mart), tutanakta 12 Mart yazıyor. Agent birini seçmiyor, çalışana soruyor.

## Çalıştırma

Node.js 22 gerekir.

```bash
npm install
npm run demo   # anahtarsız: LLM çağrılmaz, elle yazılmış örnek cevap kullanılır
npm test
```

Gerçek LLM ile: `.env.example` dosyasını `.env` olarak kopyala, `ANTHROPIC_API_KEY` ekle, sonra `npm start`.

## Nasıl çalışıyor

1. `src/oku.ts`: e-postayı ve PDF ekini metne çevirir.
2. `src/cikar.ts`: LLM bilgileri, aldığı cümlelerle birlikte listeler. Karar vermez.
3. `src/kontrol.ts`: alıntı gerçekten metinde var mı bakar, e-posta ile belgeyi karşılaştırır, poliçeyi sorgular, eksik belgeleri bulur. Burada LLM yok.

Çıktının şeması: `sema.json`

## Eksikler

- Taranmış PDF için OCR yok.
- Tek bir örnekle denendi, doğruluğu ölçülmedi.
- Aciliyete ayrı bir ilk adımda değil, aynı LLM çağrısında bakılıyor.
- Alıntının metinde olması, doğru yorumlandığını garanti etmez. Son onay çalışanda.
- Poliçe listesi ve belge kuralları örnek. Kişiler, plakalar ve tutanak uydurma.

Kod Claude ile birlikte yazıldı.
=======
# hasar-ihbar-agent
>>>>>>> dfcfccffc729aa4f62c6ebf383b22096989a9568
