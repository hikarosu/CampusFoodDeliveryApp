import { useState } from "react";
import { toast } from "sonner";
import { Card } from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import { Badge } from "../../components/ui/badge";
import { Switch } from "../../components/ui/switch";
import { Plus, Edit, Trash2, Search, Loader2 } from "lucide-react";
import { Input } from "../../components/ui/input";
import { Textarea } from "../../components/ui/textarea";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "../../components/ui/dialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "../../components/ui/alert-dialog";
import { DemoBar, DemoToggle, FieldError, Notice } from "../../components/proto";
import { imgUrl } from "../../data/mockData";
import { useStore, saveMenuItem, deleteMenuItem, setNet, MenuItem } from "../../data/store";

const CATEGORIES = ["Rice", "Noodles", "Drinks", "Bread"];
const OK_MSG = "Menu successfully updated.";
const OFFLINE_MSG = "Connection lost. Please try again.";

type Draft = { id?: number; name: string; desc: string; price: string; category: string; available: boolean };
const blank: Draft = { name: "", desc: "", price: "", category: "", available: true };

export default function VendorMenu() {
  const menuItems = useStore((s) => s.menu);
  const online = useStore((s) => s.net.vendor);
  const [q, setQ] = useState("");
  const [draft, setDraft] = useState<Draft | null>(null);
  const [errors, setErrors] = useState<Partial<Record<keyof Draft, string>>>({});
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [toDelete, setToDelete] = useState<MenuItem | null>(null);

  const open = (item?: MenuItem) => {
    setErrors({}); setSaveError(null);
    setDraft(item ? { id: item.id, name: item.name, desc: item.desc, price: item.price.toFixed(2), category: item.category, available: item.available } : blank);
  };

  const validate = (d: Draft) => {
    const e: typeof errors = {};
    if (!d.name.trim()) e.name = "Item name is required.";
    if (!d.desc.trim()) e.desc = "Description is required.";
    if (!d.category) e.category = "Please choose a category.";
    const p = parseFloat(d.price);
    if (!d.price.trim()) e.price = "Price is required.";
    else if (isNaN(p) || p <= 0) e.price = "Price must be greater than RM0.00.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const save = () => {
    if (!draft || saving || !validate(draft)) return;
    setSaving(true); setSaveError(null);
    window.setTimeout(() => {
      const r = saveMenuItem({ id: draft.id, name: draft.name.trim(), desc: draft.desc.trim(), price: parseFloat(draft.price), category: draft.category, available: draft.available });
      setSaving(false);
      if (r === "offline") { setSaveError(OFFLINE_MSG); return; } // keep the dialog open with all entered data
      setDraft(null);
      toast.success(OK_MSG);
    }, 600);
  };

  const toggleAvailability = (item: MenuItem, v: boolean) => {
    const r = saveMenuItem({ ...item, available: v });
    if (r === "offline") toast.error(OFFLINE_MSG); else toast.success(OK_MSG);
  };

  const confirmDelete = () => {
    if (!toDelete) return;
    const r = deleteMenuItem(toDelete.id);
    if (r === "offline") toast.error(OFFLINE_MSG); else toast.success(OK_MSG);
    setToDelete(null);
  };

  const shown = menuItems.filter((i) => i.name.toLowerCase().includes(q.toLowerCase()));
  const upd = (p: Partial<Draft>) => setDraft((d) => (d ? { ...d, ...p } : d));

  return (
    <div className="p-3 space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <h1>Menu Management</h1>
          <p className="text-xs text-muted-foreground mt-0.5">Manage items and availability</p>
        </div>
        <Button className="bg-primary h-8 px-3 text-xs" size="sm" onClick={() => open()}>
          <Plus className="h-3.5 w-3.5 mr-1" />Add Item
        </Button>
      </div>

      {!online && <Notice tone="warn">{OFFLINE_MSG}</Notice>}

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search menu items..." className="pl-9 h-8 text-xs bg-card" />
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
        {shown.map((item) => (
          <Card key={item.id} className="p-2.5 hover:shadow-md transition-all">
            <div className="flex items-center justify-between mb-2">
              <Badge variant="secondary" className="text-[10px] px-1.5 py-0 h-4">{item.category}</Badge>
              <Switch checked={item.available} onCheckedChange={(v) => toggleAvailability(item, v)} className="scale-75" aria-label={`${item.name} availability`} />
            </div>

            <div className="w-full h-24 rounded-lg overflow-hidden bg-muted mb-2">
              <img src={imgUrl(item.img, 300, 160)} alt={item.name}
                className={`w-full h-full object-cover hover:scale-105 transition-transform duration-300 ${!item.available ? "grayscale opacity-60" : ""}`} />
            </div>

            <p className="text-xs font-semibold leading-tight mb-0.5">{item.name}</p>
            <p className="text-[10px] text-muted-foreground mb-1.5 line-clamp-2">{item.desc}</p>

            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-bold text-primary">RM {item.price.toFixed(2)}</p>
              {!item.available && <Badge variant="destructive" className="text-[10px] px-1.5 py-0 h-4">Out of Stock</Badge>}
            </div>

            <div className="flex gap-1.5">
              <Button variant="outline" className="flex-1 h-7 text-[10px] px-2" onClick={() => open(item)}>
                <Edit className="h-3 w-3 mr-1" />Edit
              </Button>
              <Button variant="ghost" size="icon" className="text-destructive h-7 w-7" aria-label={`Delete ${item.name}`} onClick={() => setToDelete(item)}>
                <Trash2 className="h-3 w-3" />
              </Button>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-4 gap-2">
        {[
          { label: "Total",        value: menuItems.length,                                    color: "primary"     },
          { label: "Available",    value: menuItems.filter(i => i.available).length,           color: "green-600"   },
          { label: "Out of Stock", value: menuItems.filter(i => !i.available).length,          color: "destructive" },
          { label: "Categories",   value: [...new Set(menuItems.map(i => i.category))].length, color: "accent"      },
        ].map(({ label, value, color }) => (
          <Card key={label} className={`p-2 bg-gradient-to-br from-${color}/5 to-transparent border-${color}/20 text-center`}>
            <p className={`text-sm font-bold text-${color}`}>{value}</p>
            <p className="text-[10px] text-muted-foreground leading-tight">{label}</p>
          </Card>
        ))}
      </div>

      <DemoBar><DemoToggle label="Simulate connection loss" on={!online} onChange={(v) => setNet("vendor", !v)} /></DemoBar>

      {/* Add / Edit form */}
      <Dialog open={!!draft} onOpenChange={(o) => { if (!o && !saving) setDraft(null); }}>
        <DialogContent className="sm:max-w-[360px] p-4 gap-3">
          <div>
            <DialogTitle className="text-sm">{draft?.id ? "Edit Menu Item" : "Add Menu Item"}</DialogTitle>
            <DialogDescription className="text-xs">Fields marked * are required.</DialogDescription>
          </div>
          {draft && (
            <div className="space-y-2.5">
              <div>
                <label className="text-[10px] font-semibold text-muted-foreground">Item Name *</label>
                <Input value={draft.name} onChange={(e) => upd({ name: e.target.value })} className="h-8 text-xs mt-1" aria-invalid={!!errors.name} />
                <FieldError>{errors.name}</FieldError>
              </div>
              <div>
                <label className="text-[10px] font-semibold text-muted-foreground">Description *</label>
                <Textarea value={draft.desc} onChange={(e) => upd({ desc: e.target.value })} rows={2} className="text-xs mt-1 min-h-0" aria-invalid={!!errors.desc} />
                <FieldError>{errors.desc}</FieldError>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-semibold text-muted-foreground">Price (RM) *</label>
                  <Input value={draft.price} inputMode="decimal" onChange={(e) => upd({ price: e.target.value })} placeholder="0.00" className="h-8 text-xs mt-1" aria-invalid={!!errors.price} />
                  <FieldError>{errors.price}</FieldError>
                </div>
                <div>
                  <label className="text-[10px] font-semibold text-muted-foreground">Category *</label>
                  <select value={draft.category} onChange={(e) => upd({ category: e.target.value })}
                    className="h-8 w-full rounded-md border bg-input-background px-2 text-xs mt-1 outline-none focus-visible:ring-2 ring-ring">
                    <option value="">Select…</option>
                    {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                  </select>
                  <FieldError>{errors.category}</FieldError>
                </div>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-muted/40 px-2.5 py-1.5">
                <div>
                  <p className="text-xs font-semibold">Availability</p>
                  <p className="text-[10px] text-muted-foreground">{draft.available ? "Available to order" : "Shown as Unavailable"}</p>
                </div>
                <Switch checked={draft.available} onCheckedChange={(v) => upd({ available: v })} />
              </div>

              {saveError && <Notice tone="error">{saveError} Your changes have been kept.</Notice>}

              <div className="flex gap-2">
                <Button variant="outline" className="flex-1 h-8 text-xs" disabled={saving} onClick={() => setDraft(null)}>Cancel</Button>
                <Button className="flex-1 h-8 text-xs bg-primary" disabled={saving} onClick={save}>
                  {saving ? <><Loader2 className="h-3 w-3 mr-1 animate-spin" />Saving…</> : saveError ? "Retry Save" : "Save Changes"}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!toDelete} onOpenChange={(o) => !o && setToDelete(null)}>
        <AlertDialogContent className="max-w-[320px] sm:max-w-[340px]">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-sm">Delete this item?</AlertDialogTitle>
            <AlertDialogDescription className="text-xs">“{toDelete?.name}” will be removed from the menu. Use this only for discontinued items.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-row gap-2">
            <AlertDialogCancel className="flex-1 h-8 text-xs mt-0">Cancel</AlertDialogCancel>
            <AlertDialogAction className="flex-1 h-8 text-xs bg-destructive hover:bg-destructive/90" onClick={confirmDelete}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
