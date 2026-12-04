/**
 * lib/mock-data.ts — Vize marketplace demo data
 * Powers: /creators, /brands, /creators/[username], /brands/[username]
 */

export interface MockCreator {
  username: string;
  name: string;
  niche: string;
  platforms: string[];
  followers: string;
  engagement: string;
  location: string;
  bio: string;
  aestheticTags: string[];
  minimumRate: string;
  featuredWork: { title: string; platform: string; views: string }[];
  isVerified: boolean;
  initials: string;
  accentColor: string;
}

export interface MockBrand {
  username: string;
  name: string;
  industry: string;
  objective: string;
  budgetTier: string;
  targetAudience: string;
  website: string;
  bio: string;
  aestheticNiche: string;
  openCampaigns: { title: string; deadline: string; budget: string }[];
  isVerified: boolean;
  initials: string;
  accentColor: string;
}

export const MOCK_CREATORS: MockCreator[] = [
  {
    username: "aarav_sharma",
    name: "Aarav Sharma",
    niche: "Tech & Productivity",
    platforms: ["YouTube", "Instagram", "X"],
    followers: "145K",
    engagement: "6.4%",
    location: "Bengaluru, India",
    bio: "Breaking down minimalist desk setups, developer workflows, and everyday tech for Indian builders and creators. Crisp visuals and honest product integrations.",
    aestheticTags: ["Minimal Setup", "Dark Mode", "Clean Tech"],
    minimumRate: "₹3,500",
    isVerified: false,
    initials: "AS",
    accentColor: "135deg, #D72638 0%, #7c1121 100%",
    featuredWork: [
      { title: "Bengaluru Desk Setup Tour", platform: "YouTube", views: "210K" },
      { title: "Budget Productivity Gear", platform: "Instagram", views: "94K" },
      { title: "Creator Editing Workflow", platform: "YouTube", views: "128K" },
    ],
  },
  {
    username: "ananya_verma",
    name: "Ananya Verma",
    niche: "Lifestyle & Wellness",
    platforms: ["Instagram", "YouTube"],
    followers: "88K",
    engagement: "7.8%",
    location: "Mumbai, India",
    bio: "Cinematic short-form storyteller crafting warm, mindful skincare and morning ritual reels for modern D2C wellness brands across India.",
    aestheticTags: ["Golden Hour", "Warm Minimalism", "Clean Living"],
    minimumRate: "₹2,500",
    isVerified: false,
    initials: "AV",
    accentColor: "135deg, #6366f1 0%, #4338ca 100%",
    featuredWork: [
      { title: "Monsoon Skincare Ritual", platform: "Instagram", views: "165K" },
      { title: "Slow Morning in Bandra", platform: "YouTube", views: "72K" },
      { title: "Weekend Reset Routine", platform: "Instagram", views: "112K" },
    ],
  },
  {
    username: "kabir_mehta",
    name: "Kabir Mehta",
    niche: "Streetwear & Visuals",
    platforms: ["Instagram", "YouTube"],
    followers: "220K",
    engagement: "8.5%",
    location: "New Delhi, India",
    bio: "Director and visual stylist blending homegrown Indian streetwear with moody editorial cinematography and fast-paced lookbook edits.",
    aestheticTags: ["Editorial Street", "35mm Grain", "High Contrast"],
    minimumRate: "₹5,000",
    isVerified: false,
    initials: "KM",
    accentColor: "135deg, #f59e0b 0%, #b45309 100%",
    featuredWork: [
      { title: "Delhi Streetwear Lookbook", platform: "Instagram", views: "340K" },
      { title: "Color Grading Breakdown", platform: "YouTube", views: "115K" },
      { title: "Drop Day Visual Reel", platform: "Instagram", views: "275K" },
    ],
  },
  {
    username: "diya_nair",
    name: "Diya Nair",
    niche: "Food & Culinary",
    platforms: ["Instagram", "YouTube"],
    followers: "64K",
    engagement: "9.1%",
    location: "Kochi, India",
    bio: "Home chef and food filmmaker celebrating coastal Indian flavors, specialty brews, and approachable kitchen stories with crisp ASMR sound design.",
    aestheticTags: ["ASMR Kitchen", "Natural Light", "Artisan Food"],
    minimumRate: "₹1,800",
    isVerified: false,
    initials: "DN",
    accentColor: "135deg, #22c55e 0%, #15803d 100%",
    featuredWork: [
      { title: "South Indian Filter Brew", platform: "Instagram", views: "190K" },
      { title: "5-Minute Monsoon Snacks", platform: "YouTube", views: "86K" },
      { title: "Artisan Spice Pairing", platform: "Instagram", views: "105K" },
    ],
  },
];

export const MOCK_BRANDS: MockBrand[] = [
  {
    username: "moksha-botanicals",
    name: "Moksha Botanicals",
    industry: "Skincare",
    objective: "Launch botanical barrier-repair serum with creator-led routine reels",
    budgetTier: "₹5,000–₹15,000",
    targetAudience: "Skincare-conscious audiences 20–34 across metro India",
    website: "mokshabotanicals.example",
    bio: "Moksha Botanicals formulates small-batch, climate-adapted skincare inspired by Indian botanicals. Demo brand brief showcasing how skincare teams collaborate in Vize.",
    aestheticNiche: "Warm Minimalism · Clean Botanical",
    isVerified: false,
    initials: "MB",
    accentColor: "135deg, #ec4899 0%, #9d174d 100%",
    openCampaigns: [
      { title: "Barrier Serum Launch Reel", deadline: "Sample Brief · 14d", budget: "₹7,500" },
      { title: "Morning Routine Integration", deadline: "Sample Brief · 21d", budget: "₹12,000" },
    ],
  },
  {
    username: "kora-coffee-roasters",
    name: "Kora Coffee Roasters",
    industry: "Food & Beverage",
    objective: "Showcase single-estate Chikmagalur pour-over kits through morning rituals",
    budgetTier: "₹3,000–₹10,000",
    targetAudience: "Home brewers, creatives, and remote workers 22–38",
    website: "koraroasters.example",
    bio: "Kora Coffee Roasters sources traceable single-estate beans from Karnataka estates. Sample brief illustrating short-form beverage storytelling on Vize.",
    aestheticNiche: "Cozy Studio · ASMR Pour-Over",
    isVerified: false,
    initials: "KC",
    accentColor: "135deg, #d97706 0%, #92400e 100%",
    openCampaigns: [
      { title: "Chikmagalur Roast Taste Test", deadline: "Sample Brief · 10d", budget: "₹4,500" },
      { title: "Desk Brew Morning Series", deadline: "Sample Brief · 18d", budget: "₹8,000" },
    ],
  },
  {
    username: "zestfit-india",
    name: "ZestFit India",
    industry: "Sportswear",
    objective: "Highlight breathable everyday activewear for runners and studio training",
    budgetTier: "₹8,000–₹20,000",
    targetAudience: "Urban runners and fitness communities 18–35",
    website: "zestfitindia.example",
    bio: "ZestFit India builds lightweight, sweat-wicking activewear engineered for humid Indian summers. Sample brief demonstrating multi-deliverable creator campaigns.",
    aestheticNiche: "High Energy · Motion Editorial",
    isVerified: false,
    initials: "ZF",
    accentColor: "135deg, #22c55e 0%, #15803d 100%",
    openCampaigns: [
      { title: "5K Run Club Reel Cut", deadline: "Sample Brief · 14d", budget: "₹10,000" },
      { title: "Summer Kit Lookbook", deadline: "Sample Brief · 25d", budget: "₹16,500" },
    ],
  },
  {
    username: "craftloft-studio",
    name: "CraftLoft Studio",
    industry: "Interiors",
    objective: "Feature handcrafted desk lamps and walnut organizers in creator workspaces",
    budgetTier: "₹4,000–₹12,000",
    targetAudience: "Design-minded builders and studio creators 24–40",
    website: "craftloft.example",
    bio: "CraftLoft Studio designs warm lighting and solid-wood desk accessories for modern Indian workspaces. Sample brief for creator workspace integrations.",
    aestheticNiche: "Architectural · Warm Timber",
    isVerified: false,
    initials: "CL",
    accentColor: "135deg, #6366f1 0%, #3730a3 100%",
    openCampaigns: [
      { title: "Workspace Lighting Makeover", deadline: "Sample Brief · 15d", budget: "₹6,500" },
      { title: "Desk Organizer Showcase", deadline: "Sample Brief · 20d", budget: "₹9,500" },
    ],
  },
];
