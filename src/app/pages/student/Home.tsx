import { Card } from "../../components/ui/card";
import { Badge } from "../../components/ui/badge";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Search, Clock, Star, MapPin, TrendingUp, Flame } from "lucide-react";
import { Link } from "react-router";
import { vendors, imgUrl } from "../../data/mockData";
import { useStore, isActive, statusInfo } from "../../data/store";

export default function StudentHome() {
  const activeOrder = useStore((s) => s.orders).find((o) => o.mine && isActive(o));
  return (
    <div className="p-3 space-y-3">
      <div>
        <h1>Welcome back, Ahmad!</h1>
        <p className="text-xs text-muted-foreground mt-0.5">What would you like to eat today?</p>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
        <Input placeholder="Search food, cafes..." className="pl-9 h-9 text-sm bg-card border-border" />
      </div>

      {/* Stat cards — 3 columns always */}
      <div className="grid grid-cols-3 gap-2">
        {[
          { label: "Active Order", value: activeOrder ? statusInfo(activeOrder).label.replace("Order ", "") : "None", Icon: Clock,      color: "primary" },
          { label: "Total Orders", value: "47",         Icon: Star,       color: "accent"  },
          { label: "This Month",   value: "RM 156",     Icon: TrendingUp, color: "chart-3" },
        ].map(({ label, value, Icon, color }) => (
          <Card key={label} className={`p-2.5 bg-gradient-to-br from-${color}/5 to-transparent border-${color}/20`}>
            <div className={`w-7 h-7 rounded-full bg-${color}/10 flex items-center justify-center mb-1.5`}>
              <Icon className={`h-3.5 w-3.5 text-${color}`} />
            </div>
            <p className="text-[10px] text-muted-foreground leading-tight">{label}</p>
            <p className={`text-sm font-bold text-${color} leading-tight`}>{value}</p>
          </Card>
        ))}
      </div>

      {/* Featured banner */}
      <Link to="/student/menu" className="block"><div className="relative rounded-xl overflow-hidden h-28 group cursor-pointer">
        <img
          src={imgUrl("1677921755291-c39158477b8e", 1200, 300)}
          alt="Featured"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/40 to-transparent" />
        <div className="absolute inset-0 flex flex-col justify-end p-3">
          <Badge className="bg-accent text-accent-foreground text-[10px] w-fit mb-1 flex items-center gap-1 px-1.5 py-0.5">
            <Flame className="h-2.5 w-2.5" /> Today's Special
          </Badge>
          <p className="text-white text-sm font-bold leading-tight">Nasi Lemak Special</p>
          <p className="text-white/75 text-[10px] mt-0.5">RM 7.50 · Warung Pak Ali · 10–15 min</p>
        </div>
      </div></Link>

      {/* Vendors */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <h2>Popular Cafes</h2>
          <Button variant="ghost" size="sm" className="text-primary h-7 text-xs px-2">View All</Button>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          {vendors.map((vendor) => (
            <Link key={vendor.id} to="/student/menu"><Card className="group cursor-pointer hover:shadow-md hover:border-primary/30 transition-all overflow-hidden">
              <div className="h-24 overflow-hidden relative bg-muted">
                <img
                  src={imgUrl(vendor.img, 300, 160)}
                  alt={vendor.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-400"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
              </div>
              <div className="p-2">
                <p className="text-xs font-semibold leading-tight truncate">{vendor.name}</p>
                <p className="text-[10px] text-muted-foreground truncate">{vendor.cuisine}</p>
                <div className="flex items-center justify-between mt-1">
                  <span className="flex items-center gap-0.5 text-[10px] font-semibold text-accent">
                    <Star className="h-2.5 w-2.5 fill-accent" />{vendor.rating}
                  </span>
                  <span className="flex items-center gap-0.5 text-[10px] text-muted-foreground">
                    <Clock className="h-2.5 w-2.5" />{vendor.time}
                  </span>
                </div>
              </div>
            </Card></Link>
          ))}
        </div>
      </div>

      {/* Quick actions */}
      <div>
        <h2 className="mb-2">Quick Actions</h2>
        <div className="grid grid-cols-4 gap-2">
          {[
            { Icon: MapPin,     label: "Browse",     color: "primary", to: "/student/menu" },
            { Icon: Clock,      label: "Orders",     color: "accent", to: "/student/orders" },
            { Icon: Star,       label: "Favourites", color: "chart-3" },
            { Icon: TrendingUp, label: "Promos",     color: "primary" },
          ].map(({ Icon, label, color, to }) => (
            <Link key={label} to={to ?? "/student"}>
            <Button variant="outline" className={`h-14 w-full flex flex-col gap-1 border-${color}/20 hover:bg-${color}/5 text-[10px] px-1`}>
              <Icon className={`h-4 w-4 text-${color}`} />
              {label}
            </Button></Link>
          ))}
        </div>
      </div>
    </div>
  );
}
