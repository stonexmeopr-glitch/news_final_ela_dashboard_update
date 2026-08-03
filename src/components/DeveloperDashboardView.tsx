import React, { useState, useEffect } from "react";
import { ThemeConfig, Article, PollData } from "../types";
import {
  DevPollItem,
  subscribePolls,
  savePollToFirestore,
  deletePollFromFirestore,
  seedInitialPollsIfEmpty
} from "../lib/firebase";
import {
  Code,
  Sliders,
  Plus,
  Trash2,
  Edit2,
  Check,
  X,
  Vote,
  Star,
  Image as ImageIcon,
  Film,
  Newspaper,
  BarChart2,
  RefreshCw,
  Sparkles,
  Save,
  CheckCircle2,
  Eye,
  AlertCircle,
  Database,
  Calculator,
  Copy,
  Search,
  Bell,
  ArrowUpRight,
  ShieldCheck,
  Layers,
  Activity
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface Props {
  themeConfig: ThemeConfig;
  onClose: () => void;
  onArticlesUpdated?: () => void;
}

type DevSection = "polls" | "ratings" | "gallery" | "reels" | "rates" | "schema";

// Types for developer manual management
export type { DevPollItem };

export interface DevMovieRating {
  id: string;
  movieTitle: string;
  category: string;
  posterUrl: string;
  rating: number;
  reviewNote?: string;
  date: string;
}

export interface DevGalleryItem {
  id: string;
  title: string;
  category: string;
  imageUrl: string;
  caption: string;
  likes: number;
}

export interface DevReelItem {
  id: string;
  title: string;
  category: string;
  publisher: string;
  videoUrl: string;
  posterUrl: string;
  likes: number;
  audioTrack: string;
}

const INITIAL_DEV_POLLS: DevPollItem[] = [
  {
    id: "dpoll-1",
    category: "Mollywood",
    badge: "Anticipation",
    question: "Which upcoming Malayalam mega-project are you most hyped for in 2025?",
    totalVotes: 32450,
    options: [
      { id: "opt-1", text: "L2 Empuraan (Mohanlal & Prithviraj)", votes: 16800 },
      { id: "opt-2", text: "Barroz 3D (Mohanlal Directorial)", votes: 6200 },
      { id: "opt-3", text: "Lokah Samasthah (Pan-India Sci-Fi)", votes: 5400 },
      { id: "opt-4", text: "Premalu 2 (Girish A.D.)", votes: 4050 }
    ]
  },
  {
    id: "dpoll-2",
    category: "Box Office",
    badge: "Record Tracker",
    question: "Will L2 Empuraan break the ₹200 Crore worldwide box office mark for Malayalam cinema?",
    totalVotes: 28900,
    options: [
      { id: "opt-11", text: "Yes, easily ₹250Cr+ worldwide", votes: 19800 },
      { id: "opt-12", text: "Crosses ₹150Cr-₹200Cr mark", votes: 6100 },
      { id: "opt-13", text: "Depends heavily on GCC & OTT deals", votes: 3000 }
    ]
  },
  {
    id: "dpoll-3",
    category: "Performances",
    badge: "Fan Choice",
    question: "Who delivered the best Lead Actor performance in Malayalam Cinema recently?",
    totalVotes: 41200,
    options: [
      { id: "opt-21", text: "Fahadh Faasil (Aavesham)", votes: 18200 },
      { id: "opt-22", text: "Mammootty (Bramayugam)", votes: 15400 },
      { id: "opt-23", text: "Prithviraj (Aadujeevitham)", votes: 5200 },
      { id: "opt-24", text: "Tovino Thomas (ARM)", votes: 2400 }
    ]
  }
];

const INITIAL_DEV_RATINGS: DevMovieRating[] = [
  {
    id: "rat-1",
    movieTitle: "Aavesham",
    category: "Action Comedy",
    posterUrl: "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&q=80&w=300",
    rating: 9.5,
    reviewNote: "Fahadh Faasil was energetic and chaotic as Ranga. Top tier Sushin Shyam BGM!",
    date: "Analyzed Data"
  },
  {
    id: "rat-2",
    movieTitle: "Bramayugam",
    category: "Horror Mystery",
    posterUrl: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&q=80&w=300",
    rating: 10,
    reviewNote: "Black & white atmospheric masterpiece. Mammootty's performance is legendary.",
    date: "Analyzed Data"
  },
  {
    id: "rat-3",
    movieTitle: "Dune: Part Two",
    category: "Sci-Fi Epic",
    posterUrl: "https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&q=80&w=300",
    rating: 9,
    reviewNote: "Insane IMAX scale and sound design by Hans Zimmer.",
    date: "Analyzed Data"
  }
];

const INITIAL_DEV_GALLERY: DevGalleryItem[] = [
  {
    id: "gal-1",
    title: "L2 Empuraan - Mohanlal First Look Still",
    category: "Mollywood",
    imageUrl: "https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&q=80&w=1200",
    caption: "Exclusive high-resolution still from Prithviraj Sukumaran's L2 Empuraan.",
    likes: 14200
  },
  {
    id: "gal-2",
    title: "Aavesham - Fahadh Faasil Ranga Look",
    category: "Mollywood",
    imageUrl: "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&q=80&w=1200",
    caption: "Fahadh Faasil as Ranga in Jithu Madhavan's blockbuster entertainer Aavesham.",
    likes: 18900
  },
  {
    id: "gal-3",
    title: "Barroz 3D - Cinematic Canvas",
    category: "Pan-India",
    imageUrl: "https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&q=80&w=1200",
    caption: "Behind-the-scenes visual composition from Mohanlal's 3D fantasy Barroz.",
    likes: 9800
  }
];

const INITIAL_DEV_REELS: DevReelItem[] = [
  {
    id: "reel-1",
    title: "L2 Empuraan Teaser Breakdown & Easter Eggs",
    category: "Mollywood",
    publisher: "FlickPulse Reels",
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
    posterUrl: "https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&q=80&w=1200",
    likes: 15400,
    audioTrack: "L2 Theme BGM - Stephen Devassy"
  },
  {
    id: "reel-2",
    title: "Top 5 Box Office Records Broken by Malayalam Cinema",
    category: "Box Office",
    publisher: "Mollywood Buzz",
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4",
    posterUrl: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&q=80&w=1200",
    likes: 21800,
    audioTrack: "Aavesham BGM - Sushin Shyam"
  }
];

export const DeveloperDashboardView: React.FC<Props> = ({
  themeConfig,
  onClose,
  onArticlesUpdated
}) => {
  const [activeSection, setActiveSection] = useState<DevSection>("polls");
  const [saveToast, setSaveToast] = useState<string | null>(null);

  // 1. POLLS STATE & FIREBASE SYNC BRIDGE
  const [polls, setPolls] = useState<DevPollItem[]>(() => {
    try {
      const saved = localStorage.getItem("flickpulse_dev_polls");
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return INITIAL_DEV_POLLS;
  });

  useEffect(() => {
    seedInitialPollsIfEmpty(INITIAL_DEV_POLLS);
    const unsubscribe = subscribePolls(
      (livePolls) => {
        if (livePolls && livePolls.length > 0) {
          setPolls(livePolls);
          try {
            localStorage.setItem("flickpulse_dev_polls", JSON.stringify(livePolls));
            localStorage.setItem("flickpulse_dashboard_polls", JSON.stringify(livePolls));
          } catch (e) {}
        }
      },
      (err) => {
        console.warn("Firestore poll sync warning in DeveloperDashboard:", err);
      }
    );
    return () => unsubscribe();
  }, []);

  // Poll Form State
  const [pollQuestion, setPollQuestion] = useState("");
  const [pollCategory, setPollCategory] = useState("Mollywood");
  const [pollBadge, setPollBadge] = useState("Live Vote");
  const [pollOpt1, setPollOpt1] = useState("");
  const [pollOpt2, setPollOpt2] = useState("");
  const [pollOpt3, setPollOpt3] = useState("");

  const handleAddPoll = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pollQuestion.trim() || !pollOpt1.trim() || !pollOpt2.trim()) return;

    const newPoll: DevPollItem = {
      id: "dpoll-" + Date.now(),
      category: pollCategory,
      badge: pollBadge,
      question: pollQuestion.trim(),
      totalVotes: 100,
      options: [
        { id: "opt-a-" + Date.now(), text: pollOpt1.trim(), votes: 65 },
        { id: "opt-b-" + Date.now(), text: pollOpt2.trim(), votes: 35 },
        ...(pollOpt3.trim()
          ? [{ id: "opt-c-" + Date.now(), text: pollOpt3.trim(), votes: 10 }]
          : [])
      ]
    };

    const updated = [newPoll, ...polls];
    setPolls(updated);
    try {
      localStorage.setItem("flickpulse_dev_polls", JSON.stringify(updated));
      localStorage.setItem("flickpulse_dashboard_polls", JSON.stringify(updated));
    } catch (e) {}

    await savePollToFirestore(newPoll);
    if (onArticlesUpdated) onArticlesUpdated();

    setPollQuestion("");
    setPollOpt1("");
    setPollOpt2("");
    setPollOpt3("");
    showToast("New Live Fan Poll added & synced to Firebase!");
  };

  const handleDeletePoll = async (id: string) => {
    const updated = polls.filter((p) => p.id !== id);
    setPolls(updated);
    try {
      localStorage.setItem("flickpulse_dev_polls", JSON.stringify(updated));
      localStorage.setItem("flickpulse_dashboard_polls", JSON.stringify(updated));
    } catch (e) {}

    await deletePollFromFirestore(id);
    if (onArticlesUpdated) onArticlesUpdated();
    showToast("Poll deleted & removed from Firebase.");
  };

  // 2. MOVIE RATINGS STATE
  const [ratings, setRatings] = useState<DevMovieRating[]>(() => {
    try {
      const saved = localStorage.getItem("flickpulse_user_movie_ratings");
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return INITIAL_DEV_RATINGS;
  });

  // Movie Rating Form State
  const [movieTitle, setMovieTitle] = useState("");
  const [movieCat, setMovieCat] = useState("Mollywood");
  const [movieScore, setMovieScore] = useState<number>(9);
  const [movieNote, setMovieNote] = useState("");
  const [moviePoster, setMoviePoster] = useState("");

  const handleAddRating = (e: React.FormEvent) => {
    e.preventDefault();
    if (!movieTitle.trim()) return;

    const newRating: DevMovieRating = {
      id: "rat-" + Date.now(),
      movieTitle: movieTitle.trim(),
      category: movieCat,
      posterUrl:
        moviePoster.trim() ||
        "https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&q=80&w=300",
      rating: movieScore,
      reviewNote: movieNote.trim() || undefined,
      date: "Manual Dev Entry"
    };

    const updated = [newRating, ...ratings];
    setRatings(updated);
    localStorage.setItem("flickpulse_user_movie_ratings", JSON.stringify(updated));

    setMovieTitle("");
    setMovieNote("");
    setMoviePoster("");
    showToast("Movie Rating manually saved & updated in User Analysis!");
  };

  const handleDeleteRating = (id: string) => {
    const updated = ratings.filter((r) => r.id !== id);
    setRatings(updated);
    localStorage.setItem("flickpulse_user_movie_ratings", JSON.stringify(updated));
    showToast("Movie Rating manually removed.");
  };

  // 3. GALLERY STATE
  const [gallery, setGallery] = useState<DevGalleryItem[]>(() => {
    try {
      const saved = localStorage.getItem("flickpulse_dev_gallery");
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return INITIAL_DEV_GALLERY;
  });

  const [galTitle, setGalTitle] = useState("");
  const [galCat, setGalCat] = useState("Mollywood");
  const [galImgUrl, setGalImgUrl] = useState("");
  const [galCaption, setGalCaption] = useState("");

  const handleAddGallery = (e: React.FormEvent) => {
    e.preventDefault();
    if (!galTitle.trim() || !galImgUrl.trim()) return;

    const newItem: DevGalleryItem = {
      id: "gal-" + Date.now(),
      title: galTitle.trim(),
      category: galCat,
      imageUrl: galImgUrl.trim(),
      caption: galCaption.trim() || "Cinema HD Gallery Still",
      likes: Math.floor(Math.random() * 5000) + 1000
    };

    const updated = [newItem, ...gallery];
    setGallery(updated);
    localStorage.setItem("flickpulse_dev_gallery", JSON.stringify(updated));

    setGalTitle("");
    setGalImgUrl("");
    setGalCaption("");
    showToast("Gallery image manually published!");
  };

  const handleDeleteGallery = (id: string) => {
    const updated = gallery.filter((g) => g.id !== id);
    setGallery(updated);
    localStorage.setItem("flickpulse_dev_gallery", JSON.stringify(updated));
    showToast("Gallery item removed.");
  };

  // 4. REELS STATE
  const [reels, setReels] = useState<DevReelItem[]>(() => {
    try {
      const saved = localStorage.getItem("flickpulse_dev_reels");
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return INITIAL_DEV_REELS;
  });

  const [reelTitle, setReelTitle] = useState("");
  const [reelCat, setReelCat] = useState("Mollywood");
  const [reelVideoUrl, setReelVideoUrl] = useState("");
  const [reelPosterUrl, setReelPosterUrl] = useState("");
  const [reelAudio, setReelAudio] = useState("");

  const handleAddReel = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reelTitle.trim() || !reelVideoUrl.trim()) return;

    const newReel: DevReelItem = {
      id: "reel-" + Date.now(),
      title: reelTitle.trim(),
      category: reelCat,
      publisher: "FlickPulse Dev Hub",
      videoUrl: reelVideoUrl.trim(),
      posterUrl:
        reelPosterUrl.trim() ||
        "https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&q=80&w=1200",
      likes: Math.floor(Math.random() * 10000) + 2000,
      audioTrack: reelAudio.trim() || "FlickPulse Cinema Audio"
    };

    const updated = [newReel, ...reels];
    setReels(updated);
    localStorage.setItem("flickpulse_dev_reels", JSON.stringify(updated));

    setReelTitle("");
    setReelVideoUrl("");
    setReelPosterUrl("");
    setReelAudio("");
    showToast("Video reel manually published to feed!");
  };

  const handleDeleteReel = (id: string) => {
    const updated = reels.filter((r) => r.id !== id);
    setReels(updated);
    localStorage.setItem("flickpulse_dev_reels", JSON.stringify(updated));
    showToast("Reel removed manually.");
  };

  // 5. RATE CALCULATION ENGINE STATE & SANDBOX
  const [baseRate, setBaseRate] = useState<number>(() => {
    return Number(localStorage.getItem("flickpulse_rate_base")) || 15.0;
  });
  const [multiplier, setMultiplier] = useState<number>(() => {
    return Number(localStorage.getItem("flickpulse_rate_multiplier")) || 1.25;
  });
  const [taxPercentage, setTaxPercentage] = useState<number>(() => {
    return Number(localStorage.getItem("flickpulse_rate_tax")) || 5.0;
  });

  // Simulation Sandbox Input
  const [simUnits, setSimUnits] = useState<number>(10);
  const [simWeightFactor, setSimWeightFactor] = useState<number>(1.5);

  const calculatedSubtotal = baseRate + simUnits * multiplier * simWeightFactor;
  const calculatedTax = (calculatedSubtotal * taxPercentage) / 100;
  const calculatedTotal = calculatedSubtotal + calculatedTax;

  const handleSaveRateRules = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem("flickpulse_rate_base", baseRate.toString());
    localStorage.setItem("flickpulse_rate_multiplier", multiplier.toString());
    localStorage.setItem("flickpulse_rate_tax", taxPercentage.toString());
    showToast("Rate Engine formula parameters saved & updated live!");
  };

  // SQL DDL Blueprint for DB Schema Module
  const sqlDdlBlueprint = `-- 1. POLLS TABLE
CREATE TABLE polls (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    category VARCHAR(100) DEFAULT 'Mollywood',
    badge VARCHAR(100) DEFAULT 'Live Vote',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE poll_options (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    poll_id UUID REFERENCES polls(id) ON DELETE CASCADE,
    option_text VARCHAR(255) NOT NULL,
    vote_count INT DEFAULT 0
);

-- 2. GALLERY TABLE
CREATE TABLE gallery_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    category VARCHAR(100) DEFAULT 'Cinema HD',
    media_url TEXT NOT NULL,
    caption TEXT,
    likes_count INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW()
);

-- 3. RATE CONFIGURATION TABLE
CREATE TABLE rate_rules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    rule_name VARCHAR(100) NOT NULL,
    base_rate DECIMAL(10,2) NOT NULL DEFAULT 15.00,
    multiplier DECIMAL(5,2) DEFAULT 1.25,
    tax_percentage DECIMAL(5,2) DEFAULT 5.00,
    is_active BOOLEAN DEFAULT true,
    updated_at TIMESTAMP DEFAULT NOW()
);`;

  const showToast = (msg: string) => {
    setSaveToast(msg);
    setTimeout(() => setSaveToast(null), 3000);
  };

  // User Rating Analysis Calculations
  const totalRated = ratings.length;
  const avgRating =
    totalRated > 0
      ? (ratings.reduce((acc, cur) => acc + cur.rating, 0) / totalRated).toFixed(1)
      : "0.0";

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.99 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.99 }}
      transition={{ duration: 0.2 }}
      className="fixed inset-0 z-50 flex bg-zinc-950 text-zinc-100 font-sans overflow-hidden"
    >
      {/* ---------------- DRIBBBLE CRM LEFT NAVIGATION SIDEBAR ---------------- */}
      <aside className="w-64 border-r border-zinc-800 bg-zinc-900/90 flex flex-col shrink-0 hidden md:flex">
        {/* Brand Logo & Live Badge */}
        <div className="p-4 border-b border-zinc-800 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-500 to-amber-300 text-black flex items-center justify-center font-black shadow-lg shadow-amber-500/20">
              <Code className="w-5 h-5 stroke-[2.5]" />
            </div>
            <div>
              <h1 className="text-sm font-black tracking-tight text-white">FlickPulse CRM</h1>
              <div className="flex items-center space-x-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider">v2.4 Control</span>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar Navigation Items */}
        <div className="p-3 space-y-1 flex-1 overflow-y-auto">
          <div className="px-3 py-1.5 text-[10px] font-black uppercase tracking-wider text-zinc-500">
            Core App Modules
          </div>

          <button
            onClick={() => setActiveSection("polls")}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${
              activeSection === "polls"
                ? "bg-amber-500 text-black shadow-md shadow-amber-500/20"
                : "text-zinc-400 hover:text-white hover:bg-zinc-800/60"
            }`}
          >
            <div className="flex items-center space-x-2.5">
              <Vote className="w-4 h-4 shrink-0" />
              <span>Polls Engine</span>
            </div>
            <span
              className={`px-1.5 py-0.5 rounded text-[10px] ${
                activeSection === "polls"
                  ? "bg-black/20 text-black font-extrabold"
                  : "bg-zinc-800 text-zinc-400"
              }`}
            >
              {polls.length}
            </span>
          </button>

          <button
            onClick={() => setActiveSection("ratings")}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${
              activeSection === "ratings"
                ? "bg-amber-500 text-black shadow-md shadow-amber-500/20"
                : "text-zinc-400 hover:text-white hover:bg-zinc-800/60"
            }`}
          >
            <div className="flex items-center space-x-2.5">
              <Star className="w-4 h-4 shrink-0" />
              <span>Movie Ratings</span>
            </div>
            <span
              className={`px-1.5 py-0.5 rounded text-[10px] ${
                activeSection === "ratings"
                  ? "bg-black/20 text-black font-extrabold"
                  : "bg-zinc-800 text-zinc-400"
              }`}
            >
              {ratings.length}
            </span>
          </button>

          <button
            onClick={() => setActiveSection("gallery")}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${
              activeSection === "gallery"
                ? "bg-amber-500 text-black shadow-md shadow-amber-500/20"
                : "text-zinc-400 hover:text-white hover:bg-zinc-800/60"
            }`}
          >
            <div className="flex items-center space-x-2.5">
              <ImageIcon className="w-4 h-4 shrink-0" />
              <span>Gallery Catalog</span>
            </div>
            <span
              className={`px-1.5 py-0.5 rounded text-[10px] ${
                activeSection === "gallery"
                  ? "bg-black/20 text-black font-extrabold"
                  : "bg-zinc-800 text-zinc-400"
              }`}
            >
              {gallery.length}
            </span>
          </button>

          <button
            onClick={() => setActiveSection("reels")}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${
              activeSection === "reels"
                ? "bg-amber-500 text-black shadow-md shadow-amber-500/20"
                : "text-zinc-400 hover:text-white hover:bg-zinc-800/60"
            }`}
          >
            <div className="flex items-center space-x-2.5">
              <Film className="w-4 h-4 shrink-0" />
              <span>Video Reels Stream</span>
            </div>
            <span
              className={`px-1.5 py-0.5 rounded text-[10px] ${
                activeSection === "reels"
                  ? "bg-black/20 text-black font-extrabold"
                  : "bg-zinc-800 text-zinc-400"
              }`}
            >
              {reels.length}
            </span>
          </button>

          <div className="pt-4 px-3 py-1.5 text-[10px] font-black uppercase tracking-wider text-zinc-500">
            Engine & Blueprint
          </div>

          <button
            onClick={() => setActiveSection("rates")}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${
              activeSection === "rates"
                ? "bg-amber-500 text-black shadow-md shadow-amber-500/20"
                : "text-zinc-400 hover:text-white hover:bg-zinc-800/60"
            }`}
          >
            <div className="flex items-center space-x-2.5">
              <Calculator className="w-4 h-4 shrink-0" />
              <span>Rate Calculator</span>
            </div>
            <span className="text-[10px] font-mono text-amber-400 font-extrabold">
              {multiplier}x
            </span>
          </button>

          <button
            onClick={() => setActiveSection("schema")}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${
              activeSection === "schema"
                ? "bg-amber-500 text-black shadow-md shadow-amber-500/20"
                : "text-zinc-400 hover:text-white hover:bg-zinc-800/60"
            }`}
          >
            <div className="flex items-center space-x-2.5">
              <Database className="w-4 h-4 shrink-0" />
              <span>Database DDL</span>
            </div>
            <span className="text-[9px] uppercase px-1 py-0.5 bg-emerald-500/20 text-emerald-400 rounded font-black">
              PostgreSQL
            </span>
          </button>
        </div>

        {/* User Account & Status Footer */}
        <div className="p-3 border-t border-zinc-800 bg-zinc-950/60">
          <div className="p-2.5 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-between">
            <div className="flex items-center space-x-2.5 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-amber-500 text-black flex items-center justify-center font-black text-xs shrink-0">
                EA
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-zinc-200 truncate">Elaget Admin</p>
                <p className="text-[10px] text-zinc-400 truncate">elagetbusiness@gmail.com</p>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* ---------------- MAIN RIGHT CANVAS AREA ---------------- */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden bg-zinc-950">
        {/* Top Header Bar */}
        <header className="h-16 px-4 sm:px-6 border-b border-zinc-800 bg-zinc-900/60 flex items-center justify-between shrink-0">
          <div className="flex items-center space-x-3 flex-1 max-w-md">
            <div className="relative w-full">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
              <input
                type="text"
                placeholder="Search CRM items, polls, media assets, rate rules..."
                className="w-full pl-9 pr-4 py-1.5 rounded-xl bg-zinc-800/60 border border-zinc-700/60 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-amber-500/80 transition-colors"
              />
            </div>
          </div>

          <div className="flex items-center space-x-2.5">
            <button
              onClick={() => {
                const url = window.location.origin + window.location.pathname + "?crm=true";
                navigator.clipboard.writeText(url);
                showToast("CRM Access Link copied to clipboard!");
              }}
              className="px-3 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/30 text-amber-400 text-xs font-bold transition-all flex items-center space-x-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Copy CRM Link</span>
            </button>

            <button
              onClick={onClose}
              className="px-3 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-bold transition-all flex items-center space-x-1"
            >
              <span>Exit CRM</span>
              <X className="w-4 h-4 ml-1" />
            </button>
          </div>
        </header>

        {/* Mobile Navigation Tabs (for small screens) */}
        <div className="md:hidden p-2.5 border-b border-zinc-800 bg-zinc-900/80 overflow-x-auto flex space-x-1 shrink-0">
          <button
            onClick={() => setActiveSection("polls")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 ${
              activeSection === "polls" ? "bg-amber-500 text-black" : "text-zinc-400"
            }`}
          >
            Polls
          </button>
          <button
            onClick={() => setActiveSection("ratings")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 ${
              activeSection === "ratings" ? "bg-amber-500 text-black" : "text-zinc-400"
            }`}
          >
            Ratings
          </button>
          <button
            onClick={() => setActiveSection("gallery")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 ${
              activeSection === "gallery" ? "bg-amber-500 text-black" : "text-zinc-400"
            }`}
          >
            Gallery
          </button>
          <button
            onClick={() => setActiveSection("reels")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 ${
              activeSection === "reels" ? "bg-amber-500 text-black" : "text-zinc-400"
            }`}
          >
            Reels
          </button>
          <button
            onClick={() => setActiveSection("rates")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 ${
              activeSection === "rates" ? "bg-amber-500 text-black" : "text-zinc-400"
            }`}
          >
            Rates
          </button>
          <button
            onClick={() => setActiveSection("schema")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 ${
              activeSection === "schema" ? "bg-amber-500 text-black" : "text-zinc-400"
            }`}
          >
            Schema
          </button>
        </div>

        {/* Scrollable Dashboard Canvas */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 max-w-6xl mx-auto w-full space-y-6">
          {/* Top Dribbble Metric Stat Cards Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 rounded-2xl bg-zinc-900 border border-zinc-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-zinc-400">Audience Poll Votes</span>
                <div className="p-1.5 rounded-lg bg-amber-500/10 text-amber-500">
                  <Vote className="w-4 h-4" />
                </div>
              </div>
              <div className="flex items-baseline space-x-2">
                <span className="text-2xl font-black tracking-tight text-white">61,350</span>
                <span className="text-xs font-bold text-emerald-400 flex items-center">
                  <ArrowUpRight className="w-3 h-3 mr-0.5" /> +18.4%
                </span>
              </div>
              <p className="text-[10px] text-zinc-500">Across {polls.length} active polls</p>
            </div>

            <div className="p-4 rounded-2xl bg-zinc-900 border border-zinc-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-zinc-400">HD Gallery Assets</span>
                <div className="p-1.5 rounded-lg bg-blue-500/10 text-blue-400">
                  <ImageIcon className="w-4 h-4" />
                </div>
              </div>
              <div className="flex items-baseline space-x-2">
                <span className="text-2xl font-black tracking-tight text-white">
                  {gallery.length + reels.length} Media
                </span>
                <span className="text-xs font-bold text-emerald-400 flex items-center">
                  <ArrowUpRight className="w-3 h-3 mr-0.5" /> +12.0%
                </span>
              </div>
              <p className="text-[10px] text-zinc-500">S3 / CDN asset synchronization</p>
            </div>

            <div className="p-4 rounded-2xl bg-zinc-900 border border-zinc-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-zinc-400">Rate Calculator</span>
                <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400">
                  <Calculator className="w-4 h-4" />
                </div>
              </div>
              <div className="flex items-baseline space-x-2">
                <span className="text-2xl font-black tracking-tight text-white">
                  ${baseRate} base
                </span>
                <span className="text-xs font-bold text-amber-400">{multiplier}x</span>
              </div>
              <p className="text-[10px] text-zinc-500">{taxPercentage}% Tax in sandbox</p>
            </div>

            <div className="p-4 rounded-2xl bg-zinc-900 border border-zinc-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-zinc-400">Analyzed Rating Avg</span>
                <div className="p-1.5 rounded-lg bg-purple-500/10 text-purple-400">
                  <Star className="w-4 h-4" />
                </div>
              </div>
              <div className="flex items-baseline space-x-2">
                <span className="text-2xl font-black tracking-tight text-white">{avgRating} / 10</span>
                <span className="text-xs font-bold text-purple-400">{totalRated} Movies</span>
              </div>
              <p className="text-[10px] text-zinc-500">Ratings & Reviews Catalog</p>
            </div>
          </div>
        {/* Toast Alert */}
        <AnimatePresence>
          {saveToast && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="p-3 rounded-2xl bg-amber-500 text-black font-extrabold text-xs flex items-center space-x-2 shadow-lg"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{saveToast}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ---------------- SECTION 1: MANUALLY CONTROLLING POLLS ---------------- */}
        {activeSection === "polls" && (
          <div className="space-y-5">
            {/* Manual Poll Creator Form */}
            <div
              className={`p-4 sm:p-5 rounded-3xl border shadow-sm ${
                themeConfig.darkMode
                  ? "bg-zinc-900/80 border-zinc-800"
                  : "bg-white border-zinc-200"
              }`}
            >
              <div className="flex items-center space-x-2 mb-3">
                <div className="p-1.5 rounded-lg bg-amber-500/20 text-amber-500">
                  <Plus className="w-4 h-4" />
                </div>
                <h2 className="text-xs font-black uppercase tracking-wider text-amber-500">
                  Create New Live Fan Poll
                </h2>
              </div>

              <form onSubmit={handleAddPoll} className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-zinc-400 mb-1">
                    Poll Question
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Which upcoming 2025 release has the best teaser?"
                    value={pollQuestion}
                    onChange={(e) => setPollQuestion(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-800 text-xs font-semibold outline-none focus:border-amber-500"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-bold text-zinc-400 mb-1">
                      Category
                    </label>
                    <select
                      value={pollCategory}
                      onChange={(e) => setPollCategory(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-800 text-xs font-semibold outline-none"
                    >
                      <option value="Mollywood">Mollywood</option>
                      <option value="Box Office">Box Office</option>
                      <option value="Pan-India">Pan-India</option>
                      <option value="Hollywood">Hollywood</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-zinc-400 mb-1">Badge Tag</label>
                    <input
                      type="text"
                      placeholder="e.g. Record Tracker"
                      value={pollBadge}
                      onChange={(e) => setPollBadge(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-800 text-xs font-semibold outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-400 mb-1">
                    Option 1 & Option 2 (Required)
                  </label>
                  <div className="space-y-2">
                    <input
                      type="text"
                      placeholder="Option 1..."
                      value={pollOpt1}
                      onChange={(e) => setPollOpt1(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-800 text-xs font-semibold outline-none"
                      required
                    />
                    <input
                      type="text"
                      placeholder="Option 2..."
                      value={pollOpt2}
                      onChange={(e) => setPollOpt2(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-800 text-xs font-semibold outline-none"
                      required
                    />
                    <input
                      type="text"
                      placeholder="Option 3 (Optional)..."
                      value={pollOpt3}
                      onChange={(e) => setPollOpt3(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-800 text-xs font-semibold outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 rounded-2xl bg-amber-500 text-black font-extrabold text-xs shadow hover:bg-amber-400 transition-all"
                >
                  Publish Fan Poll
                </button>
              </form>
            </div>

            {/* List of Existing Managed Polls */}
            <div className="space-y-3">
              <h3 className="text-xs font-black uppercase tracking-wider text-zinc-400 px-1">
                Active Managed Polls ({polls.length})
              </h3>

              {polls.map((poll) => (
                <div
                  key={poll.id}
                  className={`p-4 rounded-2xl border transition-all ${
                    themeConfig.darkMode
                      ? "bg-zinc-900/60 border-zinc-800"
                      : "bg-white border-zinc-200"
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-500 text-[9px] font-black uppercase">
                      {poll.category} • {poll.badge}
                    </span>
                    <button
                      onClick={() => handleDeletePoll(poll.id)}
                      className="p-1 rounded text-zinc-400 hover:text-rose-500"
                      title="Delete Poll"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <h4 className="text-xs font-bold leading-snug mb-2">{poll.question}</h4>

                  <div className="space-y-1">
                    {poll.options.map((opt) => (
                      <div
                        key={opt.id}
                        className="px-2.5 py-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-950 text-[11px] font-medium flex items-center justify-between"
                      >
                        <span>{opt.text}</span>
                        <span className="text-zinc-400 font-bold">{opt.votes} votes</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ---------------- SECTION 2: MANUALLY CONTROLLING MOVIE RATINGS ---------------- */}
        {activeSection === "ratings" && (
          <div className="space-y-5">
            {/* Analyzed Metrics Card */}
            <div
              className={`p-4 sm:p-5 rounded-3xl border shadow-sm ${
                themeConfig.darkMode
                  ? "bg-zinc-900/80 border-zinc-800"
                  : "bg-white border-zinc-200"
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-2">
                  <div className="p-1.5 rounded-lg bg-amber-500/20 text-amber-500">
                    <BarChart2 className="w-4 h-4" />
                  </div>
                  <h2 className="text-xs font-black uppercase tracking-wider text-amber-500">
                    User Data Analyzed Movie Ratings
                  </h2>
                </div>
                <span className="text-xs font-bold text-zinc-400">
                  {totalRated} Movies Analyzed
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-center mb-4">
                <div className="p-3 rounded-2xl bg-zinc-100 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800">
                  <span className="text-[10px] text-zinc-400 font-bold block">Average Score</span>
                  <span className="text-base font-black text-amber-500">{avgRating} / 10 ★</span>
                </div>
                <div className="p-3 rounded-2xl bg-zinc-100 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800">
                  <span className="text-[10px] text-zinc-400 font-bold block">Status</span>
                  <span className="text-xs font-extrabold text-emerald-400 mt-1 block">
                    Analyzed Active
                  </span>
                </div>
              </div>

              {/* Form to manually override/add a rated movie */}
              <form onSubmit={handleAddRating} className="space-y-3 pt-3 border-t border-zinc-800">
                <h3 className="text-xs font-black uppercase text-zinc-300">
                  + Add / Override Movie Rating
                </h3>

                <div>
                  <input
                    type="text"
                    placeholder="Movie Title (e.g. Barroz 3D, L2 Empuraan)"
                    value={movieTitle}
                    onChange={(e) => setMovieTitle(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-800 text-xs font-semibold outline-none"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <select
                      value={movieCat}
                      onChange={(e) => setMovieCat(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-800 text-xs font-semibold outline-none"
                    >
                      <option value="Mollywood">Mollywood</option>
                      <option value="Action Comedy">Action Comedy</option>
                      <option value="Sci-Fi Epic">Sci-Fi Epic</option>
                      <option value="Pan-India">Pan-India</option>
                    </select>
                  </div>

                  <div className="flex items-center space-x-2">
                    <input
                      type="range"
                      min="1"
                      max="10"
                      value={movieScore}
                      onChange={(e) => setMovieScore(Number(e.target.value))}
                      className="w-full accent-amber-500"
                    />
                    <span className="text-xs font-black text-amber-500 shrink-0">{movieScore} ★</span>
                  </div>
                </div>

                <div>
                  <input
                    type="text"
                    placeholder="Poster Image URL (Optional)"
                    value={moviePoster}
                    onChange={(e) => setMoviePoster(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-800 text-xs font-semibold outline-none"
                  />
                </div>

                <div>
                  <textarea
                    rows={2}
                    placeholder="User Review / Analysis Note..."
                    value={movieNote}
                    onChange={(e) => setMovieNote(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-800 text-xs font-medium outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2 rounded-xl bg-amber-500 text-black font-extrabold text-xs shadow"
                >
                  Save Movie Rating Data
                </button>
              </form>
            </div>

            {/* List of Managed Ratings */}
            <div className="space-y-2">
              <h3 className="text-xs font-black uppercase tracking-wider text-zinc-400 px-1">
                Ratings Log ({ratings.length})
              </h3>

              {ratings.map((r) => (
                <div
                  key={r.id}
                  className={`p-3 rounded-2xl border transition-all flex items-center justify-between gap-3 ${
                    themeConfig.darkMode
                      ? "bg-zinc-900/60 border-zinc-800"
                      : "bg-white border-zinc-200"
                  }`}
                >
                  <div className="flex items-center space-x-3 min-w-0">
                    <img
                      src={r.posterUrl}
                      alt={r.movieTitle}
                      className="w-10 h-12 object-cover rounded-lg shrink-0"
                    />
                    <div className="min-w-0">
                      <h4 className="text-xs font-bold truncate">{r.movieTitle}</h4>
                      <p className="text-[10px] text-zinc-400 truncate">{r.reviewNote}</p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2 shrink-0">
                    <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-500 text-xs font-black">
                      {r.rating} ★
                    </span>
                    <button
                      onClick={() => handleDeleteRating(r.id)}
                      className="p-1 rounded text-zinc-400 hover:text-rose-500"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ---------------- SECTION 3: MANUALLY CONTROLLING GALLERY ---------------- */}
        {activeSection === "gallery" && (
          <div className="space-y-5">
            {/* Gallery Creator */}
            <div
              className={`p-4 sm:p-5 rounded-3xl border shadow-sm ${
                themeConfig.darkMode
                  ? "bg-zinc-900/80 border-zinc-800"
                  : "bg-white border-zinc-200"
              }`}
            >
              <div className="flex items-center space-x-2 mb-3">
                <div className="p-1.5 rounded-lg bg-amber-500/20 text-amber-500">
                  <ImageIcon className="w-4 h-4" />
                </div>
                <h2 className="text-xs font-black uppercase tracking-wider text-amber-500">
                  Publish HD Cinema Gallery Image
                </h2>
              </div>

              <form onSubmit={handleAddGallery} className="space-y-3">
                <div>
                  <input
                    type="text"
                    placeholder="Image Title (e.g. Barroz 3D BTS Still)"
                    value={galTitle}
                    onChange={(e) => setGalTitle(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-800 text-xs font-semibold outline-none"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={galCat}
                    onChange={(e) => setGalCat(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-800 text-xs font-semibold outline-none"
                  >
                    <option value="Mollywood">Mollywood</option>
                    <option value="Pan-India">Pan-India</option>
                    <option value="Hollywood">Hollywood</option>
                  </select>

                  <input
                    type="text"
                    placeholder="High-Res Image URL..."
                    value={galImgUrl}
                    onChange={(e) => setGalImgUrl(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-800 text-xs font-semibold outline-none"
                    required
                  />
                </div>

                <div>
                  <input
                    type="text"
                    placeholder="Caption / Description..."
                    value={galCaption}
                    onChange={(e) => setGalCaption(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-800 text-xs font-medium outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 rounded-2xl bg-amber-500 text-black font-extrabold text-xs shadow hover:bg-amber-400 transition-all"
                >
                  Publish Gallery Photo
                </button>
              </form>
            </div>

            {/* Gallery Managed Grid */}
            <div className="space-y-2">
              <h3 className="text-xs font-black uppercase tracking-wider text-zinc-400 px-1">
                Published Gallery Stills ({gallery.length})
              </h3>

              <div className="grid grid-cols-2 gap-2">
                {gallery.map((item) => (
                  <div
                    key={item.id}
                    className="relative group rounded-xl overflow-hidden border border-zinc-800 bg-zinc-900 aspect-[4/3]"
                  >
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity p-2 flex flex-col justify-between text-white">
                      <span className="text-[9px] font-bold truncate">{item.title}</span>
                      <button
                        onClick={() => handleDeleteGallery(item.id)}
                        className="self-end p-1 rounded bg-rose-500 text-white"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ---------------- SECTION 4: MANUALLY CONTROLLING REELS ---------------- */}
        {activeSection === "reels" && (
          <div className="space-y-5">
            {/* Reel Publisher Form */}
            <div
              className={`p-4 sm:p-5 rounded-3xl border shadow-sm ${
                themeConfig.darkMode
                  ? "bg-zinc-900/80 border-zinc-800"
                  : "bg-white border-zinc-200"
              }`}
            >
              <div className="flex items-center space-x-2 mb-3">
                <div className="p-1.5 rounded-lg bg-amber-500/20 text-amber-500">
                  <Film className="w-4 h-4" />
                </div>
                <h2 className="text-xs font-black uppercase tracking-wider text-amber-500">
                  Publish Video Reel
                </h2>
              </div>

              <form onSubmit={handleAddReel} className="space-y-3">
                <div>
                  <input
                    type="text"
                    placeholder="Reel Title..."
                    value={reelTitle}
                    onChange={(e) => setReelTitle(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-800 text-xs font-semibold outline-none"
                    required
                  />
                </div>

                <div>
                  <input
                    type="text"
                    placeholder="Direct MP4 Video Stream URL..."
                    value={reelVideoUrl}
                    onChange={(e) => setReelVideoUrl(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-800 text-xs font-semibold outline-none"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="Poster Image Cover URL..."
                    value={reelPosterUrl}
                    onChange={(e) => setReelPosterUrl(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-800 text-xs font-semibold outline-none"
                  />
                  <input
                    type="text"
                    placeholder="Audio Track Name..."
                    value={reelAudio}
                    onChange={(e) => setReelAudio(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-800 text-xs font-semibold outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 rounded-2xl bg-amber-500 text-black font-extrabold text-xs shadow hover:bg-amber-400 transition-all"
                >
                  Publish Video Reel
                </button>
              </form>
            </div>

            {/* List of Managed Reels */}
            <div className="space-y-2">
              <h3 className="text-xs font-black uppercase tracking-wider text-zinc-400 px-1">
                Published Reels ({reels.length})
              </h3>

              {reels.map((reel) => (
                <div
                  key={reel.id}
                  className={`p-3 rounded-2xl border transition-all flex items-center justify-between gap-3 ${
                    themeConfig.darkMode
                      ? "bg-zinc-900/60 border-zinc-800"
                      : "bg-white border-zinc-200"
                  }`}
                >
                  <div className="flex items-center space-x-3 min-w-0">
                    <img
                      src={reel.posterUrl}
                      alt={reel.title}
                      className="w-10 h-12 object-cover rounded-lg shrink-0"
                    />
                    <div className="min-w-0">
                      <h4 className="text-xs font-bold truncate">{reel.title}</h4>
                      <p className="text-[10px] text-zinc-400 truncate">🎵 {reel.audioTrack}</p>
                    </div>
                  </div>

                  <button
                    onClick={() => handleDeleteReel(reel.id)}
                    className="p-1.5 rounded text-zinc-400 hover:text-rose-500"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ---------------- SECTION 5: RATE CALCULATION ENGINE & SIMULATION SANDBOX ---------------- */}
        {activeSection === "rates" && (
          <div className="space-y-5">
            {/* Rate Rules Form */}
            <div
              className={`p-4 sm:p-5 rounded-3xl border shadow-sm ${
                themeConfig.darkMode
                  ? "bg-zinc-900/80 border-zinc-800"
                  : "bg-white border-zinc-200"
              }`}
            >
              <div className="flex items-center space-x-2 mb-3">
                <div className="p-1.5 rounded-lg bg-amber-500/20 text-amber-500">
                  <Calculator className="w-4 h-4" />
                </div>
                <h2 className="text-xs font-black uppercase tracking-wider text-amber-500">
                  Move / Rate Formula Configurator
                </h2>
              </div>

              <form onSubmit={handleSaveRateRules} className="space-y-3">
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[10px] font-bold text-zinc-400 mb-1">
                      Base Rate
                    </label>
                    <input
                      type="number"
                      step="0.5"
                      value={baseRate}
                      onChange={(e) => setBaseRate(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-800 text-xs font-semibold outline-none"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-zinc-400 mb-1">
                      Multiplier
                    </label>
                    <input
                      type="number"
                      step="0.05"
                      value={multiplier}
                      onChange={(e) => setMultiplier(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-800 text-xs font-semibold outline-none"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-zinc-400 mb-1">
                      Tax %
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      value={taxPercentage}
                      onChange={(e) => setTaxPercentage(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-800 text-xs font-semibold outline-none"
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 rounded-2xl bg-amber-500 text-black font-extrabold text-xs shadow hover:bg-amber-400 transition-all"
                >
                  Save Active Formula Parameters
                </button>
              </form>
            </div>

            {/* Rate Simulation Workbench */}
            <div
              className={`p-4 sm:p-5 rounded-3xl border shadow-sm ${
                themeConfig.darkMode
                  ? "bg-zinc-900/80 border-zinc-800"
                  : "bg-white border-zinc-200"
              }`}
            >
              <div className="flex items-center space-x-2 mb-3">
                <div className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-500">
                  <BarChart2 className="w-4 h-4" />
                </div>
                <h3 className="text-xs font-black uppercase tracking-wider text-emerald-500">
                  Rate Simulation Sandbox
                </h3>
              </div>

              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] font-bold text-zinc-400 mb-1">
                      Simulated Units / Distance
                    </label>
                    <input
                      type="number"
                      value={simUnits}
                      onChange={(e) => setSimUnits(Number(e.target.value))}
                      className="w-full px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-800 text-xs font-semibold outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-zinc-400 mb-1">
                      Weight Factor
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      value={simWeightFactor}
                      onChange={(e) => setSimWeightFactor(Number(e.target.value))}
                      className="w-full px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-800 text-xs font-semibold outline-none"
                    />
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-zinc-950 text-white space-y-1.5 border border-zinc-800 font-mono text-xs">
                  <div className="flex justify-between text-zinc-400 text-[11px]">
                    <span>Base Rate:</span>
                    <span>${baseRate.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-zinc-400 text-[11px]">
                    <span>Subtotal Formula:</span>
                    <span>
                      ${baseRate.toFixed(2)} + ({simUnits} × {multiplier} × {simWeightFactor}) = $
                      {calculatedSubtotal.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between text-zinc-400 text-[11px]">
                    <span>Tax ({taxPercentage}%):</span>
                    <span>${calculatedTax.toFixed(2)}</span>
                  </div>
                  <div className="pt-1.5 border-t border-zinc-800 flex justify-between font-black text-amber-400 text-sm">
                    <span>Computed Result:</span>
                    <span>${calculatedTotal.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ---------------- SECTION 6: DATABASE SCHEMA BLUEPRINT ---------------- */}
        {activeSection === "schema" && (
          <div className="space-y-4">
            <div
              className={`p-4 sm:p-5 rounded-3xl border shadow-sm ${
                themeConfig.darkMode
                  ? "bg-zinc-900/80 border-zinc-800"
                  : "bg-white border-zinc-200"
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-2">
                  <div className="p-1.5 rounded-lg bg-amber-500/20 text-amber-500">
                    <Database className="w-4 h-4" />
                  </div>
                  <h2 className="text-xs font-black uppercase tracking-wider text-amber-500">
                    Database Schema DDL Blueprint
                  </h2>
                </div>

                <button
                  onClick={() => {
                    navigator.clipboard.writeText(sqlDdlBlueprint);
                    showToast("SQL Schema DDL copied to clipboard!");
                  }}
                  className="px-2.5 py-1 rounded-xl bg-amber-500/20 text-amber-500 text-xs font-bold flex items-center space-x-1 hover:bg-amber-500/30"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy SQL</span>
                </button>
              </div>

              <pre className="p-3.5 rounded-2xl bg-zinc-950 text-emerald-400 font-mono text-[11px] leading-relaxed overflow-x-auto border border-zinc-800 max-h-96">
                {sqlDdlBlueprint}
              </pre>
            </div>
          </div>
        )}
      </div>
    </div>
  </motion.div>
  );
};
