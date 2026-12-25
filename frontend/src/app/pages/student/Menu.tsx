import { Card } from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import { Badge } from "../../components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../components/ui/tabs";
import { ShoppingCart, Plus, Minus, Star, Clock, Search } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";
import { vendors, imgUrl } from "../../data/mockData";
import { useStore, setQty } from "../../data/store";

// Dietary tags used by the search/filter bar (SRS 4.3.1: e.g. vegetarian, spicy).
const DIET_TAGS: Record<number, string[]> = { 1: ["Spicy"], 2: ["Spicy"], 3: ["Vegetarian"], 4: ["Vegetarian"], 6: [] };
const DIET_FILTERS = ["Vegetarian", "Spicy"];

export default function StudentMenu() {
  const [query, setQuery] = useState("");
  const [diet, setDiet] = useState<string | null>(null);
  const categories = ["All", "Rice", "Noodles", "Drinks", "Bread"];
  const vendor = vendors[0];
  const menuItems = useStore((st) => st.menu);
  const cart = useStore((st) => st.cart);
  const cartCount = Object.values(cart).reduce((a, b) => a + b, 0);

  return (
    <div className="p-4 md:p-6 space-y-4 md:space-y-6">

      {/* ── Vendor Header ────────────────────────────────────── */}
      <div className="flex items-start gap-3">
        {/* Smaller image on mobile */}
        <div className="w-16 h-16 md:w-24 md:h-24 rounded-xl overflow-hidden bg-muted flex-shrink-0">
          <img
            src={imgUrl(vendor.img, 120, 120)}
            alt={vendor.name}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="flex-1 min-w-0">
          {/* Name — inherits mobile h1 scale from theme.css (1.2rem) */}
          <h1 className="font-bold leading-tight">{vendor.name}</h1>
          <p className="text-xs md:text-sm text-muted-foreground mt-0.5 truncate">
            Traditional Malaysian Cuisine
          </p>

          {/* Info row — wraps on mobile, all items shrunk */}
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mt-2">
            <div className="flex items-center gap-1">
              <Star className="h-3 w-3 md:h-4 md:w-4 fill-accent text-accent flex-shrink-0" />
              <span className="text-xs md:text-sm font-semibold">{vendor.rating}</span>
              <span className="text-xs text-muted-foreground">(120+)</span>
            </div>

            <span className="text-muted-foreground text-xs">·</span>

            <div className="flex items-center gap-1 text-muted-foreground">
              <Clock className="h-3 w-3 md:h-4 md:w-4 flex-shrink-0" />
              <span className="text-xs md:text-sm">{vendor.time}</span>
            </div>

            <span className="text-muted-foreground text-xs">·</span>

            <Badge variant="secondary" className="text-xs px-2 py-0 h-5">
              {vendor.cuisine}
            </Badge>
          </div>
        </div>
      </div>

      {/* ── Search & dietary filters ── */}
      <div className="space-y-2">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search food items" aria-label="Search food items"
            className="h-11 w-full rounded-lg border border-primary/30 bg-white pl-9 pr-3 text-sm focus-visible:outline-2 focus-visible:outline-primary" />
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Dietary preferences">
          {DIET_FILTERS.map((tag) => (
            <button key={tag} type="button" aria-pressed={diet === tag} onClick={() => setDiet(diet === tag ? null : tag)}
              className={`min-h-11 rounded-full border px-4 text-sm font-semibold ${diet === tag ? "border-primary bg-primary text-primary-foreground" : "border-primary/30 bg-white text-primary"}`}>{tag}</button>
          ))}
        </div>
      </div>

      {/* ── Category Tabs ─────────────────────────────────────── */}
      <Tabs defaultValue="All" className="w-full">
        {/* Scrollable on mobile so tabs never clip */}
        <TabsList className="flex w-full justify-start bg-muted/50 overflow-x-auto scrollbar-none">
          {categories.map((cat) => (
            <TabsTrigger
              key={cat}
              value={cat}
              className="flex-shrink-0 text-xs md:text-sm data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
            >
              {cat}
            </TabsTrigger>
          ))}
        </TabsList>

        {categories.map((cat) => (
          <TabsContent key={cat} value={cat} className="mt-4 md:mt-6 space-y-3 md:space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 md:gap-4">
              {(() => {
                const shown = menuItems.filter((i) => (cat === "All" || i.category === cat)
                  && i.name.toLowerCase().includes(query.trim().toLowerCase())
                  && (!diet || (DIET_TAGS[i.id] ?? []).includes(diet)));
                return shown.length ? null : <p role="status" className="col-span-full py-6 text-center text-sm text-muted-foreground">No food items match your search or filter.</p>;
              })()}
              {menuItems.filter((i) => (cat === "All" || i.category === cat)
                && i.name.toLowerCase().includes(query.trim().toLowerCase())
                && (!diet || (DIET_TAGS[i.id] ?? []).includes(diet))).map((item) => {
                const qty = cart[item.id] ?? 0;
                return (
                  <Card key={item.id} className={`p-3 md:p-4 hover:shadow-md transition-all ${!item.available ? "bg-muted/40" : ""}`}>
                    <div className="flex gap-3">
                      <div className="w-20 h-20 md:w-24 md:h-24 rounded-xl overflow-hidden bg-muted flex-shrink-0 relative">
                        <img src={imgUrl(item.img, 120, 120)} alt={item.name} className={`w-full h-full object-cover ${!item.available ? "grayscale opacity-60" : ""}`} />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-1">
                          <div className="flex-1 min-w-0">
                            <p className="text-sm md:text-base font-semibold leading-snug">{item.name}</p>
                            <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{item.desc}</p>
                            {(DIET_TAGS[item.id] ?? []).length > 0 && <p className="mt-1 text-xs font-semibold text-primary">{DIET_TAGS[item.id].join(" · ")}</p>}
                          </div>
                          {item.available
                            ? <Badge className="flex-shrink-0 text-[10px] px-1.5 py-0 bg-green-600/10 text-green-700 border border-green-600/25 hover:bg-green-600/10">Available</Badge>
                            : <Badge variant="destructive" className="flex-shrink-0 text-[10px] px-1.5 py-0">Unavailable</Badge>}
                        </div>

                        <div className="flex items-center justify-between mt-2">
                          <p className="text-sm md:text-base font-bold text-primary">RM {item.price.toFixed(2)}</p>
                          {item.available ? (
                            <div className="flex items-center gap-1.5">
                              <Button size="sm" variant="outline" className="h-7 w-7 p-0" aria-label={`Remove one ${item.name}`}
                                disabled={qty === 0} onClick={() => setQty(item.id, qty - 1)}>
                                <Minus className="h-3 w-3" />
                              </Button>
                              <span className="w-6 text-center text-sm font-medium">{qty}</span>
                              <Button size="sm" className="h-7 w-7 p-0 bg-primary" aria-label={`Add ${item.name}`} onClick={() => setQty(item.id, qty + 1)}>
                                <Plus className="h-3 w-3" />
                              </Button>
                            </div>
                          ) : (
                            <Button size="sm" disabled className="h-7 px-3 text-xs">Add</Button>
                          )}
                        </div>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          </TabsContent>
        ))}
      </Tabs>

      {/* ── Floating Cart ─────────────────────────────────────── */}
      <div
        className="fixed right-4 md:right-6"
        style={{ bottom: "calc(64px + env(safe-area-inset-bottom, 0px) + 12px)" }}
      >
        <Link to="/student/checkout">
          <Button size="lg" className="rounded-full shadow-lg bg-primary hover:bg-primary/90 h-12 md:h-14 px-5 md:px-6 text-sm md:text-base">
            <ShoppingCart className="h-4 w-4 md:h-5 md:w-5 mr-2" />
            <span>View Cart</span>
            <Badge className="ml-2 bg-accent text-accent-foreground">{cartCount}</Badge>
          </Button>
        </Link>
      </div>
    </div>
  );
}
