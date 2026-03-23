import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import CompaniesTab from "./CompaniesTab";
import CollaboratorsTab from "./CollaboratorsTab";
import { BarChart3, Users, Calendar } from "lucide-react";
import { calculateMetrics } from "@/lib/mockData";

export default function Home() {
  const [selectedPeriod, setSelectedPeriod] = useState("march");
  const metrics = calculateMetrics();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 shadow-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-br from-blue-600 to-blue-700 p-2 rounded-lg">
                <BarChart3 className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-slate-900">Dashboard Conciliador Bancário</h1>
                <p className="text-sm text-slate-600">Acompanhamento executivo de adoção e produtividade</p>
              </div>
            </div>
            
            {/* Period Selector */}
            <div className="flex items-center gap-2 bg-slate-100 rounded-lg p-1">
              <Calendar className="w-4 h-4 text-slate-600 ml-3" />
              <select 
                value={selectedPeriod}
                onChange={(e) => setSelectedPeriod(e.target.value)}
                className="bg-transparent px-3 py-2 text-sm font-medium text-slate-900 focus:outline-none"
              >
                <option value="march">Março 2026</option>
                <option value="february">Fevereiro 2026</option>
                <option value="january">Janeiro 2026</option>
              </select>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-6 border-t border-slate-200">
            <div className="text-center">
              <p className="text-2xl font-bold text-blue-600">{metrics.totalCompanies}</p>
              <p className="text-xs text-slate-600">Empresas na Carteira</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-green-600">{metrics.usedCompanies}</p>
              <p className="text-xs text-slate-600">Empresas Utilizando</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-purple-600">{metrics.totalReconciliations.toLocaleString()}</p>
              <p className="text-xs text-slate-600">Conciliações Totais</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-orange-600">{metrics.activeCollaborators}</p>
              <p className="text-xs text-slate-600">Colaboradores Ativos</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <Tabs defaultValue="companies" className="w-full">
          <TabsList className="grid w-full max-w-md grid-cols-2 bg-white border border-slate-200 shadow-sm">
            <TabsTrigger value="companies" className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4" />
              Empresas
            </TabsTrigger>
            <TabsTrigger value="collaborators" className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              Colaboradores
            </TabsTrigger>
          </TabsList>

          <TabsContent value="companies" className="mt-6">
            <CompaniesTab />
          </TabsContent>

          <TabsContent value="collaborators" className="mt-6">
            <CollaboratorsTab />
          </TabsContent>
        </Tabs>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 mt-12">
        <div className="container mx-auto px-4 py-6 text-center text-sm text-slate-600">
          <p>Dashboard Executivo • Dados simulados para demonstração • Atualizado em {new Date().toLocaleDateString('pt-BR')}</p>
        </div>
      </footer>
    </div>
  );
}
