import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { Ajv2020 } from "ajv/dist/2020.js";
import { kayitHazirla } from "../src/kontrol.ts";
import { kaynaklariOku } from "../src/oku.ts";

const oku = (yol: string) => JSON.parse(readFileSync(yol, "utf8"));
const eposta = oku("ornek/eposta.json");
const policeler = oku("ornek/policeler.json");
const kaynaklar = await kaynaklariOku(eposta, "ornek");
const cevap = () => oku("ornek/model-cevabi.json");

test("çıktı şemaya uyuyor", () => {
  const gecerli = new Ajv2020().compile(oku("sema.json"));
  assert.ok(gecerli(kayitHazirla(eposta, kaynaklar, cevap(), policeler)), JSON.stringify(gecerli.errors));
});

test("e-posta ve tutanak farklı tarih verirse seçim yapmıyor", () => {
  const k = kayitHazirla(eposta, kaynaklar, cevap(), policeler);
  assert.equal(k.olay_tarihi.durum, "celiskili");
  assert.equal(k.olay_tarihi.deger, null);
});

test("yazım farkını çelişki saymıyor", () => {
  const k = kayitHazirla(eposta, kaynaklar, cevap(), policeler);
  assert.equal(k.plaka.durum, "bulundu");
  assert.equal(k.olay_yeri.deger, "Kadıköy, İstanbul");
});

test("uydurma alıntıyı kullanmıyor", () => {
  const c = cevap();
  c.police_no = [{ deger: "KSK-999", nerede: "e-posta", alinti: "poliçe numaram KSK-999" }];
  const k = kayitHazirla(eposta, kaynaklar, c, policeler);
  assert.equal(k.police_no.deger, null);
  assert.ok(k.calisana_sor.some((s) => s.includes("alıntı metinde bulunamadı")));
});

test("poliçe başka plakaya aitse soruyor", () => {
  const e = { ...eposta, metin: eposta.metin + " Poliçe: KSK-2025-09981" };
  const kay = [{ ad: "e-posta", metin: e.metin }, kaynaklar[1]!];
  const c = cevap();
  c.police_no = [{ deger: "KSK-2025-09981", nerede: "e-posta", alinti: "Poliçe: KSK-2025-09981" }];
  assert.ok(kayitHazirla(e, kay, c, policeler).calisana_sor.some((s) => s.includes("06 XYZ 45")));
});

test("eksik belgeleri listeden buluyor", () => {
  assert.deepEqual(kayitHazirla(eposta, kaynaklar, cevap(), policeler).eksik_belgeler, ["ruhsat", "ehliyet", "fotograf"]);
});
