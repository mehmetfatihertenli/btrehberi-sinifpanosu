// Sınıf panosu sayfasındaki liste buradan gelir.
//
// Yeni bir şey eklemek için:
//   1. Dosyalarını bu depoya bir klasör olarak at. Örnek: ornek-klasor/index.html
//   2. Aşağıdaki köşeli parantezin içine bir kayıt ekle:
//
//   { ad: 'Görünecek ad', aciklama: 'Kısa açıklama', adres: 'ornek-klasor/', konu: '7. sınıf' },
//
// ad ve adres zorunlu. aciklama, konu ve tarih ('2027-01-15') isteğe bağlı.
// Konu yazarsan listenin üstünde filtre düğmeleri çıkar. Tarih yazarsan en yeni kayıt başa gelir.
//
// Kartta resim çıksın istersen klasörüne kapak.jpg koy (1280x800) ve satıra ekle: resim: 'ornek-klasor/kapak.jpg'

window.ICERIK = [
  { ad: 'Kâğıttan 3D\'ye', aciklama: 'Kâğıdı boya, kameraya göster, tahtada üç boyutlu canlansın. 1-8. sınıflar için 177 konu.', adres: 'kagittan-3d/', konu: 'Bütün dersler', tarih: '2027-01-02', resim: 'kagittan-3d/kapak.jpg' },
  { ad: 'Kâğıt piyano', aciklama: 'Piyano tuşlarını yazdır, kamerayla kâğıtta çal. Deneme sürümü.', adres: 'kagit-piyano/', konu: 'Müzik', tarih: '2026-12-31' },
];
