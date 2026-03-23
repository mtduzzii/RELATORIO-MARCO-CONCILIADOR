import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { KPICard } from "@/components/KPICard";
import { 
  BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from "recharts";
import { collaboratorsData, calculateMetrics } from "@/lib/mockData";
import temporalDataJson from "@/lib/temporalData.json";
import { Users, Clock, TrendingUp, ChevronDown, Calendar, Building2, Eye } from "lucide-react";
import { useLocation } from "wouter";

export default function CollaboratorsTab() {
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

  // Calculate utilization ranking for all
  const utilizationRanking = collaboratorsSorted.map(c => {
    const totalCompanies = c.companiesAttended;
    const utilizationPercentage = totalCompanies > 0 
      ? ((c.totalReconciliations / (totalCompanies * 10)) * 100).toFixed(1)
      : 0;
    
    return {
      name: c.name,
      attended: c.companiesAttended,
      utilized: c.totalReconciliations,
      percentage: utilizationPercentage,
    };
  });

  // Handle chart click to select date
  const handleChartClick = (data: any) => {
    setSelectedDate(data.date);
  };

  return (
    <div className="space-y-6">
      {/* Top KPIs - Global Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard
          title="Total de Colaboradores"
          value={metrics.totalCollaborators}
          icon={<Users className="w-8 h-8" />}
        />
        <KPICard
          title="Colaboradores Ativos"
          value={metrics.activeCollaborators}
          subtitle={`${((metrics.activeCollaborators / metrics.totalCollaborators) * 100).toFixed(0)}% da equipe`}
          trend="up"
          trendValue="Todos ativos"
        />
        <KPICard
          title="Média de Conciliações"
          value={metrics.avgReconciliationsPerCollaborator}
          subtitle="por colaborador"
          icon={<TrendingUp className="w-8 h-8" />}
        />
        <KPICard
          title="Tempo Médio Mensal"
          value={metrics.avgHoursPerCollaborator}
          subtitle="horas"
          icon={<Clock className="w-8 h-8" />}
        />
      </div>

      {/* General Overview - Collaborators Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Utilization Ranking Chart */}
        <Card className="bg-white border-slate-200 shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-slate-900">Ranking de Utilizacao</CardTitle>
            <p className="text-sm text-slate-600 mt-1">Percentual de aproveitamento da carteira</p>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={utilizationRanking.map(item => ({
                name: item.name.split(' ')[0],
                percentage: parseFloat(item.percentage as string),
              }))} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis type="number" domain={[0, 100]} />
                <YAxis dataKey="name" type="category" width={100} tick={{ fontSize: 12 }} />
                <Tooltip formatter={(value) => `${value}%`} />
                <Bar dataKey="percentage" fill="#8b5cf6" radius={[0, 8, 8, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Productivity Ranking */}
        <Card className="bg-white border-slate-200 shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-slate-900">Ranking de Produtividade</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={collaboratorsSorted.map(c => ({
                name: c.name.split(' ')[0],
                reconciliations: c.totalReconciliations,
                companies: c.companiesAttended,
              }))} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis type="number" />
                <YAxis dataKey="name" type="category" width={80} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="reconciliations" fill="#3b82f6" radius={[0, 8, 8, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Usage Hours */}
        <Card className="bg-white border-slate-200 shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-slate-900">Tempo de Uso Mensal</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={collaboratorsSorted.map(c => ({
                name: c.name.split(' ')[0],
                hours: c.usageHours,
              }))}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="hours" fill="#10b981" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Utilization Ranking Table - General */}
      <Card className="bg-white border-slate-200 shadow-sm">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-lg font-semibold text-slate-900">Ranking de Utilização</CardTitle>
              <p className="text-sm text-slate-600 mt-2">Comparativo entre empresas atendidas vs empresas utilizadas com percentual de aproveitamento</p>
            </div>
            <button
              onClick={() => setLocation("/collaborators")}
              className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors shadow-md"
            >
              <Eye className="w-5 h-5" />
              Ver Detalhado
            </button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold text-slate-700">Colaborador</th>
                  <th className="px-4 py-3 text-center font-semibold text-slate-700">Empresas Atendidas</th>
                  <th className="px-4 py-3 text-center font-semibold text-slate-700">Empresas Não Atendidas</th>
                  <th className="px-4 py-3 text-right font-semibold text-slate-700">Taxa de Utilização</th>
                </tr>
              </thead>
              <tbody>
                {utilizationRanking.map((item, idx) => (
                  <tr key={idx} className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50'}>
                    <td className="px-4 py-3 font-medium text-slate-900">{item.name}</td>
                    <td className="px-4 py-3 text-center text-slate-900">{item.attended}</td>
                    <td className="px-4 py-3 text-center text-slate-900 font-medium">{metrics.usedCompanies - item.attended}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <div className="w-20 bg-slate-200 rounded-full h-2">
                          <div 
                            className="bg-blue-500 h-2 rounded-full" 
                            style={{ width: `${Math.min(parseFloat(item.percentage as string), 100)}%` }}
                          />
                        </div>
                        <span className="text-slate-900 font-medium w-12 text-right">{item.percentage}%</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Detailed Collaborators Table - General */}
      <Card className="bg-white border-slate-200 shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-slate-900">Relatório Detalhado de Colaboradores</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold text-slate-700">Colaborador</th>
                  <th className="px-4 py-3 text-right font-semibold text-slate-700">Conciliações</th>
                  <th className="px-4 py-3 text-center font-semibold text-slate-700">Empresas</th>
                  <th className="px-4 py-3 text-right font-semibold text-slate-700">Horas/Mês</th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-700">Bancos</th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-700">Participação</th>
                </tr>
              </thead>
              <tbody>
                {collaboratorsSorted.map((collaborator, idx) => {
                  const participation = ((collaborator.totalReconciliations / metrics.totalReconciliations) * 100).toFixed(1);
                  return (
                    <tr key={collaborator.id} className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50'}>
                      <td className="px-4 py-3 font-medium text-slate-900">{collaborator.name}</td>
                      <td className="px-4 py-3 text-right text-slate-900">{collaborator.totalReconciliations.toLocaleString()}</td>
                      <td className="px-4 py-3 text-center text-slate-900">{collaborator.companiesAttended}</td>
                      <td className="px-4 py-3 text-right text-slate-900">{collaborator.usageHours}</td>
                      <td className="px-4 py-3 text-slate-600 text-xs">
                        <div className="flex flex-wrap gap-1">
                          {collaborator.banks.map((bank, i) => (
                            <span key={i} className="bg-blue-100 text-blue-700 px-2 py-1 rounded">
                              {bank.split(' ')[0]}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-24 bg-slate-200 rounded-full h-2">
                            <div 
                              className="bg-blue-500 h-2 rounded-full" 
                              style={{ width: `${participation}%` }}
                            />
                          </div>
                          <span className="text-slate-900 font-medium">{participation}%</span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Divider */}
      <div className="border-t-2 border-slate-300 my-8"></div>
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-slate-900">Análise Detalhada por Colaborador</h2>
        <p className="text-slate-600 mt-2">Selecione um colaborador abaixo para visualizar dados específicos</p>
      </div>

      {/* Collaborator Selector */}
      <Card className="bg-white border-slate-200 shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-slate-900">Selecione um Colaborador para Análise Detalhada</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="relative">
            <select 
              value={selectedCollaborator || ""}
              onChange={(e) => {
                setSelectedCollaborator(e.target.value || null);
                setSelectedDate(null);
              }}
              className="w-full px-4 py-3 border border-slate-300 rounded-lg bg-white text-slate-900 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 appearance-none cursor-pointer"
            >
              <option value="">Escolha um colaborador...</option>
              {collaboratorsSorted.map(c => (
                <option key={c.id} value={c.name}>
                  {c.name} ({c.totalReconciliations} conciliações)
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-4 top-3.5 w-5 h-5 text-slate-400 pointer-events-none" />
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


    </div>
  );
}
