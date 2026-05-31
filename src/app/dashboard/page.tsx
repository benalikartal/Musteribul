import { GlassCard } from "@/components/ui/GlassCard"
import { BarChart3, TrendingUp, Users, Plus } from "lucide-react"
import { KanbanBoard } from "@/components/crm/KanbanBoard"

export default function CRMBoardPage() {
  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 h-full flex flex-col">
      <div className="flex items-center justify-between shrink-0">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[--foreground]">CRM Panosu</h1>
          <p className="text-[--foreground]/60 mt-1">Müşterilerinizi ve satış süreçlerinizi yönetin.</p>
        </div>
        <button className="flex items-center gap-2 bg-[--primary] text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-600 transition-colors shadow-lg shadow-blue-500/20">
          <Plus className="w-4 h-4" />
          Fırsat Ekle
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 shrink-0">
        <GlassCard className="!p-4">
          <div className="flex items-center justify-between pb-1">
            <h3 className="text-sm font-medium text-[--foreground]/70">Boru Hattı Değeri</h3>
            <BarChart3 className="w-4 h-4 text-[--primary]" />
          </div>
          <div className="text-2xl font-bold text-[--foreground]">$45,231</div>
        </GlassCard>
        
        <GlassCard className="!p-4">
          <div className="flex items-center justify-between pb-1">
            <h3 className="text-sm font-medium text-[--foreground]/70">Aktif Müşteriler</h3>
            <Users className="w-4 h-4 text-blue-500" />
          </div>
          <div className="text-2xl font-bold text-[--foreground]">24</div>
        </GlassCard>

        <GlassCard className="!p-4">
          <div className="flex items-center justify-between pb-1">
            <h3 className="text-sm font-medium text-[--foreground]/70">Kazanma Oranı</h3>
            <TrendingUp className="w-4 h-4 text-purple-500" />
          </div>
          <div className="text-2xl font-bold text-[--foreground]">64%</div>
        </GlassCard>
      </div>

      <div className="flex-1 min-h-0">
        <KanbanBoard />
      </div>
    </div>
  )
}
