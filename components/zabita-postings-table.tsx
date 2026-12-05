'use client'

import RecruitmentPostingsTable, { type RecruitmentPosting } from '@/components/recruitment-postings-table'

export const ZABITA_POSTINGS: RecruitmentPosting[] = [
  {
    id: 'zeytinburnu-2027-zabita',
    kurum: 'Zeytinburnu Belediye Başkanlığı',
    logo: '/institution-logos/zeytinburnu-belediyesi.png',
    logoBg: '#14745e',
    logoText: 'ZB',
    sehir: 'İstanbul · Zeytinburnu',
    donem: 'Açıktan Atama · 2027',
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
      lastChecked="5 Aralık 2026"
      storageKey="puanpusula:zabita-checklist"
    />
  )
}
