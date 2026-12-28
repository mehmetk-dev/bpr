'use client'

import RecruitmentPostingsTable, { type RecruitmentPosting } from '@/components/recruitment-postings-table'

export const ZABITA_POSTINGS: RecruitmentPosting[] = [
  {
    id: 'kadikoy-2027-zabita',
    kurum: 'Kadıköy Belediye Başkanlığı',
    logo: '/institution-logos/kadikoy-belediyesi.png',
    logoVariant: 'wordmark',
    logoBg: '#0b5c7a',
    logoText: 'KB',
    sehir: 'İstanbul · Kadıköy',
    donem: 'Açıktan Alım · 2027',
    tur: '9. Derece Zabıta Memuru · Ön Lisans',
    tarih: '15 – 19 Mart 2027',
    dateStart: '2027-03-15',
    dateEnd: '2027-03-19',
    kontenjan: 10,
    tabanPuan: null,
    notlar: 'Herhangi bir ön lisans · KPSSP93 ≥ 65 · Erkek: A2 ehliyet · Kadın: B ehliyet · Boy ve kilo şartı · 30 yaş altı · Şahsen başvuru',
    detay: '657 sayılı Kanuna tabi toplam 31 zabıta memuru alınacak (11 lise P94, 10 ön lisans P93, 10 lisans P3). Ön lisans kadrolarının 8’i erkek (en az A2 sınıfı sürücü belgesi), 2’si kadın (en az B sınıfı sürücü belgesi) adaylara ayrılmıştır; lise ve lisans kadrolarının tamamı en az B sınıfı ehliyet ister. Başvurular 15–19 Mart 2027’de mesai günlerinde 08.30–16.00 arasında Hasanpaşa Mah., Fahrettin Kerim Gökay Cad. No:2 Kadıköy/İSTANBUL adresindeki İnsan Kaynakları ve Eğitim Müdürlüğüne şahsen yapılır (boy ve kilo ölçümü başvuru sırasında yapılır). Kadro sayısının 5 katı aday 26 Mart 2027’de www.kadikoy.bel.tr adresinde ilan edilir. Sözlü sınav 5–6 Nisan 2027’de Evlendirme Dairesi B Salonu’nda, uygulamalı sınav 7–8 Nisan 2027’de Caferağa Spor Salonu’nda saat 09.30’da başlar.',
    sartlar: [
      'Herhangi bir ön lisans programından mezun olmak (e-Devlet barkodlu / noter onaylı / asıl belge)',
      '2026 KPSSP93 en az 65 ve ÖSYM doğrulama kodlu sonuç belgesi',
      'Sürücü belgesi: Erkek adaylar en az A2 sınıfı, kadın adaylar en az B sınıfı (fotokopi/noter/barkodlu geçici belge)',
      'Sınavın yapıldığı tarihte 30 yaşını doldurmamış olmak',
      'Erkeklerde en az 167 cm, kadınlarda en az 160 cm boy ve boyun 1 m üzerindeki kısmıyla kilo arasında ±10 kg’dan fazla fark olmaması',
      'Erkek adaylar için ilan şartlarına uygun askerlik durumu',
      'İmzalı başvuru formu, hangi kadroya başvuracağına dair dilekçe (yalnızca 1 kadro), kimlik fotokopisi ve son 6 ayda çekilmiş 2 biyometrik fotoğraf',
      'Yabancı okul mezunları için denklik belgesi',
    ],
    basvuruUrl: 'https://www.kadikoy.bel.tr',
    pdfUrl: '/ilan-pdfleri/kadikoy-2027-zabita.pdf',
    updated: '18 Aralık 2026',
  },
  {
    id: 'zeytinburnu-2027-zabita',
    kurum: 'Zeytinburnu Belediye Başkanlığı',
    logo: '/institution-logos/zeytinburnu-belediyesi.png',
    logoBg: '#14745e',
    logoText: 'ZB',
    sehir: 'İstanbul · Zeytinburnu',
    donem: 'Açıktan Alım · 2027',
    tur: '8. Derece Zabıta Memuru · Ön Lisans',
    tarih: '11 – 13 Ocak 2027',
    dateStart: '2027-01-11',
    dateEnd: '2027-01-13',
    kontenjan: 30,
    tabanPuan: null,
    notlar: 'Herhangi bir ön lisans · KPSSP93 ≥ 70 · Boy ve kilo şartı · 30 yaş altı · Şahsen başvuru',
    detay: '657 sayılı Kanuna tabi 30 zabıta memuru alınacak. Kadroların 27’si erkek, 3’ü kadın adaylara ayrılmıştır. Kadro tablosunda en az B sınıfı ehliyet şartı erkek adaylar için belirtilmiştir. Başvurular 11–13 Ocak 2027’de 09.30–12.00 ve 13.00–16.30 arasında Beştelsiz Mahallesi, Belediye Caddesi No:5 adresindeki Yazı İşleri Müdürlüğüne şahsen yapılır. Boy ve kilo ölçümü başvuru sırasında yapılır. Kontenjanın beş katı aday ile son sıradaki adayla eşit puanlı olanlar sınava çağrılır. Sınava girecek adaylar 20 Ocak 2027’de açıklanır. Sözlü ve uygulamalı sınav 1 Şubat 2027 saat 09.00’da belediye hizmet binasında başlar.',
    sartlar: [
      'Herhangi bir ön lisans programından mezun olmak ve mezuniyet belgesini hazırlamak',
      '2026 KPSSP93 en az 70 ve doğrulama kodlu ÖSYM sonuç belgesi',
      'Sınav tarihinde 30 yaşını doldurmamış olmak',
      'Erkeklerde en az 167 cm, kadınlarda en az 160 cm boy ve boyun 100 cm üzerindeki kısmıyla kilo arasında en fazla 10 kg fark',
      'Erkek adaylar için en az B sınıfı sürücü belgesi ve ilan şartlarına uygun askerlik durumu',
      'İmzalı başvuru formu, kimlik fotokopisi ve son altı ayda çekilmiş iki biyometrik fotoğraf',
      'Yurt dışı mezunları için denklik belgesi',
    ],
    basvuruUrl: 'https://zeytinburnu.istanbul/duyurular/zabita-memur-alimi-duyurusu/',
    pdfUrl: '/ilan-pdfleri/zeytinburnu-2027-zabita.pdf',
    updated: '5 Aralık 2026',
  },
]

export default function ZabitaPostingsTable({ todayInTurkey }: { todayInTurkey: string }) {
  return (
    <RecruitmentPostingsTable
      todayInTurkey={todayInTurkey}
      postings={ZABITA_POSTINGS}
      title="Zabıta İlanları"
      kicker="BELEDİYE ZABITA MEMURU ALIMLARI"
      summary="Ön lisans mezunlarının başvurabileceği zabıta alımları"
      lastChecked="18 Aralık 2026"
      storageKey="puanpusula:zabita-checklist"
    />
  )
}
