import { useState } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { KPICard } from "@/components/KPICard";
import { 
  LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from "recharts";
import { collaboratorsData, calculateMetrics } from "@/lib/mockData";
import temporalDataJson from "@/lib/temporalData.json";
import { ArrowLeft, Calendar, Building2, ChevronLeft, ChevronRight } from "lucide-react";

export default function CollaboratorDetail() {
  const [, setLocation] = useLocation();
  const metrics = calculateMetrics();
  const [currentCollabIndex, setCurrentCollabIndex] = useState(0);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  
  // Prepare data for charts
  const collaboratorsSorted = [...collaboratorsData].sort((a, b) => b.totalReconciliations - a.totalReconciliations);

  // Get current collaborator
  const currentCollab = collaboratorsSorted[currentCollabIndex];
  const currentCollabTemporal = temporalDataJson.collaboratorTemporal[currentCollab.name as keyof typeof temporalDataJson.collaboratorTemporal];

  // Get selected date data
  const selectedDateData = currentCollabTemporal && selectedDate
    ? currentCollabTemporal.dailyUsage.find(d => d.date === selectedDate)
    : null;

  // Calculate utilization for current collaborator
  const currentCollabUtilization = currentCollab 
    ? ((currentCollab.totalReconciliations / (currentCollab.companiesAttended * 10)) * 100).toFixed(1)
    : 0;

  // Navigation functions
  const goToPrevious = () => {
    setCurrentCollabIndex((prev) => (prev === 0 ? collaboratorsSorted.length - 1 : prev - 1));
    setSelectedDate(null);
  };

  const goToNext = () => {
    setCurrentCollabIndex((prev) => (prev === collaboratorsSorted.length - 1 ? 0 : prev + 1));
    setSelectedDate(null);
  };

  const goToCollaborator = (index: number) => {
    setCurrentCollabIndex(index);
    setSelectedDate(null);
  };

  // Handle chart click to select date
  const handleChartClick = (data: any) => {
    setSelectedDate(data.date);
  };

  return (
    <div className="space-y-6">
      {/* Header with Back Button */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => setLocation("/")}
          className="flex items-center gap-2 px-4 py-2 text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          <span className="font-medium">Voltar</span>
        </button>
        <h1 className="text-3xl font-bold text-slate-900">Análise Detalhada por Colaborador</h1>
        <div className="w-24"></div>
      </div>

      {/* Collaborator Navigation - Card/Tab Style */}
      <Card className="bg-white border-slate-200 shadow-sm">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between gap-4">
            <button
              onClick={goToPrevious}
              className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
              aria-label="Colaborador anterior"
            >
              <ChevronLeft className="w-6 h-6 text-slate-600" />
            </button>

            {/* Tabs */}
            <div className="flex-1 overflow-x-auto">
              <div className="flex gap-2 pb-2">
                {collaboratorsSorted.map((collab, idx) => (
                  <button
                    key={collab.id}
                    onClick={() => goToCollaborator(idx)}
                    className={`px-4 py-3 rounded-lg font-medium whitespace-nowrap transition-all ${
                      idx === currentCollabIndex
                        ? 'bg-blue-600 text-white shadow-lg'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {collab.name.split(' ')[0]}
                    <span className="text-xs ml-1">({collab.totalReconciliations})</span>
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={goToNext}
              className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
              aria-label="Próximo colaborador"
            >
              <ChevronRight className="w-6 h-6 text-slate-600" />
            </button>
          </div>

          {/* Indicator */}
          <div className="mt-4 text-center text-sm text-slate-600">
            {currentCollabIndex + 1} de {collaboratorsSorted.length}
          </div>
        </CardContent>
      </Card>

      {/* Individual Collaborator Analysis */}
      {currentCollab && currentCollabTemporal && (
        <>
          {/* Individual KPIs */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <KPICard
              title="Total de Conciliações"
              value={currentCollab.totalReconciliations}
              subtitle={`${((currentCollab.totalReconciliations / metrics.totalReconciliations) * 100).toFixed(1)}% do total`}
            />
            <KPICard
              title="Empresas Atendidas"
              value={currentCollab.companiesAttended}
              subtitle={`de ${metrics.usedCompanies} utilizadas`}
            />
            <KPICard
              title="Dias Ativos"
              value={currentCollabTemporal.totalDaysActive}
              subtitle={`${currentCollabTemporal.firstUseDate} a ${currentCollabTemporal.lastUseDate}`}
            />
            <KPICard
              title="Taxa de Utilização"
              value={`${currentCollabUtilization}%`}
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
                <LineChart data={currentCollabTemporal.dailyUsage} onClick={(state) => {
                  if (state && state.activeTooltipIndex !== undefined) {
                    const data = currentCollabTemporal.dailyUsage[state.activeTooltipIndex];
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

          {/* Detailed Collaborator Report */}
          <Card className="bg-white border-slate-200 shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-slate-900">Relatório Detalhado - {currentCollab.name}</CardTitle>
              <p className="text-sm text-slate-600 mt-2">Informações completas de performance e atividade</p>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {/* Performance Metrics */}
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 mb-3 uppercase">Métricas de Performance</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
                      <p className="text-xs text-slate-600 font-medium uppercase">Participação no Total</p>
                      <p className="text-2xl font-bold text-slate-900 mt-2">
                        {((currentCollab.totalReconciliations / metrics.totalReconciliations) * 100).toFixed(1)}%
                      </p>
                    </div>
                    <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
                      <p className="text-xs text-slate-600 font-medium uppercase">Tempo de Uso</p>
                      <p className="text-2xl font-bold text-slate-900 mt-2">{currentCollab.usageHours}h</p>
                    </div>
                  </div>
                </div>

                {/* Banks Used */}
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 mb-3 uppercase">Bancos Utilizados</h3>
                  <div className="flex flex-wrap gap-2">
                    {currentCollab.banks.map((bank, i) => (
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
                    {currentCollab.companies.map((company, i) => (
                      <div key={i} className="bg-slate-50 border border-slate-200 rounded p-2">
                        <p className="text-sm text-slate-900">{company}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Companies Used vs Not Used */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Used Companies */}
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900 mb-3 uppercase flex items-center gap-2">
                      <span className="w-3 h-3 bg-green-500 rounded-full"></span>
                      Empresas Utilizadas no Período
                    </h3>
                    <div className="space-y-2 max-h-96 overflow-y-auto">
                      {currentCollab.companies.length > 0 ? (
                        currentCollab.companies.map((company, i) => (
                          <div key={i} className="bg-green-50 border-l-4 border-green-500 rounded p-3">
                            <p className="text-sm font-medium text-slate-900">{company}</p>
                            <p className="text-xs text-green-700 mt-1">✓ Utilizada</p>
                          </div>
                        ))
                      ) : (
                        <p className="text-sm text-slate-500 italic">Nenhuma empresa utilizada</p>
                      )}
                    </div>
                  </div>

                  {/* Not Used Companies */}
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900 mb-3 uppercase flex items-center gap-2">
                      <span className="w-3 h-3 bg-red-500 rounded-full"></span>
                      Empresas Não Utilizadas no Período
                    </h3>
                    <div className="space-y-2 max-h-96 overflow-y-auto">
                      {collaboratorsData.find(c => c.name === currentCollab.name)?.companies.length === currentCollab.companies.length ? (
                        <p className="text-sm text-slate-500 italic">Todas as empresas foram utilizadas</p>
                      ) : (
                        collaboratorsData
                          .find(c => c.name === currentCollab.name)
                          ?.companies.filter(c => !currentCollab.companies.includes(c))
                          .map((company, i) => (
                            <div key={i} className="bg-red-50 border-l-4 border-red-500 rounded p-3">
                              <p className="text-sm font-medium text-slate-900">{company}</p>
                              <p className="text-xs text-red-700 mt-1">✗ Não utilizada</p>
                            </div>
                          ))
                      )}
                    </div>
                  </div>
                </div>

                {/* Activity Summary */}
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <p className="text-sm text-blue-900">
                    <strong>Resumo:</strong> {currentCollab.name} realizou {currentCollab.totalReconciliations} conciliações 
                    em {currentCollabTemporal.totalDaysActive} dias, atendendo {currentCollab.companiesAttended} empresas 
                    com {currentCollab.banks.length} bancos diferentes. Participação de {((currentCollab.totalReconciliations / metrics.totalReconciliations) * 100).toFixed(1)}% 
                    do volume total de conciliações da equipe.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
