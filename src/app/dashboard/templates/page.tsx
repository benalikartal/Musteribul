import { GlassCard } from "@/components/ui/GlassCard"
import { FileText, Plus } from "lucide-react"

export default function TemplatesPage() {
  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[--foreground]">Template Factory</h1>
          <p className="text-[--foreground]/60 mt-1">Manage and create dynamic templates for your outreach.</p>
        </div>
        <button className="bg-[--foreground] text-[--background] px-4 py-2 rounded-lg text-sm font-medium hover:bg-[--foreground]/90 transition-colors flex items-center">
          <Plus className="w-4 h-4 mr-2" />
          Create Template
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <GlassCard key={i} className="cursor-pointer hover:border-[--primary] transition-colors group">
            <div className="w-10 h-10 rounded-lg bg-[--secondary] flex items-center justify-center mb-4 group-hover:bg-[--primary]/10 transition-colors">
              <FileText className="w-5 h-5 text-[--foreground]/60 group-hover:text-[--primary] transition-colors" />
            </div>
            <h3 className="font-semibold text-[--foreground] mb-2">Cold Outreach {i}</h3>
            <p className="text-sm text-[--foreground]/60">Standard B2B intro template with dynamic placeholders.</p>
          </GlassCard>
        ))}
      </div>
    </div>
  )
}
