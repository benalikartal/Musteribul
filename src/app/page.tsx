import Link from "next/link"
import { ArrowRight, Zap, Shield, Globe } from "lucide-react"
import { Hero3DPlaceholder } from "@/components/ui/Hero3DPlaceholder"

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[--background] selection:bg-[--primary] selection:text-white flex flex-col">
      <header className="fixed top-0 w-full border-b border-[--border-glass] bg-[--background]/80 backdrop-blur-xl z-50">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="font-bold text-2xl tracking-tight text-[--foreground]">
            Aura<span className="text-[--primary]">SaaS</span>
          </div>
          <nav className="hidden md:flex items-center space-x-8 text-sm font-medium text-[--foreground]/80">
            <a href="#features" className="hover:text-[--foreground] transition-colors">Features</a>
            <a href="#solutions" className="hover:text-[--foreground] transition-colors">Solutions</a>
            <a href="#pricing" className="hover:text-[--foreground] transition-colors">Pricing</a>
          </nav>
          <div className="flex items-center space-x-4">
            <Link href="/login" className="text-sm font-medium text-[--foreground]/80 hover:text-[--foreground] transition-colors hidden md:block">
              Log in
            </Link>
            <Link href="/login" className="bg-[--primary] hover:bg-blue-600 text-white px-5 py-2.5 rounded-full text-sm font-medium transition-all shadow-lg shadow-blue-500/25 flex items-center space-x-2">
              <span>Get Started</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 pt-32 pb-16 px-6 relative overflow-hidden">
        {/* Background glow */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[800px] h-[600px] bg-[--primary] rounded-full mix-blend-screen filter blur-[200px] opacity-10 pointer-events-none" />
        
        <div className="max-w-7xl mx-auto space-y-24 relative z-10">
          
          <section className="text-center max-w-4xl mx-auto space-y-8">
            <div className="inline-flex items-center space-x-2 bg-[--secondary] px-4 py-2 rounded-full border border-[--border-glass]">
              <span className="flex h-2 w-2 rounded-full bg-green-500"></span>
              <span className="text-xs font-medium text-[--foreground]/80 uppercase tracking-wider">AuraSaaS v2.0 is Live</span>
            </div>
            
            <h1 className="text-5xl md:text-7xl font-bold tracking-tighter text-[--foreground] leading-tight">
              The Future of <br className="hidden md:block" />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[--primary] to-blue-400">
                Corporate Intelligence
              </span>
            </h1>
            
            <p className="text-lg md:text-xl text-[--foreground]/60 max-w-2xl mx-auto leading-relaxed">
              Empower your enterprise with AI-driven insights, fluid CRM workflows, and beautiful analytics that look as good as they perform.
            </p>
            
            <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-4 pt-4">
              <Link href="/login" className="w-full sm:w-auto bg-[--foreground] text-[--background] hover:bg-[--foreground]/90 px-8 py-4 rounded-full font-medium transition-all flex items-center justify-center space-x-2">
                <span>Start Free Trial</span>
              </Link>
              <a href="#demo" className="w-full sm:w-auto bg-[--secondary] hover:bg-[--secondary]/80 border border-[--border-glass] text-[--foreground] px-8 py-4 rounded-full font-medium transition-all flex items-center justify-center">
                <span>Book a Demo</span>
              </a>
            </div>
          </section>

          <section className="mx-auto w-full max-w-6xl">
            <Hero3DPlaceholder />
          </section>
          
          <section className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-12 border-t border-[--border-glass]">
            <div className="space-y-4">
              <div className="w-12 h-12 bg-[--primary]/10 rounded-xl flex items-center justify-center">
                <Zap className="w-6 h-6 text-[--primary]" />
              </div>
              <h3 className="text-xl font-semibold text-[--foreground]">Lightning Fast</h3>
              <p className="text-[--foreground]/60 leading-relaxed">Optimized performance built on Next.js 15, ensuring instantaneous load times across the globe.</p>
            </div>
            <div className="space-y-4">
              <div className="w-12 h-12 bg-purple-500/10 rounded-xl flex items-center justify-center">
                <Shield className="w-6 h-6 text-purple-500" />
              </div>
              <h3 className="text-xl font-semibold text-[--foreground]">Enterprise Security</h3>
              <p className="text-[--foreground]/60 leading-relaxed">Bank-grade encryption and granular role-based access controls to keep your data safe.</p>
            </div>
            <div className="space-y-4">
              <div className="w-12 h-12 bg-blue-500/10 rounded-xl flex items-center justify-center">
                <Globe className="w-6 h-6 text-blue-500" />
              </div>
              <h3 className="text-xl font-semibold text-[--foreground]">Global Scale</h3>
              <p className="text-[--foreground]/60 leading-relaxed">Deploy anywhere in seconds. Built for massive scale and highly available architecture.</p>
            </div>
          </section>

        </div>
      </main>
    </div>
  )
}
