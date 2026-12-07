import type {
  Aday,
  AlanAdi,
  Bilgi,
  Eposta,
  Kayit,
  Kaynak,
  ModelCevabi,
  Police,
} from "./tipler.ts";

// Örnek liste. Gerçeği operasyon ekibiyle çıkarılmalı.
const ISTENEN_BELGELER: Record<string, string[]> = {
  kaza: ["kaza_tutanagi", "ruhsat", "ehliyet", "fotograf"],
  cam: ["ruhsat", "fotograf"],
};

const ALAN_ADLARI: Record<AlanAdi, string> = {
  police_no: "Poliçe numarası",
  plaka: "Plaka",
  olay_tarihi: "Olay tarihi",
  olay_yeri: "Olay yeri",
};

const kucult = (s: string) =>
  s.toLocaleLowerCase("tr").replace(/\s+/g, " ").trim();
const sadeceHarfRakam = (s: string) => kucult(s).replace(/[^\p{L}\p{N}]/gu, "");

/** Modelin gösterdiği cümle, gösterdiği kaynakta gerçekten var mı? */
export function alintiGercekMi(aday: Aday, kaynaklar: Kaynak[]): boolean {
  const kaynak = kaynaklar.find((k) => k.ad === aday.nerede);
  return (
    !!kaynak &&
    aday.alinti.trim() !== "" &&
    kucult(kaynak.metin).includes(kucult(aday.alinti))
  );
}

function ayniMi(alan: AlanAdi, a: string, b: string): boolean {
  const [x, y] = [sadeceHarfRakam(a), sadeceHarfRakam(b)];
  // "Kadıköy" ile "Kadıköy, İstanbul" çelişki değil, biri daha ayrıntılı.
  return alan === "olay_yeri" ? x.includes(y) || y.includes(x) : x === y;
}

/** E-posta ile belgeyi yan yana koyar. Farklıysa seçim yapmaz. */
export function karsilastir(alan: AlanAdi, adaylar: Aday[]): Bilgi {
  const kaynaklar = adaylar.map(({ nerede, alinti }) => ({ nerede, alinti }));
  if (adaylar.length === 0) return { deger: null, durum: "yok", kaynaklar };

  const hepsiAyni = adaylar.every((a) =>
    adaylar.every((b) => ayniMi(alan, a.deger, b.deger)),
  );
  if (!hepsiAyni) return { deger: null, durum: "celiskili", kaynaklar };

  const enAyrintili = adaylar.reduce((a, b) =>
    b.deger.length > a.deger.length ? b : a,
  );
  return { deger: enAyrintili.deger, durum: "bulundu", kaynaklar };
}

function policeyiKontrolEt(kayit: Kayit, policeler: Police[]): string[] {
  const { police_no, plaka, olay_tarihi } = kayit;
  const plakadan = plaka.deger
    ? policeler.filter(
        (p) => sadeceHarfRakam(p.plaka) === sadeceHarfRakam(plaka.deger!),
      )
    : [];

  if (police_no.durum === "yok") {
    return plakadan.map(
      (p) =>
        `Poliçe numarası yazmıyor. Plakadan ${p.police_no} bulundu, doğru mu?`,
    );
  }
  if (!police_no.deger) return [];

  const police = policeler.find(
    (p) => sadeceHarfRakam(p.police_no) === sadeceHarfRakam(police_no.deger!),
  );
  if (!police) return [`${police_no.deger} numaralı poliçe sistemde yok.`];

  const sorular: string[] = [];
  if (plaka.deger && !plakadan.includes(police))
    sorular.push(
      `Poliçe ${police.plaka} plakasına ait, ihbarda ${plaka.deger} yazıyor.`,
    );
  const tarih = olay_tarihi.deger;
  if (tarih && (tarih < police.baslangic || tarih > police.bitis))
    sorular.push("Poliçe olay tarihinde geçerli değil.");
  return sorular;
}

/** Modelin cevabını alır, kontrol eder ve çalışanın onaylayacağı taslak kayda çevirir. */
export function kayitHazirla(
  eposta: Eposta,
  kaynaklar: Kaynak[],
  cevap: ModelCevabi,
  policeler: Police[],
): Kayit {
  const sorular: string[] = [];

  const alan = (ad: AlanAdi): Bilgi => {
    const gercek = cevap[ad].filter((a) => alintiGercekMi(a, kaynaklar));
    if (gercek.length < cevap[ad].length)
      sorular.push(
        `${ALAN_ADLARI[ad]}: modelin gösterdiği bir alıntı metinde bulunamadı, kullanılmadı.`,
      );

    const bilgi = karsilastir(ad, gercek);
    if (bilgi.durum === "celiskili") {
      sorular.push(
        `${ALAN_ADLARI[ad]} çelişkili: ${gercek.map((a) => `${a.nerede} → ${a.deger}`).join(", ")}. Hangisi doğru?`,
      );
    }
    if (bilgi.durum === "yok" && ad !== "police_no")
      sorular.push(`${ALAN_ADLARI[ad]} bulunamadı.`);
    return bilgi;
  };

  const gelen = [
    ...new Set(
      cevap.belgeler
        .filter((b) => eposta.ekler.includes(b.dosya))
        .map((b) => b.tur),
    ),
  ];
  const istenen = ISTENEN_BELGELER[cevap.ihbar_turu];
  if (!istenen)
    sorular.push(
      `"${cevap.ihbar_turu}" için belge listesi tanımlı değil, eksik belgeleri elle kontrol et.`,
    );

  const kayit: Kayit = {
    acil: cevap.acil,
    ek_var: eposta.ekler.length > 0,
    ihbar_turu: cevap.ihbar_turu,
    police_no: alan("police_no"),
    plaka: alan("plaka"),
    olay_tarihi: alan("olay_tarihi"),
    olay_yeri: alan("olay_yeri"),
    gelen_belgeler: gelen,
    eksik_belgeler: (istenen ?? []).filter((b) => !gelen.includes(b)),
    calisana_sor: sorular,
  };

  const policeSorulari = policeyiKontrolEt(kayit, policeler);
  if (kayit.police_no.durum === "yok" && policeSorulari.length === 0)
    policeSorulari.push("Poliçe numarası bulunamadı.");
  sorular.push(...policeSorulari);
  return kayit;
}
