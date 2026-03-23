import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { KPICard } from "@/components/KPICard";
import { 
  BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from "recharts";
import { collaboratorsData, calculateMetrics } from "@/lib/mockData";
import temporalDataJson from "@/lib/temporalData.json";
import { Users, Clock, Briefcase, TrendingUp, ChevronDown, Calendar, Building2 } from "lucide-react";

export default function CollaboratorsTab() {
  const metrics = calculateMetrics();
  const [selectedCollaborator, setSelectedCollaborator] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  
  // Prepare data for charts
  const collaboratorsSorted = [...collaboratorsData].sort((a, b) => b.totalReconciliations - a.totalReconciliations);

  const productivityData = collaboratorsSorted.map(c => ({
    name: c.name.split(' ')[0],
    reconciliations: c.totalReconciliations,
    companies: c.companiesAttended,
  }));

  const usageHoursData = collaboratorsSorted.map(c => ({
    name: c.name.split(' ')[0],
    hours: c.usageHours,
  }));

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

  // Calculate utilization ranking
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
      {/* Top KPIs */}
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

      {/* Collaborator Selector */}
      <Card className="bg-white border-slate-200 shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-slate-900">Análise Individual por Colaborador</CardTitle>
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
              <option value="">Selecione um colaborador para análise detalhada...</option>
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
              subtitle={`de ${selectedCollabTemporal.firstUseDate} a ${selectedCollabTemporal.lastUseDate}`}
            />
            <KPICard
              title="Bancos Utilizados"
              value={selectedCollab.banks.length}
              subtitle={selectedCollab.banks.slice(0, 2).join(", ")}
            />
          </div>

          {/* Temporal Usage Pattern - Chart */}
          <Card className="bg-white border-slate-200 shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-slate-900">Padrão Temporal de Uso - {selectedCollab.name}</CardTitle>
              <p className="text-sm text-slate-600 mt-2">Clique em um ponto do gráfico para ver as empresas conciliadas naquele dia</p>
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
              <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-sm text-blue-900">
                  <strong>💡 Dica:</strong> Passe o mouse sobre os pontos para ver detalhes. Clique em um ponto para visualizar as empresas conciliadas naquele dia.
                </p>
              </div>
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
                        className="bg-white border-l-4 border-blue-500 rounded p-3 hover:shadow-md transition-shadow cursor-pointer hover:bg-blue-50"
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

          {!selectedDateData && (
            <Card className="bg-slate-50 border border-dashed border-slate-300">
              <CardContent className="pt-6 text-center">
                <Calendar className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <p className="text-slate-600 font-medium">Selecione uma data no gráfico acima</p>
                <p className="text-sm text-slate-500 mt-1">Clique em um ponto da linha para visualizar as empresas conciliadas naquele dia</p>
              </CardContent>
            </Card>
          )}
        </>
      )}

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Productivity Ranking */}
        <Card className="bg-white border-slate-200 shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-slate-900">Ranking de Produtividade</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={productivityData} layout="vertical">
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
              <BarChart data={usageHoursData}>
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

      {/* Utilization Ranking Table */}
      <Card className="bg-white border-slate-200 shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-slate-900">Ranking de Utilização</CardTitle>
          <p className="text-sm text-slate-600 mt-2">Comparativo entre empresas atendidas vs empresas utilizadas com percentual de aproveitamento</p>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold text-slate-700">Colaborador</th>
                  <th className="px-4 py-3 text-center font-semibold text-slate-700">Empresas Atendidas</th>
                  <th className="px-4 py-3 text-center font-semibold text-slate-700">Conciliações</th>
                  <th className="px-4 py-3 text-right font-semibold text-slate-700">Taxa de Utilização</th>
                </tr>
              </thead>
              <tbody>
                {utilizationRanking.map((item, idx) => (
                  <tr key={idx} className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50'}>
                    <td className="px-4 py-3 font-medium text-slate-900">{item.name}</td>
                    <td className="px-4 py-3 text-center text-slate-900">{item.attended}</td>
                    <td className="px-4 py-3 text-center text-slate-900 font-medium">{item.utilized}</td>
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
          <div className="mt-4 p-4 bg-slate-50 rounded-lg border border-slate-200">
            <p className="text-xs text-slate-600">
              <strong>Nota:</strong> A taxa de utilização compara o volume de conciliações realizadas com o potencial de empresas atendidas. 
              Uma taxa alta indica boa produtividade e aproveitamento da carteira.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Detailed Collaborators Table */}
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
    </div>
  );
}
