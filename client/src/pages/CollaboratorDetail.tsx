import { useState } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { KPICard } from "@/components/KPICard";
import { 
  BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from "recharts";
import { collaboratorsData, calculateMetrics } from "@/lib/mockData";
import temporalDataJson from "@/lib/temporalData.json";
import { ArrowLeft, Users, Clock, TrendingUp, ChevronDown, Calendar, Building2 } from "lucide-react";

export default function CollaboratorDetail() {
  const [, setLocation] = useLocation();
  const metrics = calculateMetrics();
  const [selectedCollaborator, setSelectedCollaborator] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  
  // Prepare data for charts
  const collaboratorsSorted = [...collaboratorsData].sort((a, b) => b.totalReconciliations - a.totalReconciliations);

  // Get selected collaborator data
  const selectedCollab = selectedCollaborator 
    ? collaboratorsData.find(c => c.name === selectedCollaborator)
    : null;

  const selectedCollabTemporal = selectedCollaborator 
    ? temporalDataJson.collaboratorTemporal[selectedCollaborator as keyof typeof temporalDataJson.collaboratorTemporal]
    : null;

  // Get selected date data
  const selectedDateData = selectedCollabTemporal && selectedDate
    ? selectedCollabTemporal.dailyUsage.find(d => d.date === selectedDate)
    : null;

  // Calculate utilization for selected collaborator
  const selectedCollabUtilization = selectedCollab 
    ? ((selectedCollab.totalReconciliations / (selectedCollab.companiesAttended * 10)) * 100).toFixed(1)
    : 0;

  // Handle chart click to select date
  const handleChartClick = (data: any) => {
    setSelectedDate(data.date);
  };

  return (
    <div className="space-y-6">
      {/* Header with Back Button */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => setLocation("/collaborators")}
          className="flex items-center gap-2 px-4 py-2 text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          <span className="font-medium">Voltar</span>
        </button>
        <h1 className="text-3xl font-bold text-slate-900">Análise Detalhada por Colaborador</h1>
        <div className="w-24"></div>
      </div>

      {/* Collaborator Selector - Prominent */}
      <Card className="bg-gradient-to-r from-blue-50 to-slate-50 border-2 border-blue-300 shadow-lg">
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-slate-900">Selecione um Colaborador</CardTitle>
          <p className="text-sm text-slate-600 mt-1">Escolha um colaborador para visualizar análise completa</p>
        </CardHeader>
        <CardContent>
          <div className="relative">
            <select 
              value={selectedCollaborator || ""}
              onChange={(e) => {
                setSelectedCollaborator(e.target.value || null);
                setSelectedDate(null);
              }}
              className="w-full px-4 py-4 border-2 border-blue-300 rounded-lg bg-white text-slate-900 font-semibold text-lg focus:outline-none focus:ring-2 focus:ring-blue-500 appearance-none cursor-pointer"
            >
              <option value="">Escolha um colaborador...</option>
              {collaboratorsSorted.map(c => (
                <option key={c.id} value={c.name}>
                  {c.name} ({c.totalReconciliations} conciliações)
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-4 top-4 w-6 h-6 text-blue-500 pointer-events-none" />
          </div>
        </CardContent>
      </Card>

      {/* Individual Collaborator Analysis */}
      {selectedCollab && selectedCollabTemporal && (
        <>
          {/* Individual KPIs */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <KPICard
              title="Total de Conciliações"
              value={selectedCollab.totalReconciliations}
              subtitle={`${((selectedCollab.totalReconciliations / metrics.totalReconciliations) * 100).toFixed(1)}% do total`}
            />
            <KPICard
              title="Empresas Atendidas"
              value={selectedCollab.companiesAttended}
              subtitle={`de ${metrics.usedCompanies} utilizadas`}
            />
            <KPICard
              title="Dias Ativos"
              value={selectedCollabTemporal.totalDaysActive}
              subtitle={`${selectedCollabTemporal.firstUseDate} a ${selectedCollabTemporal.lastUseDate}`}
            />
            <KPICard
              title="Taxa de Utilização"
              value={`${selectedCollabUtilization}%`}
              subtitle="aproveitamento da carteira"
            />
          </div>

          {/* Temporal Usage Pattern - Chart */}
          <Card className="bg-white border-slate-200 shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-slate-900">Padrão Temporal de Uso</CardTitle>
              <p className="text-sm text-slate-600 mt-2">Evolução diária de conciliações - Clique em um ponto para ver detalhes</p>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={350}>
                <LineChart data={selectedCollabTemporal.dailyUsage} onClick={(state) => {
                  if (state && state.activeTooltipIndex !== undefined) {
                    const data = selectedCollabTemporal.dailyUsage[state.activeTooltipIndex];
                    if (data) {
                      handleChartClick(data);
                    }
                  }
                }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                  <YAxis />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#fff', border: '1px solid #3b82f6', borderRadius: '8px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}
                    formatter={(value) => [`${value} conciliações`, 'Operações']}
                    labelFormatter={(label) => `📅 ${label}`}
                    cursor={{ strokeDasharray: '3 3', stroke: '#3b82f6' }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="reconciliations" 
                    stroke="#3b82f6" 
                    strokeWidth={3}
                    dot={{ fill: '#3b82f6', r: 6 }}
                    activeDot={{ r: 8, fill: '#1e40af' }}
                    name="Conciliações"
                    isAnimationActive={true}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Selected Date Details - Interactive Panel */}
          {selectedDateData && (
            <Card className="bg-gradient-to-br from-blue-50 to-slate-50 border-2 border-blue-300 shadow-lg">
              <CardHeader className="bg-blue-600 text-white rounded-t-lg">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-5 h-5" />
                    <CardTitle className="text-lg font-semibold">{selectedDateData.date}</CardTitle>
                  </div>
                  <button
                    onClick={() => setSelectedDate(null)}
                    className="text-white hover:bg-blue-700 px-3 py-1 rounded text-sm font-medium transition-colors"
                  >
                    ✕ Fechar
                  </button>
                </div>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                  <div className="bg-white rounded-lg p-4 border border-blue-200">
                    <p className="text-sm text-slate-600 font-medium">Conciliações</p>
                    <p className="text-3xl font-bold text-blue-600 mt-1">{selectedDateData.reconciliations}</p>
                  </div>
                  <div className="bg-white rounded-lg p-4 border border-green-200">
                    <p className="text-sm text-slate-600 font-medium">Empresas Processadas</p>
                    <p className="text-3xl font-bold text-green-600 mt-1">{selectedDateData.companies.length}</p>
                  </div>
                  <div className="bg-white rounded-lg p-4 border border-purple-200">
                    <p className="text-sm text-slate-600 font-medium">Média por Empresa</p>
                    <p className="text-3xl font-bold text-purple-600 mt-1">
                      {(selectedDateData.reconciliations / selectedDateData.companies.length).toFixed(1)}
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  <p className="text-sm font-semibold text-slate-900 uppercase flex items-center gap-2">
                    <Building2 className="w-4 h-4" />
                    Empresas Conciliadas em {selectedDateData.date}
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {selectedDateData.companies.map((company, i) => (
                      <div 
                        key={i} 
                        className="bg-white border-l-4 border-blue-500 rounded p-3 hover:shadow-md transition-shadow"
                      >
                        <p className="text-sm font-medium text-slate-900 line-clamp-2">{company}</p>
                        <p className="text-xs text-slate-500 mt-1">✓ Conciliada</p>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Daily Usage Summary */}
          <Card className="bg-white border-slate-200 shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-slate-900">Resumo de Uso Diário</CardTitle>
              <p className="text-sm text-slate-600 mt-2">Detalhamento de cada dia de atividade</p>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {selectedCollabTemporal.dailyUsage.map((day, idx) => (
                  <div 
                    key={idx} 
                    onClick={() => setSelectedDate(day.date)}
                    className={`border rounded-lg p-4 cursor-pointer transition-all ${
                      selectedDate === day.date
                        ? 'bg-blue-50 border-blue-300 border-2'
                        : 'bg-white border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <p className="font-semibold text-slate-900">{day.date}</p>
                        <p className="text-sm text-slate-600">{day.reconciliations} conciliação(ões)</p>
                      </div>
                      <div className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm font-medium">
                        {day.companies.length} empresa(s)
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {day.companies.map((company, i) => (
                        <span key={i} className="bg-slate-100 text-slate-700 px-2 py-1 rounded text-xs line-clamp-1">
                          {company.length > 30 ? company.substring(0, 27) + '...' : company}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Detailed Collaborator Report */}
          <Card className="bg-white border-slate-200 shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-slate-900">Relatório Detalhado - {selectedCollab.name}</CardTitle>
              <p className="text-sm text-slate-600 mt-2">Informações completas de performance e atividade</p>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {/* Performance Metrics */}
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 mb-3 uppercase">Métricas de Performance</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
                      <p className="text-xs text-slate-600 font-medium uppercase">Conciliações por Dia</p>
                      <p className="text-2xl font-bold text-slate-900 mt-2">
                        {(selectedCollab.totalReconciliations / selectedCollabTemporal.totalDaysActive).toFixed(1)}
                      </p>
                    </div>
                    <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
                      <p className="text-xs text-slate-600 font-medium uppercase">Empresas por Dia</p>
                      <p className="text-2xl font-bold text-slate-900 mt-2">
                        {(selectedCollab.companiesAttended / selectedCollabTemporal.totalDaysActive).toFixed(1)}
                      </p>
                    </div>
                    <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
                      <p className="text-xs text-slate-600 font-medium uppercase">Participação no Total</p>
                      <p className="text-2xl font-bold text-slate-900 mt-2">
                        {((selectedCollab.totalReconciliations / metrics.totalReconciliations) * 100).toFixed(1)}%
                      </p>
                    </div>
                    <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
                      <p className="text-xs text-slate-600 font-medium uppercase">Tempo de Uso</p>
                      <p className="text-2xl font-bold text-slate-900 mt-2">{selectedCollab.usageHours}h</p>
                    </div>
                  </div>
                </div>

                {/* Banks Used */}
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 mb-3 uppercase">Bancos Utilizados</h3>
                  <div className="flex flex-wrap gap-2">
                    {selectedCollab.banks.map((bank, i) => (
                      <span key={i} className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm font-medium">
                        {bank}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Companies Attended */}
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 mb-3 uppercase">Empresas Atendidas</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {selectedCollab.companies.map((company, i) => (
                      <div key={i} className="bg-slate-50 border border-slate-200 rounded p-2">
                        <p className="text-sm text-slate-900">{company}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Activity Summary */}
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <p className="text-sm text-blue-900">
                    <strong>Resumo:</strong> {selectedCollab.name} realizou {selectedCollab.totalReconciliations} conciliações 
                    em {selectedCollabTemporal.totalDaysActive} dias, atendendo {selectedCollab.companiesAttended} empresas 
                    com {selectedCollab.banks.length} bancos diferentes. Participação de {((selectedCollab.totalReconciliations / metrics.totalReconciliations) * 100).toFixed(1)}% 
                    do volume total de conciliações da equipe.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </>
      )}

      {!selectedCollab && (
        <Card className="bg-slate-50 border border-dashed border-slate-300">
          <CardContent className="pt-12 pb-12 text-center">
            <Users className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-600 font-medium text-lg">Selecione um colaborador acima</p>
            <p className="text-sm text-slate-500 mt-2">Escolha um colaborador no seletor para visualizar análise completa</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
