const DB_KEY = 'info_st_data';

const defaultData = {
  hero: {
    slides: [
      {
        type: 'image',
        url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80',
      },
      {
        type: 'video',
        url: 'https://assets.mixkit.co/videos/preview/mixkit-shopping-in-a-fashion-store-4340-large.mp4',
      }
    ],
    title: 'Produk Berkualitas Untuk Anda',
    paragraph: 'Temukan berbagai produk unggulan kami yang dirancang khusus untuk memenuhi kebutuhan dan gaya hidup modern Anda.',
    infoBarText: 'Kualitas Premium • Terpercaya Sejak 2024 • Produk Asli Indonesia'
  },
  promo: {
    title: 'Promo Spesial Ramadhan',
    description: 'Dapatkan diskon hingga 50% untuk produk kecantikan pilihan. Berlaku hingga akhir bulan ini!',
    image: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80',
    active: true,
    cta: 'Ikuti Promo Sekarang',
    url: 'https://www.instagram.com/sehattentremcenter/'
  },
  products: [
    {
      id: 1,
      name: 'Smart Watch X1',
      spec: 'Waterproof, Heart Rate Monitor, 10 Days Battery',
      image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=500&q=80'
    },
    {
      id: 2,
      name: 'Wireless Earbuds Pro',
      spec: 'Active Noise Cancelling, 24h Playtime',
      image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=500&q=80'
    },
    {
      id: 3,
      name: 'Portable Speaker Mini',
      spec: 'Deep Bass, Bluetooth 5.0, Portable Design',
      image: 'https://images.unsplash.com/photo-1608156639585-34a0a5625506?auto=format&fit=crop&w=500&q=80'
    },
    {
      id: 4,
      name: 'Ultrabook Air Z',
      spec: 'Ultra Thin, Retina Display, 16GB RAM',
      image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=500&q=80'
    }
  ],
  stores: [
    {
      id: 1,
      name: 'Toko Maju Jaya - Pusat',
      address: 'Jl. Ahmad Yani No. 123, Jakarta',
      image: 'https://images.unsplash.com/photo-1534452203293-494d7ddbf7e0?auto=format&fit=crop&w=500&q=80',
      lat: -6.1754,
      lng: 106.8272
    },
    {
      id: 2,
      name: 'Toko Berkah Abadi',
      address: 'Jl. Gatot Subroto No. 45, Jakarta',
      image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=500&q=80',
      lat: -6.2233,
      lng: 106.8122
    },
    {
      id: 3,
      name: 'Sentra Elektronik',
      address: 'Kawasan Industri Pulogadung, Jakarta',
      image: 'https://images.unsplash.com/photo-1472851294608-062f824d29cc?auto=format&fit=crop&w=500&q=80',
      lat: -6.1915,
      lng: 106.9124
    },
    {
      id: 4,
      name: 'Bintang Terang Store',
      address: 'Mal Kelapa Gading Lt. 2, Jakarta',
      image: 'https://images.unsplash.com/photo-1567401893414-76b7b1e5a7a5?auto=format&fit=crop&w=500&q=80',
      lat: -6.1568,
      lng: 106.9084
    },
    {
      id: 5,
      name: 'Cahaya Baru Shop',
      address: 'Grand Indonesia, West Mall, Jakarta',
      image: 'https://images.unsplash.com/photo-1534452203293-494d7ddbf7e0?auto=format&fit=crop&w=500&q=80',
      lat: -6.1953,
      lng: 106.8220
    },
    {
      id: 6,
      name: 'Toko Rejeki Nomplok',
      address: 'Jl. Mangga Dua Raya No. 12, Jakarta',
      image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=500&q=80',
      lat: -6.1376,
      lng: 106.8234
    }
  ],
  gallery: [
    {
      id: 1,
      image: 'https://images.unsplash.com/photo-1511556820780-d912e42b4980?auto=format&fit=crop&w=800&q=80'
    },
    {
      id: 2,
      image: 'https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?auto=format&fit=crop&w=800&q=80'
    },
    {
      id: 3,
      image: 'https://images.unsplash.com/photo-1491933382434-500287f9b54b?auto=format&fit=crop&w=800&q=80'
    }
  ]
};

export const db = {
  get: () => {
    const data = localStorage.getItem(DB_KEY);
    return data ? JSON.parse(data) : defaultData;
  },
  save: (data) => {
    localStorage.setItem(DB_KEY, JSON.stringify(data));
  },
  reset: () => {
    localStorage.setItem(DB_KEY, JSON.stringify(defaultData));
    return defaultData;
  }
};
