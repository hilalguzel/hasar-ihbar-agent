export type Eposta = { gonderim_tarihi: string; konu: string; metin: string; ekler: string[] };

/** Okunan her metin: ya e-postanın kendisi ya da bir ek. */
export type Kaynak = { ad: string; metin: string };

/** Modelin bulduğu tek bir bilgi ve onu aldığı yer. */
export type Aday = { deger: string; nerede: string; alinti: string };

export type AlanAdi = "police_no" | "plaka" | "olay_tarihi" | "olay_yeri";

export type ModelCevabi = {
  acil: boolean;
  ihbar_turu: string;
  belgeler: { dosya: string; tur: string }[];
} & Record<AlanAdi, Aday[]>;

export type Bilgi = {
  deger: string | null;
  durum: "bulundu" | "yok" | "celiskili";
  kaynaklar: { nerede: string; alinti: string }[];
};

export type Police = { police_no: string; plaka: string; baslangic: string; bitis: string };

export type Kayit = {
  acil: boolean;
  ek_var: boolean;
  ihbar_turu: string;
  gelen_belgeler: string[];
  eksik_belgeler: string[];
  calisana_sor: string[];
} & Record<AlanAdi, Bilgi>;
