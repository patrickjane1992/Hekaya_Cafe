import React, { useState, useEffect, useMemo, useCallback, useRef, ReactNode } from 'react';
import Papa from 'papaparse';
import { 
  Coffee, 
  Moon, 
  Sun, 
  MapPin, 
  Clock, 
  ChevronRight, 
  Percent,
  Search,
  Quote as QuoteIcon,
  Phone,
  Instagram,
  Facebook,
  Info,
  Send,
  Share2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import useEmblaCarousel from 'embla-carousel-react';
import Autoplay from 'embla-carousel-autoplay';

/** Utility for tailwind classes */
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// CSV URLs
const URLS = {
  SETTINGS: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vTwwqimjVLDhHkz6l3K3S_Z5ldOtL478QZfiAWAp0MfwNhXSlvifJMse5YmAbHPvMNwlC289b500zHo/pub?gid=0&single=true&output=csv',
  CATEGORIES: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vTwwqimjVLDhHkz6l3K3S_Z5ldOtL478QZfiAWAp0MfwNhXSlvifJMse5YmAbHPvMNwlC289b500zHo/pub?gid=1902056007&single=true&output=csv',
  MENU: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vTwwqimjVLDhHkz6l3K3S_Z5ldOtL478QZfiAWAp0MfwNhXSlvifJMse5YmAbHPvMNwlC289b500zHo/pub?gid=1009219660&single=true&output=csv',
  OFFERS: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vTwwqimjVLDhHkz6l3K3S_Z5ldOtL478QZfiAWAp0MfwNhXSlvifJMse5YmAbHPvMNwlC289b500zHo/pub?gid=1682973962&single=true&output=csv',
  QUOTES: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vTwwqimjVLDhHkz6l3K3S_Z5ldOtL478QZfiAWAp0MfwNhXSlvifJMse5YmAbHPvMNwlC289b500zHo/pub?gid=563635669&single=true&output=csv',
  OPINIONS: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vTwwqimjVLDhHkz6l3K3S_Z5ldOtL478QZfiAWAp0MfwNhXSlvifJMse5YmAbHPvMNwlC289b500zHo/pub?gid=1920944142&single=true&output=csv',
  FOOTER: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vTwwqimjVLDhHkz6l3K3S_Z5ldOtL478QZfiAWAp0MfwNhXSlvifJMse5YmAbHPvMNwlC289b500zHo/pub?gid=452207182&single=true&output=csv',
  ATMOSPHERE: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vTwwqimjVLDhHkz6l3K3S_Z5ldOtL478QZfiAWAp0MfwNhXSlvifJMse5YmAbHPvMNwlC289b500zHo/pub?gid=1624773006&single=true&output=csv',
  HEADER: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vTwwqimjVLDhHkz6l3K3S_Z5ldOtL478QZfiAWAp0MfwNhXSlvifJMse5YmAbHPvMNwlC289b500zHo/pub?gid=1381317379&single=true&output=csv',
  DYNAMIC_HERO: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vTwwqimjVLDhHkz6l3K3S_Z5ldOtL478QZfiAWAp0MfwNhXSlvifJMse5YmAbHPvMNwlC289b500zHo/pub?gid=875087685&single=true&output=csv',
};

// Types
interface Settings {
  PrimaryColor: string;
  Shape: 'Round' | 'Square';
  TickerText: string;
  MainText?: string;
  AboutUsText: string;
  Logo?: string;
}

interface Category {
  Name: string;
  Image: string;
}

interface MenuItem {
  Category: string;
  Image: string;
  Name: string;
  Price: string;
  OldPrice: string;
  Description: string;
  Notes: string;
}

interface Offer {
  Image: string;
  Name: string;
  Description: string;
  Price: string;
  OldPrice?: string;
}

interface Quote {
  Quote: string;
}

interface Opinion {
  Name: string;
  Position: string;
  Saying: string;
}

interface FooterItem {
  Item: string;
  Details: string;
}

const FALLBACK_MENU_IMAGES: Record<string, string> = {
  'قهوة': 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&q=80&w=800',
  'مشروبات باردة': 'https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&q=80&w=800',
  'حلويات': 'https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&q=80&w=800',
  'ساندوتشات': 'https://images.unsplash.com/photo-1550507992-eb63ffee0847?auto=format&fit=crop&q=80&w=800',
  'default': 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&q=80&w=800'
};

const getFallbackImage = (category?: string) => {
  if (!category) return FALLBACK_MENU_IMAGES.default;
  const key = Object.keys(FALLBACK_MENU_IMAGES).find(k => category.includes(k));
  return key ? FALLBACK_MENU_IMAGES[key] : FALLBACK_MENU_IMAGES.default;
};

const hexToRgb = (hex: string) => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}` : '139, 69, 19';
};

const COLOR_THEMES = [
  { name: 'حكاية', color: '#4e3921', bg: '#fae9d9', secondary: '#565747' },
  { name: 'القهوة', color: '#8B4513', bg: '#fdf8f5' },
  { name: 'كريسماس', color: '#af111c', bg: '#fffafa', accent: '#165b33' },
  { name: 'ديني', color: '#1B4D3E', bg: '#f5fff5' },
  { name: 'توت', color: '#800020', bg: '#fff5f7' },
  { name: 'ليلي', color: '#191970', bg: '#f5f7ff' }
];

export default function App() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [categoriesData, setCategoriesData] = useState<Category[]>([]);
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [opinions, setOpinions] = useState<Opinion[]>([]);
  const [footerItems, setFooterItems] = useState<FooterItem[]>([]);
  const [galleryImages, setGalleryImages] = useState<string[]>([]);
  const [mainTexts, setMainTexts] = useState<string[]>([]);
  const [currentMainTextIndex, setCurrentMainTextIndex] = useState(0);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);
  const [selectedColor, setSelectedColor] = useState<string>(() => {
    return localStorage.getItem('primaryColor') || '#4e3921';
  });
  const [activeSection, setActiveSection] = useState('hero');
  const [randomQuote, setRandomQuote] = useState<string>('قهوتك، حكايتك اليومية.');
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [scrolled, setScrolled] = useState(false);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [isFiltering, setIsFiltering] = useState(false);

  // Get Specialized Links from Footer
  const instagramLink = useMemo(() => {
    const raw = footerItems.find(f => f.Item.toLowerCase().includes('instagram') || f.Item.includes('انستجرام'))?.Details;
    if (!raw || raw === '#') return '#';
    if (raw.startsWith('http')) return raw;
    const handle = raw.startsWith('@') ? raw.slice(1) : raw;
    return `https://instagram.com/${handle}`;
  }, [footerItems]);

  const facebookLink = useMemo(() => {
    const raw = footerItems.find(f => f.Item.toLowerCase().includes('facebook') || f.Item.includes('فيسبوك'))?.Details;
    if (!raw || raw === '#') return '#';
    if (raw.startsWith('http')) return raw;
    return `https://facebook.com/${raw}`;
  }, [footerItems]);

  const phoneLink = useMemo(() => {
    const p = footerItems.find(f => f.Item.toLowerCase().includes('phone') || f.Item.includes('هاتف') || f.Item.includes('اتصال'))?.Details;
    return p ? `tel:${p.replace(/\s/g, '')}` : '#';
  }, [footerItems]);

  const sharingLink = useMemo(() => {
    return footerItems.find(f => f.Item.toLowerCase().includes('share') || f.Item.includes('مشاركة'))?.Details || '';
  }, [footerItems]);

  const orderLink = useMemo(() => {
    const rawLink = footerItems.find(f => 
      f.Item.toLowerCase().includes('tawseel') || 
      f.Item.includes('توصيل') || 
      f.Item.toLowerCase().includes('order') ||
      f.Item.includes('اطلب الان') ||
      f.Item.includes('طلب')
    )?.Details || '';

    if (!rawLink) return '#';
    
    // If it's just digits, assume WhatsApp
    if (/^\+?\d+$/.test(rawLink.replace(/\s/g, ''))) {
      return `https://wa.me/${rawLink.replace(/[\s\+]/g, '')}`;
    }
    return rawLink;
  }, [footerItems]);

  // Scroll Listener for Navbar and Section Tracking
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
      
      const sections = ['hero', 'offers', 'categories', 'atmosphere', 'footer-info'];
      const current = sections.find(section => {
        const el = document.getElementById(section);
        if (el) {
          const rect = el.getBoundingClientRect();
          return rect.top <= 200 && rect.bottom >= 200;
        }
        return false;
      });
      if (current) setActiveSection(current);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Embla Carousel Hooks
  const [emblaOffersRef] = useEmblaCarousel({ loop: true, direction: 'rtl', align: 'start' }, [Autoplay({ delay: 4000, stopOnInteraction: false })]);
  const [emblaOpinionsRef] = useEmblaCarousel({ loop: true, direction: 'rtl', align: 'start' }, [Autoplay({ delay: 5000, stopOnInteraction: false })]);
  const [emblaGalleryRef] = useEmblaCarousel({ loop: true, direction: 'rtl', align: 'start' }, [Autoplay({ delay: 3000, stopOnInteraction: false })]);

  useEffect(() => {
    if (!loading) {
      const timer = setTimeout(() => {
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
        document.body.scrollTop = 0; // For Safari
        document.documentElement.scrollTop = 0; // For Chrome, Firefox, IE and Opera
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [loading]);

  // Enhanced Fuzzy key finder helper
  const findVal = (row: any, possibleKeys: string[]) => {
    if (!row) return '';
    const rowKeys = Object.keys(row);
    
    // Normalize keys for comparison (Arabic normalization)
    const normalize = (s: string) => s.toLowerCase()
      .replace(/\s/g, '')
      .replace(/[أإآ]/g, 'ا')
      .replace(/ة/g, 'ه')
      .replace(/ى/g, 'ي');
    
    const normalizedRowKeys = rowKeys.map(rk => ({ original: rk, normalized: normalize(rk) }));
    const normalizedPossibleKeys = possibleKeys.map(pk => normalize(pk));

    // 1. Try exact matches after trimming
    for (const pKey of possibleKeys) {
      const found = rowKeys.find(rk => rk.trim() === pKey);
      if (found !== undefined) return row[found];
    }

    // 2. Try normalized exact matches
    for (const pKeyNorm of normalizedPossibleKeys) {
      const found = normalizedRowKeys.find(rk => rk.normalized === pKeyNorm);
      if (found) return row[found.original];
    }
    
    // 3. Try partial normalized matching
    for (const pKeyNorm of normalizedPossibleKeys) {
      if (!pKeyNorm) continue;
      const found = normalizedRowKeys.find(rk => 
        rk.normalized.includes(pKeyNorm) || pKeyNorm.includes(rk.normalized)
      );
      if (found) return row[found.original];
    }

    return '';
  };

  // Parse CSV Helper
  const fetchData = async <T,>(url: string): Promise<T[]> => {
    return new Promise((resolve, reject) => {
      Papa.parse(url, {
        download: true,
        header: true,
        delimiter: ',',
        skipEmptyLines: 'greedy',
        complete: (results) => {
          const gid = url.split('gid=')[1] || 'unknown';
          console.group(`📊 CSV Data Fetch: GID ${gid}`);
          console.log(`URL: ${url}`);
          console.log(`Rows found: ${results.data.length}`);
          if (results.data.length > 0) {
            console.log(`First row headers:`, Object.keys(results.data[0]));
            console.log(`First row sample:`, results.data[0]);
          }
          if (results.errors.length > 0) {
            console.warn(`Parsing errors:`, results.errors);
          }
          console.groupEnd();
          resolve(results.data as T[]);
        },
        error: (err) => {
          console.error(`❌ Fetch error for URL ${url}:`, err);
          reject(err);
        },
      });
    });
  };

  useEffect(() => {
    const init = async () => {
      try {
        console.log('🚀 Initializing data fetch...');
        const [settingsData, catData, menuData, offersData, quotesData, opinionsData, footerData, atmosphereData, headerData, dynamicHeroData] = await Promise.all([
          fetchData<any>(URLS.SETTINGS),
          fetchData<any>(URLS.CATEGORIES),
          fetchData<any>(URLS.MENU),
          fetchData<any>(URLS.OFFERS),
          fetchData<any>(URLS.QUOTES),
          fetchData<any>(URLS.OPINIONS),
          fetchData<any>(URLS.FOOTER),
          fetchData<any>(URLS.ATMOSPHERE),
          fetchData<any>(URLS.HEADER),
          fetchData<any>(URLS.DYNAMIC_HERO),
        ]);

        if (settingsData && settingsData.length > 0) {
          const baseSettings = settingsData[0];
          
          // Extract logo from headerData
          const logoRow = headerData.find(h => {
            const catName = findVal(h, ['CategoryName', 'Name', 'الاسم', 'العنصر']).toLowerCase();
            return catName.includes('logo') || catName.includes('شعار');
          }) || headerData[0]; // Fallback to first row if not found

          const logoUrl = findVal(logoRow, ['ImageURL', 'Link', 'Photo']);
          
          setSettings({
            ...baseSettings,
            Logo: logoUrl
          });
        }
        
        // Comprehensive Categories Mapping
        const mappedCats = catData.map((c: any) => {
          const name = findVal(c, ['CategoryName', 'Name', 'الاسم', 'القسم', 'Category', 'الأقسام', 'اسم القسم', 'الأصناف', 'Title', 'Section']);
          const image = findVal(c, ['CategoryImageURL', 'Image', 'الصورة', 'Link', 'Photo', 'صورة', 'لينك']);
          return { Name: name, Image: image };
        }).filter(c => c.Name);
        
        console.log('✅ Final Categories State:', mappedCats);
        setCategoriesData(mappedCats);

        // Comprehensive Menu Mapping
        const mappedMenu = menuData.map((m: any) => ({
          Category: findVal(m, ['Category', 'القسم', 'الأقسام', 'اسم القسم']),
          Image: findVal(m, ['ImageURL', 'Image', 'الصورة', 'Photo', 'صورة']),
          Name: findVal(m, ['Name', 'الاسم', 'المنتج', 'اسم المنتج']),
          Price: findVal(m, ['Price', 'السعر']),
          OldPrice: findVal(m, ['OldPrice', 'السعر السابق', 'القديم', 'سعر سابق']),
          Description: findVal(m, ['Description', 'الوصف', 'تفاصيل', 'وصف المنتج']),
          Notes: findVal(m, ['Notes', 'ملاحظات', 'Note'])
        })).filter(item => item.Name);
        
        console.log('✅ Final Menu State:', mappedMenu.length, 'items');
        setMenu(mappedMenu);

        // Mapping for offers
        const mappedOffers = offersData.map(o => ({
          Image: findVal(o, ['ImageURL', 'Image', 'الصورة', 'صورة', 'لينك', 'Link', 'Photo']),
          Name: findVal(o, ['Title', 'Name', 'الاسم', 'العرض', 'اسم العرض', 'العروض', 'اسم']),
          Description: findVal(o, ['Description', 'الوصف', 'تفاصيل العرض', 'المكونات', 'Details']),
          Price: findVal(o, ['Price', 'السعر', 'سعر العرض', 'السعر والخصم', 'القيمة', 'Cost']),
          OldPrice: findVal(o, ['OldPrice', 'السعر السابق', 'بدلاً من', 'قبل', 'السعر قبل'])
        })).filter(o => o.Name || o.Description); 
        console.log('✅ Final Offers State:', mappedOffers.length, 'items');
        setOffers(mappedOffers);

        // Mapping for Quotes
        const mappedQuotes = quotesData.map(q => ({
          Quote: findVal(q, ['Quote', 'العبارة', 'نص', 'القول', 'حكمة', 'عبارة اليوم'])
        })).filter(q => q.Quote);
        setQuotes(mappedQuotes);
        
        if (mappedQuotes.length > 0) {
          const randomIndex = Math.floor(Math.random() * mappedQuotes.length);
          setRandomQuote(mappedQuotes[randomIndex].Quote);
        }

        // Mapping for Opinions
        const mappedOpinions = opinionsData.map(o => ({
          Name: findVal(o, ['Name', 'الاسم', 'العميل']),
          Position: findVal(o, ['Position', 'الوظيفة', 'المسمى']),
          Saying: findVal(o, ['Saying', 'القول', 'الرأي', 'التعليق'])
        })).filter(o => o.Name && o.Saying);
        setOpinions(mappedOpinions);

        // Mapping for Footer
        const mappedFooter = footerData.map(f => ({
          Item: findVal(f, ['Item', 'العنصر', 'الاسم', 'نوع المعلومة']),
          Details: findVal(f, ['Details', 'التفاصيل', 'المعلومة', 'الرابط'])
        })).filter(f => f.Item && f.Details);
        setFooterItems(mappedFooter);

        // Mapping for Atmosphere Gallery Images
        const mappedGallery = atmosphereData
          .map(a => findVal(a, ['ImageURL', 'Link', 'Photo', 'URL']))
          .filter(val => val && val.startsWith('http'));
        
        if (mappedGallery.length > 0) {
          setGalleryImages(mappedGallery);
        } else {
          // Fallback only if atmosphere CSV is empty
          const gFromOpinions = opinionsData.map(o => findVal(o, ['Image', 'الصورة', 'صورة', 'Link', 'Photo', 'Gallery', 'أجواء'])).filter(val => val && val.startsWith('http'));
          const gFromFooter = footerData.filter(f => {
            const item = findVal(f, ['Item', 'العنصر']).toLowerCase();
            return item.includes('image') || item.includes('صورة') || item.includes('gallery') || item.includes('atmosphere') || item.includes('أجواء');
          }).map(f => findVal(f, ['Details', 'التفاصيل'])).filter(val => val && val.startsWith('http'));
          
          const finalGallery = [...new Set([...gFromOpinions, ...gFromFooter])];
          if (finalGallery.length > 0) {
            setGalleryImages(finalGallery);
          }
        }

        // Mapping for Dynamic Hero Text
        const mappedMainTexts = dynamicHeroData
          .map(d => findVal(d, ['MainText', 'Text', 'النص']))
          .filter(val => val && val.trim() !== '');
        
        if (mappedMainTexts.length > 0) {
          setMainTexts(mappedMainTexts);
        } else if (settingsData[0]?.MainText) {
          setMainTexts([settingsData[0].MainText]);
        }

      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };

    init();
  }, []);

  // Cycle through main hero texts
  useEffect(() => {
    if (mainTexts.length <= 1) return;
    
    const interval = setInterval(() => {
      setCurrentMainTextIndex((prev) => (prev + 1) % mainTexts.length);
    }, 5000); // Change every 5 seconds
    
    return () => clearInterval(interval);
  }, [mainTexts]);

  // Sync Light Mode only (Removing Dark Mode support)
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('dark');
    document.body.classList.remove('dark');
    localStorage.setItem('theme', 'light');
  }, []);

  const filteredMenu = useMemo(() => {
    let result = menu;
    if (activeCategory) {
      result = result.filter((item) => item.Category === activeCategory);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(item => 
        item.Name.toLowerCase().includes(q) || 
        item.Description.toLowerCase().includes(q)
      );
    }
    return result;
  }, [menu, activeCategory, searchQuery]);

  const groupedMenu = useMemo(() => {
    const groups: Record<string, MenuItem[]> = {};
    const noteOrder: string[] = [];

    filteredMenu.forEach(item => {
      const note = item.Notes?.trim() || 'General';
      if (!groups[note]) {
        groups[note] = [];
        noteOrder.push(note);
      }
      groups[note].push(item);
    });

    return { groups, noteOrder };
  }, [filteredMenu]);

  const activeTheme = useMemo(() => {
    return COLOR_THEMES.find(t => t.color === selectedColor) || COLOR_THEMES[0];
  }, [selectedColor]);

  const primaryColor = selectedColor || settings?.PrimaryColor || activeTheme.color;
  const bgColor = (selectedColor ? activeTheme.bg : settings?.BackgroundColor) || activeTheme.bg || '#fafaf9';
  const borderRadius = settings?.Shape === 'Round' ? '1.5rem' : '0.25rem';

  // Save color to storage
  useEffect(() => {
    if (selectedColor) {
      localStorage.setItem('primaryColor', selectedColor);
    }
  }, [selectedColor]);

  const handleCategoryClick = useCallback((catName: string) => {
    setIsFiltering(true);
    setActiveCategory(prev => prev === catName ? null : catName);
    setShowAll(false);
    
    // Smooth scroll to menu
    setTimeout(() => {
      const el = document.getElementById('menu-display');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setIsFiltering(false);
    }, 400);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-stone-50 overflow-hidden">
        <motion.div 
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative mb-8"
        >
          <motion.div
            animate={{ 
              y: [0, -20, 0],
              rotate: [0, 5, -5, 0]
            }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          >
            {settings?.Logo ? (
              <img src={settings.Logo} className="w-24 h-24 md:w-40 md:h-40 object-contain p-2" alt="Hekaya Logo" />
            ) : (
              <Coffee className="w-16 h-16 md:w-24 md:h-24 text-[var(--primary)]" style={{ color: settings?.PrimaryColor }} />
            )}
          </motion.div>
          <motion.div 
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="absolute -bottom-2 left-0 right-0 h-1 bg-stone-200 rounded-full"
          />
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="text-center space-y-2"
        >
          <h2 className="text-xl md:text-3xl font-black tracking-widest text-stone-900">حكاية كافيه</h2>
          <p className="text-stone-400 text-xs md:text-sm font-medium">نصنع لك لحظات لا تُنسى...</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div 
      dir="rtl"
      className="min-h-screen text-stone-900 font-sans transition-colors duration-500 overflow-x-hidden"
      style={{ 
        backgroundColor: bgColor,
        ['--primary' as any]: primaryColor,
        ['--primary-rgb' as any]: hexToRgb(primaryColor),
        ['--radius' as any]: borderRadius 
      }}
    >
      {/* Mobile Navigation Bar */}
      <div className="md:hidden fixed bottom-6 left-1/2 -translate-x-1/2 z-[100] w-[90%] max-w-sm">
        <div className="bg-white/80 backdrop-blur-2xl border border-stone-200/50 rounded-2xl flex justify-around items-center py-3 px-2 shadow-2xl">
          <MobileNavItem href="#offers" icon={<Percent className="w-5 h-5" />} label="العروض" active={activeSection === 'offers'} />
          <MobileNavItem href="#categories" icon={<Coffee className="w-5 h-5" />} label="المنيو" active={activeSection === 'categories' || (activeSection === 'hero' && (!!activeCategory || showAll))} />
          <MobileNavItem href="#footer-info" icon={<Info className="w-5 h-5" />} label="من نحن" active={activeSection === 'footer-info' || activeSection === 'atmosphere'} />
        </div>
      </div>

      {/* Ticker - Fully Fixed */}
      {settings?.TickerText && (
        <div className="bg-stone-900 text-white py-1.5 md:py-2.5 overflow-hidden fixed top-0 left-0 right-0 z-[100] border-b border-white/10 shadow-2xl">
          <div className="whitespace-nowrap animate-marquee flex gap-16 items-center">
            {[...Array(12)].map((_, i) => (
              <span key={i} className="text-[10px] md:text-xs font-black tracking-[0.3em] opacity-90 uppercase shrink-0">{settings.TickerText}</span>
            ))}
          </div>
        </div>
      )}

      {/* Navbar - Refined Fixed Position */}
      <nav className={cn(
        "px-4 py-2 md:px-8 md:py-4 flex justify-between items-center max-w-6xl mx-auto fixed left-0 right-0 z-[90] transition-all duration-700",
        scrolled 
          ? "bg-white/90 backdrop-blur-2xl shadow-xl border-b border-stone-200/50 top-0" 
          : cn("bg-transparent", settings?.TickerText ? "top-7 md:top-10" : "top-0")
      )}>
        <div className="flex items-center gap-2 md:gap-4">
          <motion.div 
            whileHover={{ scale: 1.1, rotate: 10 }}
            className="w-12 h-12 md:w-20 md:h-20 flex items-center justify-center overflow-hidden"
            style={{ backgroundColor: settings?.Logo ? 'transparent' : 'var(--primary)', borderRadius: settings?.Logo ? '0' : 'var(--radius)' }}
          >
            {settings?.Logo ? (
              <img src={settings.Logo} className="w-full h-full object-contain p-1" alt="Logo" />
            ) : (
              <Coffee className="w-5 h-5 md:w-8 md:h-8 text-white" />
            )}
          </motion.div>
          <div className="flex flex-col">
            <h1 className="text-lg md:text-3xl font-black tracking-tighter leading-none">حكاية كافيه</h1>
            <span className="text-[10px] md:text-xs font-black text-stone-600 tracking-[0.1em] uppercase mt-0.5">Hekaya Cafe</span>
          </div>
        </div>
        
        <div className="flex items-center gap-2 md:gap-6">
          {/* Color Switcher - Now visible on mobile too */}
          <div className="flex items-center gap-1.5 p-1.5 bg-stone-100/50 rounded-full border border-stone-200">
            {COLOR_THEMES.map(t => (
              <button
                key={t.name}
                onClick={() => setSelectedColor(t.color)}
                className={cn(
                  "w-4 h-4 md:w-5 md:h-5 rounded-full transition-all hover:scale-125 border-2",
                  primaryColor === t.color ? "border-white scale-110 shadow-lg" : "border-transparent opacity-60"
                )}
                style={{ backgroundColor: t.color }}
                title={t.name}
              />
            ))}
          </div>
          <div className="hidden lg:flex items-center gap-8 pr-8 border-r border-stone-200 ml-8 text-center leading-tight">
            <a href="#offers" className={cn(
              "text-xs font-black transition-all tracking-widest flex flex-col items-center group",
              activeSection === 'offers' ? "text-[var(--primary)]" : "text-stone-400 hover:text-[var(--primary)]"
            )}>
              <span>العروض</span>
              <motion.span 
                animate={{ 
                  scale: activeSection === 'offers' ? 1.1 : 1,
                  opacity: activeSection === 'offers' ? 1 : 0.6
                }}
                className="text-[9px] font-black uppercase tracking-wider"
              >
                Offers
              </motion.span>
            </a>
            <a href="#categories" className={cn(
              "text-xs font-black transition-all tracking-widest flex flex-col items-center group",
              activeSection === 'categories' ? "text-[var(--primary)]" : "text-stone-400 hover:text-[var(--primary)]"
            )}>
              <span>المنيو</span>
              <motion.span 
                animate={{ 
                  scale: activeSection === 'categories' ? 1.1 : 1,
                  opacity: activeSection === 'categories' ? 1 : 0.6
                }}
                className="text-[9px] font-black uppercase tracking-wider"
              >
                Menu
              </motion.span>
            </a>
            <a href="#footer-info" className={cn(
              "text-xs font-black transition-all tracking-widest flex flex-col items-center group",
              activeSection === 'footer-info' || activeSection === 'atmosphere' ? "text-[var(--primary)]" : "text-stone-400 hover:text-[var(--primary)]"
            )}>
              <span>من نحن</span>
              <motion.span 
                animate={{ 
                  scale: activeSection === 'footer-info' || activeSection === 'atmosphere' ? 1.1 : 1,
                  opacity: activeSection === 'footer-info' || activeSection === 'atmosphere' ? 1 : 0.6
                }}
                className="text-[9px] font-black uppercase tracking-wider"
              >
                About
              </motion.span>
            </a>
            <motion.a 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              href={orderLink}
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-2 bg-[var(--primary)] text-white font-black text-xs rounded-full flex items-center gap-2 hover:shadow-xl hover:shadow-[var(--primary)]/20 transition-all"
            >
              <Share2 className="w-3.5 h-3.5 rotate-90" />
              <span>اطلب الآن</span>
            </motion.a>
          </div>
        </div>
      </nav>

      {/* Spacer to prevent overlap */}
      <div className={cn("h-14 md:h-24", settings?.TickerText && "mt-7 md:mt-10")} />

      {/* Hero Section - More Compact */}
          <header id="hero" className="px-5 py-10 md:py-32 text-center max-w-5xl mx-auto relative overflow-visible">
        <motion.div
           initial={{ opacity: 0, y: 30 }}
           whileInView={{ opacity: 1, y: 0 }}
           viewport={{ once: true }}
           transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
           className="relative z-10 space-y-6 md:space-y-10"
        >
          <div className="min-h-[140px] md:min-h-[280px] flex items-center justify-center">
            <AnimatePresence mode="wait">
              <motion.h2 
                key={currentMainTextIndex}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                className="text-[clamp(1.75rem,8vw,5.5rem)] font-black leading-[1.1] text-stone-900 tracking-tighter"
              >
                {mainTexts.length > 0 ? (
                  <span className="whitespace-pre-line">
                    {mainTexts[currentMainTextIndex].split(' ').map((word, i) => (
                      <span key={i}>
                        <span style={{ 
                          color: (i === 1 || i === 4) ? 'var(--primary)' : 'inherit' 
                        }}>
                          {word}
                        </span>
                        {' '}
                      </span>
                    ))}
                  </span>
                ) : (
                  <>اكتشف <span style={{ color: 'var(--primary)' }}>حكايتك</span> <br className="hidden md:block"/> في كل رشفة</>
                )}
              </motion.h2>
            </AnimatePresence>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2 md:pt-4 w-full max-w-lg mx-auto">
            <motion.button 
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => {
                const el = document.getElementById('categories');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }}
              className="w-full py-4 bg-[var(--primary)] text-white rounded-full font-black text-sm md:text-base shadow-xl md:shadow-2xl shadow-[var(--primary)]/20"
            >
              تصفح القائمة
            </motion.button>
            <motion.a
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              href={orderLink}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-4 bg-white text-[var(--primary)] border-2 border-[var(--primary)] rounded-full font-black text-sm md:text-base flex items-center justify-center gap-2"
            >
              <span>اطلب الآن</span>
              <Share2 className="w-4 h-4 rotate-90" />
            </motion.a>
          </div>
          
          <div className="relative inline-block max-w-[280px] md:max-w-2xl px-4 md:px-12 mt-4 md:mt-16">
            <motion.div
              initial={{ x: 20, opacity: 0, rotate: -10 }}
              whileInView={{ x: 0, opacity: 0.1, rotate: 0 }}
              transition={{ type: "spring", damping: 15 }}
              className="absolute -top-8 -right-4 md:-top-24 md:-right-12 pointer-events-none"
            >
              <QuoteIcon className="w-8 h-8 md:w-28 md:h-28" style={{ color: 'var(--primary)' }} />
            </motion.div>
            
            <motion.p 
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="text-base md:text-3xl text-stone-400 font-medium italic leading-relaxed selection:bg-[var(--primary)] selection:text-white"
            >
              "{randomQuote}"
            </motion.p>
            
            <motion.div
              initial={{ x: -20, opacity: 0, rotate: 10 }}
              whileInView={{ x: 0, opacity: 0.1, rotate: 0 }}
              transition={{ type: "spring", damping: 15, delay: 0.1 }}
              className="absolute -bottom-8 -left-4 md:-bottom-24 md:-left-12 pointer-events-none"
            >
              <QuoteIcon className="w-8 h-8 md:w-28 md:h-28 rotate-180" style={{ color: 'var(--primary)' }} />
            </motion.div>
          </div>
        </motion.div>
      </header>


      <main className="max-w-6xl mx-auto px-5 mb-20 md:mb-32 space-y-20 md:space-y-32">
        {/* Offers Section - Elevated to top for better visibility */}
        {offers.length > 0 && (
          <section id="offers" className="space-y-8 md:space-y-12">
            <div className="flex items-end justify-between border-b border-stone-200 pb-4 md:pb-6">
              <div className="space-y-1 md:space-y-2 text-right">
                <h3 className="text-2xl md:text-5xl font-black tracking-tight">عروض حكاية</h3>
                <span className="text-[var(--primary)] font-black tracking-[0.2em] md:tracking-[0.3em] text-[10px] md:text-sm uppercase block opacity-80">Special Bundles & Deals</span>
              </div>
              <div className="hidden md:flex gap-2">
                <div className="w-12 h-1 bg-stone-200 rounded-full overflow-hidden">
                  <motion.div 
                    animate={{ x: ["-100%", "100%"] }}
                    transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                    className="w-full h-full bg-[var(--primary)]"
                  />
                </div>
              </div>
            </div>
            
            <div className="embla" ref={emblaOffersRef} dir="rtl">
              <div className="embla__container">
                {offers.map((offer, idx) => (
                  <div key={idx} className="embla__slide w-[280px] md:w-[500px] shrink-0 pl-4 md:pl-6 leading-none">
                    <OfferCard offer={offer} />
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Categories & Search */}
        <section id="categories" className="space-y-10 md:space-y-16">
          <div className="max-w-2xl mx-auto space-y-6 md:space-y-8">
            <div className="text-center space-y-2 md:space-y-3">
              <h3 className="text-2xl md:text-5xl font-black tracking-tight">ابحث عما تشتهي</h3>
              <span className="text-[var(--primary)] font-black tracking-[0.2em] md:tracking-[0.3em] text-[10px] md:text-sm uppercase block opacity-80">Menu Explorer</span>
            </div>
            
            <motion.div 
              layout
              className={cn(
                "relative group transition-all duration-500",
                searchQuery || activeCategory ? "scale-105 shadow-2xl shadow-[var(--primary)]/10" : ""
              )}
            >
              <input 
                type="text"
                placeholder="ابحث عن قهوتك، الحلا، أو الوجبات..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full py-4 md:py-7 px-8 md:px-10 pr-14 md:pr-16 bg-white border-2 md:border-4 border-stone-100 rounded-2xl md:rounded-3xl focus:ring-0 focus:border-[var(--primary)] outline-none transition-all shadow-xl md:shadow-2xl text-base md:text-xl text-center font-bold text-stone-900 placeholder:text-stone-300"
              />
              <div className="absolute right-5 md:right-7 top-1/2 -translate-y-1/2 text-stone-300 group-focus-within:text-[var(--primary)] transition-colors">
                <Search className="w-5 h-5 md:w-7 md:h-7" />
              </div>
            </motion.div>
          </div>

          <div className="flex flex-wrap justify-center gap-8 md:gap-16 px-2">
            {categoriesData.map((cat, idx) => (
              <motion.button
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.05 }}
                whileHover={{ y: -5, scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                key={idx}
                onClick={() => handleCategoryClick(cat.Name)}
                className={cn(
                  "flex flex-col items-center gap-6 md:gap-8 transition-all group shrink-0",
                  activeCategory === cat.Name ? "z-10" : "opacity-80 hover:opacity-100"
                )}
              >
                <div className={cn(
                  "w-20 h-20 md:w-40 md:h-40 transition-all duration-700 shrink-0 flex items-center justify-center relative",
                  activeCategory === cat.Name 
                    ? "scale-110 drop-shadow-[0_15px_30px_rgba(var(--primary-rgb),0.5)] ring-4 ring-[var(--primary)] ring-offset-4 rounded-full bg-white" 
                    : "hover:scale-110"
                )}>
                  <img 
                    src={cat.Image || getFallbackImage(cat.Name)} 
                    alt={cat.Name} 
                    className="w-full h-full object-contain transition-transform duration-700 p-2"
                    onError={(e) => { e.currentTarget.src = getFallbackImage(cat.Name); }}
                    loading="lazy"
                  />
                  {activeCategory === cat.Name && (
                    <motion.div 
                      layoutId="cat-active-glow"
                      className="absolute inset-0 bg-[var(--primary)]/20 blur-xl -z-10 rounded-full"
                    />
                  )}
                </div>
                <span className={cn(
                  "font-black text-[11px] md:text-base tracking-[0.1em] md:tracking-[0.2em] transition-all duration-300",
                  activeCategory === cat.Name 
                    ? "text-[var(--primary)] scale-110 opacity-100 underline decoration-2 underline-offset-4 md:underline-offset-8" 
                    : "text-stone-600 opacity-80 group-hover:opacity-100"
                )}>{cat.Name}</span>
              </motion.button>
            ))}
          </div>
        </section>

        {/* Dynamic Menu Display */}
        <AnimatePresence mode="wait">
          {(activeCategory || searchQuery || showAll) && (
            <motion.section 
              id="menu-display"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="space-y-6 md:space-y-10 scroll-mt-20 md:scroll-mt-32"
            >
              <div className="flex items-center justify-between border-b border-stone-200 pb-4">
                <h3 className="text-xl md:text-3xl font-black flex items-center gap-2">
                  <span className="w-1.5 h-6 rounded-full" style={{ backgroundColor: 'var(--primary)' }} />
                  {searchQuery ? `البحث عن: ${searchQuery}` : (activeCategory || 'قائمة الطعام')}
                </h3>
                <div className="flex gap-2">
                  {(searchQuery || activeCategory || showAll) && (
                    <button 
                      onClick={() => { 
                        setActiveCategory(null); 
                        setSearchQuery(''); 
                        setShowAll(false);
                        // Scroll back to categories section
                        setTimeout(() => {
                          const el = document.getElementById('categories');
                          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                        }, 150);
                      }} 
                      className="px-4 py-1.5 bg-white border border-stone-100 rounded-full text-[10px] md:text-sm font-bold hover:bg-stone-50 transition-all text-stone-600"
                    >
                      إغلاق القائمة ✕
                    </button>
                  )}
                </div>
              </div>

              {isFiltering ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-6">
                  {[...Array(6)].map((_, i) => (
                    <div key={i} className="bg-white p-4 rounded-3xl flex gap-4 h-32 border border-stone-100 shadow-sm">
                      <Skeleton className="w-24 h-full shrink-0" />
                      <div className="flex-grow space-y-3 py-2">
                        <Skeleton className="w-3/4 h-5" />
                        <Skeleton className="w-full h-8" />
                        <Skeleton className="w-1/4 h-4 ml-auto" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : filteredMenu.length > 0 ? (
                <div className="space-y-12">
                  {groupedMenu.noteOrder.map((note) => (
                    <div key={note} className="space-y-6">
                      {note !== 'General' && (
                        <div className="flex items-center gap-4">
                          <h4 className="text-lg md:text-2xl font-black text-stone-900 flex items-center gap-2">
                            <span className="w-1.5 h-6 rounded-full" style={{ backgroundColor: 'var(--primary)' }} />
                            {note}
                          </h4>
                          <div className="h-px bg-stone-100 flex-grow opacity-50" />
                        </div>
                      )}
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-6">
                        {groupedMenu.groups[note].map((item: MenuItem, idx: number) => (
                          <MenuCard key={`${item.Name}-${idx}`} item={item} />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-20 text-center space-y-4">
                  <div className="inline-block p-4 bg-stone-50 rounded-full">
                    <Coffee className="w-8 h-8 text-stone-300" />
                  </div>
                  <p className="text-stone-400 font-medium">عذراً، لم نجد ما تبحث عنه حالياً.</p>
                </div>
              )}
            </motion.section>
          )}
        </AnimatePresence>

        {/* Testimonials */}
        {opinions.length > 0 && (
          <section className="space-y-12">
            <div className="text-center space-y-2">
              <h3 className="text-2xl md:text-4xl font-black">آراء عملائنا</h3>
              <p className="text-stone-500 text-xs md:text-base leading-none">آراء نفتخر بها من محبي حكاية كافيه</p>
              <span className="text-[10px] text-stone-300 uppercase tracking-widest block opacity-50">Client Opinions</span>
            </div>
            
            <div className="embla" ref={emblaOpinionsRef} dir="rtl">
              <div className="embla__container">
                {opinions.map((opinion, idx) => (
                  <div key={idx} className="embla__slide w-[300px] md:w-[450px] shrink-0 pl-4 md:pl-6">
          <motion.div
            whileHover={{ y: -5 }}
            className="bg-white p-8 shadow-xl relative group overflow-hidden h-full flex flex-col border border-stone-100"
            style={{ borderRadius: 'var(--radius)' }}
          >
            <QuoteIcon className="absolute -top-4 -left-4 w-20 h-20 opacity-5 text-[var(--primary)] -rotate-12 transition-transform group-hover:scale-125" />
            <div className="relative z-10 space-y-4 flex flex-col h-full">
              <p className="text-stone-600 italic leading-relaxed text-sm md:text-base flex-grow text-center">"{opinion.Saying}"</p>
              <div className="flex items-center justify-center gap-3 pt-4 border-t border-stone-100">
                          <div className="w-10 h-10 rounded-full bg-[var(--primary)]/10 flex items-center justify-center text-[var(--primary)] font-black text-sm">
                            {opinion.Name[0]}
                          </div>
                          <div>
                            <h5 className="font-bold text-xs md:text-sm">{opinion.Name}</h5>
                            <p className="text-[10px] text-stone-400 uppercase tracking-widest">{opinion.Position}</p>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* About Section */}
        {settings?.AboutUsText && (
          <section className="relative max-w-4xl mx-auto">
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="bg-white p-10 md:p-20 rounded-[var(--radius)] shadow-2xl border border-stone-100 text-center space-y-8 relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-[var(--primary)]/5 rounded-bl-[100%] pointer-events-none" />
              <div className="absolute bottom-0 left-0 w-32 h-32 bg-[var(--primary)]/5 rounded-tr-[100%] pointer-events-none" />
              
              <div className="flex justify-center text-[var(--primary)] opacity-10">
                {settings?.Logo ? (
                  <img src={settings.Logo} className="w-28 h-28 md:w-48 md:h-48 object-contain" alt="Hekaya" />
                ) : (
                  <Coffee className="w-20 h-20 md:w-32 md:h-32" />
                )}
              </div>
              <div className="space-y-4">
                <h3 className="text-2xl md:text-5xl font-black">حكايتنا</h3>
                <span className="text-[10px] md:text-sm text-stone-500 font-black uppercase tracking-[0.2em] md:tracking-[0.3em] block">Our Story</span>
              </div>
              <p className="text-sm md:text-2xl text-stone-600 leading-relaxed font-medium px-4 relative z-10">
                {settings.AboutUsText}
              </p>
            </motion.div>
          </section>
        )}
        {/* Hekaya Atmosphere Gallery - Simplified for a neat look */}
        <section id="atmosphere" className="space-y-10 md:space-y-16">
          <div className="text-center space-y-2">
            <h3 className="text-2xl md:text-5xl font-black">أجواء حكاية</h3>
            <span className="text-[var(--primary)] font-black tracking-[0.2em] md:tracking-[0.3em] text-[10px] md:text-sm uppercase block opacity-80">Hekaya Atmosphere</span>
          </div>
          
          <div className="embla" ref={emblaGalleryRef} dir="rtl">
            <div className="embla__container">
              {(galleryImages.length > 0 ? galleryImages : [
                'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&q=80&w=800',
                'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&q=80&w=800',
                'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&q=80&w=800',
                'https://images.unsplash.com/photo-1442512595331-e89e73853f31?auto=format&fit=crop&q=80&w=800',
                'https://images.unsplash.com/photo-1511920170033-f8396924c348?auto=format&fit=crop&q=80&w=800',
              ]).map((src, i) => (
                <div key={i} className="embla__slide w-[260px] md:w-[650px] shrink-0 pl-3 md:pl-6">
                  <motion.div 
                    className="aspect-[16/10] rounded-[2rem] md:rounded-[4rem] overflow-hidden relative shadow-lg"
                  >
                    <img 
                      src={src} 
                      className="w-full h-full object-cover transition-transform duration-[4s] hover:scale-110" 
                      alt="Cafe atmosphere" 
                      loading="lazy" 
                      onError={(e) => { e.currentTarget.style.display = 'none'; }}
                    />
                    <div className="absolute inset-0 ring-1 ring-inset ring-black/5 rounded-[inherit]" />
                  </motion.div>
                </div>
              ))}
            </div>
          </div>
        </section>

      </main>

      {/* Enhanced Footer */}
      <footer id="footer" className="bg-white pt-16 md:pt-24 pb-24 md:pb-16 px-6 border-t border-stone-100">
        <div className="max-w-6xl mx-auto space-y-16">
          
          <div className="flex flex-col items-center space-y-4">
            <motion.div 
              whileHover={{ rotate: 360, scale: 1.1 }}
              transition={{ type: "spring", stiffness: 200 }}
              className="w-20 h-20 md:w-32 md:h-32 flex items-center justify-center transition-transform overflow-hidden"
              style={{ backgroundColor: settings?.Logo ? 'transparent' : 'var(--primary)', borderRadius: settings?.Logo ? '0' : 'var(--radius)' }}
            >
              {settings?.Logo ? (
                <img src={settings.Logo} className="w-full h-full object-contain p-2" alt="Hekaya Logo" />
              ) : (
                <Coffee className="w-8 h-8 md:w-11 md:h-11 text-white" />
              )}
            </motion.div>
            <div className="text-center">
              <h4 className="text-xl md:text-3xl font-black">حكاية كافيه - إب</h4>
              <p className="text-[11px] md:text-sm font-black text-stone-600 tracking-[0.2em] uppercase mt-1">Hekaya Cafe - Ibb</p>
            </div>
          </div>
          
          <div className="w-full h-px bg-gradient-to-r from-transparent via-stone-200 to-transparent opacity-50" />

          {/* Quick Info Grid - Moved UP for better visibility when clicking About */}
          <div id="footer-info" className="grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-8 items-start">
            <div className="flex flex-col items-center text-center space-y-6">
              <FooterInfo icon={<Clock className="w-5 h-5 md:w-6 md:h-6"/>} title="أوقات العمل">
                <div className="space-y-1 text-xs md:text-[15px] font-bold opacity-90 text-stone-700">
                  {footerItems.filter(f => f.Item.includes('عمل')).map((f, i) => (
                    <p key={i}>{f.Details}</p>
                  ))}
                  {footerItems.filter(f => f.Item.includes('عمل')).length === 0 && (
                    <>
                      <p>طوال الأسبوع: ٩:٠٠ ص - ٨:٠٠ م</p>
                      <p>الجمعة: ٢:٣٠ ظ - ٨:٠٠ م</p>
                    </>
                  )}
                </div>
              </FooterInfo>
            </div>

            <div className="flex flex-col items-center text-center space-y-6">
              <FooterInfo icon={<MapPin className="w-5 h-5 md:w-6 md:h-6"/>} title="الموقع">
                <div className="space-y-4 text-xs md:text-sm font-medium opacity-80 text-stone-600 w-full">
                  <div className="space-y-1">
                    {footerItems.filter(f => f.Item.includes('موقع') || f.Item.toLowerCase().includes('location')).map((f, i) => (
                      <p key={i} className="leading-relaxed">{f.Details}</p>
                    ))}
                    {footerItems.filter(f => f.Item.includes('موقع') || f.Item.toLowerCase().includes('location')).length === 0 && (
                      <p>اليمن، إب، شارع المحافظة</p>
                    )}
                  </div>
                  
                  {/* Google Map - Clickable */}
                  <a 
                    href={footerItems.find(f => f.Item.includes('موقع') || f.Item.toLowerCase().includes('location'))?.Details?.startsWith('http') 
                      ? footerItems.find(f => f.Item.includes('موقع') || f.Item.toLowerCase().includes('location'))?.Details 
                      : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(footerItems.find(f => f.Item.includes('موقع') || f.Item.toLowerCase().includes('location'))?.Details || 'اليمن، إب، شارع المحافظة')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block mt-4 w-full h-32 md:h-40 rounded-xl overflow-hidden ring-1 ring-stone-200 bg-stone-50 hover:ring-[var(--primary)] transition-all group"
                  >
                    <div className="relative w-full h-full">
                      <iframe 
                        title="location"
                        src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d15444.646272555543!2d44.1754407!3d13.9743454!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x1603db0000000001%3A0x0!2zMTPCsDU4JzI3LjYiTiA0NMKwMTAnMzEuNiJF!5e0!3m2!1sen!2sye!4v1715400000000!5m2!1sen!2sye" 
                        className="w-full h-full border-0 pointer-events-none"
                        allowFullScreen
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-[var(--primary)]/0 group-hover:bg-[var(--primary)]/5 transition-all flex items-center justify-center">
                         <MapPin className="w-8 h-8 text-[var(--primary)] opacity-0 group-hover:opacity-100 transition-all transform scale-50 group-hover:scale-100" />
                      </div>
                    </div>
                  </a>
                </div>
              </FooterInfo>
            </div>

            <div className="flex flex-col items-center text-center space-y-6">
              <FooterInfo icon={<Share2 className="w-5 h-5 md:w-6 md:h-6"/>} title="تواصل معنا">
                <div className="flex gap-4 pt-2">
                  <SocialLink icon={<Instagram className="w-5 h-5"/>} href={instagramLink} />
                  <SocialLink icon={<Facebook className="w-5 h-5"/>} href={facebookLink} />
                  <SocialLink icon={<Phone className="w-5 h-5"/>} href={phoneLink} />
                  <motion.button 
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setIsShareOpen(true)}
                    className="p-2.5 md:p-3.5 bg-white rounded-full hover:bg-[var(--primary)] hover:text-white transition-all transform hover:scale-110 active:scale-95 shadow-lg border border-stone-100"
                  >
                    <Share2 className="w-5 h-5" />
                  </motion.button>
                </div>
              </FooterInfo>
            </div>
          </div>

          <div className="w-full h-px bg-gradient-to-r from-transparent via-stone-200 to-transparent opacity-50" />

          <div className="pt-10 flex flex-col items-center gap-6 text-stone-400">
            <div className="flex gap-3 items-center opacity-30">
              <div className="w-2 h-2 rounded-full bg-current" />
              <div className="w-2 h-2 rounded-full bg-current" />
              <div className="w-2 h-2 rounded-full bg-current" />
            </div>
            <p className="text-[10px] md:text-sm font-bold text-center">© {new Date().getFullYear()} حكاية كافيه - إب. جميع الحقوق محفوظة.</p>
          </div>
        </div>
      </footer>

      <ShareModal 
        isOpen={isShareOpen} 
        onClose={() => setIsShareOpen(false)} 
        url={window.location.href}
        sharingLink={sharingLink}
      />
    </div>
  );
}

function ShareModal({ isOpen, onClose, url, sharingLink }: { isOpen: boolean, onClose: () => void, url: string, sharingLink?: string }) {
  const [copied, setCopied] = useState(false);
  const shareUrl = sharingLink || url;

  const shareOptions = [
    { 
      name: 'واتساب', 
      icon: <Share2 className="w-5 h-5" />, 
      color: '#25D366',
      action: () => window.open(`https://wa.me/?text=${encodeURIComponent('اكتشف حكايتك في كل رشفة مع حكاية كافيه: ' + shareUrl)}`, '_blank')
    },
    { 
      name: 'فيسبوك', 
      icon: <Facebook className="w-5 h-5" />, 
      color: '#1877F2',
      action: () => window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`, '_blank')
    },
    { 
      name: 'تليجرام', 
      icon: <Send className="w-5 h-5" />, 
      color: '#0088cc',
      action: () => window.open(`https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent('حكاية كافيه - إب')}`, '_blank')
    }
  ];

  const handleCopy = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'حكاية كافيه - إب',
          text: 'اكتشف حكايتك في كل رشفة مع حكاية كافيه!',
          url: shareUrl,
        });
      } catch (err) {
        console.error(err);
      }
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[200]"
          />
          <motion.div 
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90%] max-w-sm bg-white rounded-3xl shadow-2xl z-[201] overflow-hidden border border-stone-100"
            dir="rtl"
          >
            <div className="p-6 md:p-8 space-y-6">
              <div className="text-center space-y-1">
                <h3 className="text-xl md:text-2xl font-black">مشاركة الحكاية</h3>
                <p className="text-stone-400 text-xs md:text-sm font-medium">شارك الموقع مع من تحب</p>
              </div>

              <div className="grid grid-cols-3 gap-3">
                {shareOptions.map((opt) => (
                  <button
                    key={opt.name}
                    onClick={opt.action}
                    className="flex flex-col items-center gap-2 group"
                  >
                    <div 
                      className="w-12 h-12 md:w-14 md:h-14 rounded-2xl flex items-center justify-center text-white transition-transform group-hover:scale-110 shadow-lg"
                      style={{ backgroundColor: opt.color }}
                    >
                      {opt.icon}
                    </div>
                    <span className="text-[10px] md:text-xs font-bold text-stone-600">{opt.name}</span>
                  </button>
                ))}
              </div>

              {navigator.share && (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleNativeShare}
                  className="w-full py-4 bg-stone-900 text-white rounded-2xl font-black text-sm flex items-center justify-center gap-2 shadow-lg"
                >
                  <Share2 className="w-5 h-5" />
                  <span>مشاركة عبر النظام</span>
                </motion.button>
              )}

              <div className="pt-4 border-t border-stone-100">
                <div className="flex items-center gap-2 p-2 bg-stone-50 rounded-xl border border-stone-100">
                  <div className="flex-grow truncate text-[10px] md:text-xs font-medium text-stone-400 select-all">
                    {shareUrl}
                  </div>
                  <button 
                    onClick={handleCopy}
                    className={cn(
                      "px-3 py-1.5 rounded-lg text-[10px] md:text-xs font-black transition-all",
                      copied ? "bg-green-500 text-white" : "bg-white text-stone-900 border border-stone-200"
                    )}
                  >
                    {copied ? 'تم النسخ!' : 'نسخ'}
                  </button>
                </div>
              </div>

              <button 
                onClick={onClose}
                className="w-full py-3 text-stone-400 text-xs md:text-sm font-bold hover:text-stone-600 transition-colors"
              >
                إغلاق
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
function OfferCard({ offer }: { offer: Offer }) {
  return (
    <motion.div 
      whileHover={{ y: -5 }}
      className="bg-white border border-stone-100 p-2 md:p-3 overflow-hidden shadow-lg h-full flex flex-col group transition-all duration-500"
      style={{ borderRadius: 'var(--radius)' }}
    >
      <div className="relative h-40 md:h-64 overflow-hidden rounded-xl md:rounded-2xl shrink-0">
        <img 
          src={offer.Image || getFallbackImage(offer.Name)} 
          alt={offer.Name} 
          className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110" 
          onError={(e) => { e.currentTarget.src = getFallbackImage(offer.Name); }}
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent flex items-end p-4">
          <div className="bg-white/20 backdrop-blur-md rounded-full px-3 py-1 flex items-center gap-2">
            <Percent className="w-3 h-3 text-white" />
            <span className="text-[10px] md:text-xs font-black text-white uppercase tracking-widest">Special Deal</span>
          </div>
        </div>
      </div>
      <div className="p-4 md:p-6 flex-grow flex flex-col gap-3">
        <h4 className="text-base md:text-2xl font-black leading-tight group-hover:text-[var(--primary)] transition-colors">{offer.Name}</h4>
        <p className="text-[10px] md:text-sm text-stone-400 line-clamp-2 leading-relaxed">{offer.Description}</p>
        <div className="mt-auto pt-4 flex items-center justify-between border-t border-stone-50">
          <div className="flex flex-col">
            {offer.OldPrice && <span className="text-[10px] md:text-xs text-stone-300 line-through mb-1">{offer.OldPrice} ر.ي</span>}
            <span className="text-lg md:text-3xl font-black text-[var(--primary)]">{offer.Price} ر.ي</span>
          </div>
          <button className="p-2 md:p-3 bg-stone-100 rounded-full group-hover:bg-[var(--primary)] group-hover:text-white transition-all transform group-hover:rotate-12">
            <Coffee className="w-4 h-4 md:w-5 md:h-5" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}

function Skeleton({ className }: { className?: string }) {
  return (
    <div className={cn("animate-pulse bg-stone-200 rounded-lg", className)} />
  );
}

function MenuCard({ item }: { item: MenuItem; key?: string }): React.JSX.Element {
  return (
    <motion.div
      whileHover={{ x: -10 }}
      className="bg-white border border-stone-50 p-3 md:p-4 group flex items-start gap-4 transition-all hover:border-[var(--primary)]/30 shadow-subtle hover:shadow-xl"
      style={{ borderRadius: 'var(--radius)' }}
    >
      <div className="w-20 h-20 md:w-28 md:h-28 shrink-0 rounded-xl md:rounded-2xl overflow-hidden bg-stone-50 ring-1 ring-stone-100">
        <img 
            src={item.Image || getFallbackImage(item.Category)} 
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" 
            alt={item.Name}
            onError={(e) => { e.currentTarget.src = getFallbackImage(item.Category); }}
            loading="lazy"
        />
      </div>
      <div className="flex-grow min-w-0 py-1 space-y-1 text-right">
        <div className="flex justify-between items-start gap-4">
          <h4 className="font-black text-sm md:text-lg line-clamp-2 md:leading-tight group-hover:text-[var(--primary)] transition-colors flex-grow break-words">
            {item.Name}
          </h4>
          <span className="font-black text-sm md:text-lg text-[var(--primary)] whitespace-nowrap shrink-0">
            {item.Price} ر.ي
          </span>
        </div>
        <p className="text-[10px] md:text-sm text-stone-400 line-clamp-2 md:line-clamp-3 leading-snug">
          {item.Description}
        </p>
        <div className="flex items-center gap-2 mt-2">
          {item.OldPrice && <span className="text-[9px] md:text-xs text-red-400 line-through font-bold">{item.OldPrice} ر.ي</span>}
          {item.Notes && (
            <div className="flex items-center gap-1 opacity-40">
              <Info className="w-2.5 h-2.5" />
              <span className="text-[8px] font-bold uppercase">{item.Notes}</span>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

function FooterInfo({ icon, title, children }: { icon: ReactNode, title: string, children: ReactNode }) {
  const englishTitle = title === 'أوقات العمل' ? 'Hours' : title === 'الموقع' ? 'Location' : title === 'تواصل معنا' ? 'Contact with us' : '';
  return (
    <div className={cn("space-y-4 w-full flex flex-col items-center")}>
      <div className="flex items-center justify-center gap-3 mb-2">
        <div className="w-12 h-12 md:w-14 md:h-14 flex items-center justify-center bg-[var(--primary)]/10 rounded-2xl text-[var(--primary)] shadow-sm shrink-0">
          {icon}
        </div>
        <div className="flex flex-col items-start text-right gap-0.5">
          <h5 className="font-black text-base md:text-xl tracking-wide leading-tight">{title}</h5>
          {englishTitle && <span className="text-[11px] md:text-[13px] text-stone-600 font-bold uppercase tracking-[0.1em]">{englishTitle}</span>}
        </div>
      </div>
      <div className="text-stone-600 space-y-2 text-xs md:text-base font-medium leading-relaxed text-center">
        {children}
      </div>
    </div>
  );
}

function SocialLink({ icon, href }: { icon: ReactNode, href: string }) {
  const finalHref = useMemo(() => {
    if (!href || href === '#') return '#';
    // If it's a phone number (digits only), check if it's meant to be WhatsApp or Tel
    if (/^\+?\d+$/.test(href.replace(/\s/g, ''))) {
      return `https://wa.me/${href.replace(/[\s\+]/g, '')}`;
    }
    return href;
  }, [href]);

  return (
    <a href={finalHref} target="_blank" rel="noopener noreferrer" className="p-2.5 md:p-3.5 bg-white rounded-full hover:bg-[var(--primary)] hover:text-white transition-all transform hover:scale-110 active:scale-95 shadow-lg border border-stone-100">
      {icon}
    </a>
  );
}

function MobileNavItem({ href, icon, label, active = false }: { href: string, icon: ReactNode, label: string, active?: boolean }) {
  const englishLabel = href.replace('#', '');
  const displayEnglish = englishLabel === 'categories' ? 'Menu' : englishLabel === 'offers' ? 'Offers' : 'About';

  return (
    <a href={href} className={cn(
      "flex flex-col items-center gap-1 px-3 py-1 bg-transparent transition-all duration-300 relative",
      active ? "text-[var(--primary)]" : "text-stone-400"
    )}>
      {active && (
        <motion.div 
          layoutId="mobile-nav-indicator"
          className="absolute inset-0 bg-[var(--primary)]/5 rounded-xl -z-10"
        />
      )}
      <div className={cn(
        "p-2 rounded-xl transition-all duration-300",
        active ? "bg-[var(--primary)]/10 scale-110" : "scale-100"
      )}>
        {icon}
      </div>
      <span className="text-[10px] font-black">{label}</span>
      <motion.span 
        animate={{ 
          scale: active ? 1.1 : 1,
          opacity: active ? 1 : 0.6
        }}
        className={cn(
          "text-[9px] font-black uppercase tracking-wider -mt-1 transition-colors",
          active ? "text-[var(--primary)]" : "text-stone-400"
        )}
      >
        {displayEnglish}
      </motion.span>
    </a>
  );
}

