import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { KPICard } from "@/components/KPICard";
import { useState } from "react";
import { 
  BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from "recharts";
import { collaboratorsData, calculateMetrics } from "@/lib/mockData";
import temporalDataJson from "@/lib/temporalData.json";
import { Users, Clock, TrendingUp, ChevronDown, Calendar, Building2, Eye, ArrowUp, ArrowDown } from "lucide-react";
import { useLocation } from "wouter";
import monthlyComparison from "@/lib/monthlyComparison.json";

export default function CollaboratorsTab() {
  const [, setLocation] = useLocation();
  const [selectedMonth, setSelectedMonth] = useState(monthlyComparison.currentMonth);
  const metrics = calculateMetrics();
  const [selectedCollaborator, setSelectedCollaborator] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  
  const currentMonthData = monthlyComparison.months.find(m => m.id === selectedMonth);
  const currentMonthIndex = monthlyComparison.months.findIndex(m => m.id === selectedMonth);
  const previousMonthData = currentMonthIndex > 0 ? monthlyComparison.months[currentMonthIndex - 1] : null;
  
  // Calculate variations for collaborators
  const collaboratorActiveChange = previousMonthData && currentMonthData
    ? currentMonthData.collaborators.active - previousMonthData.collaborators.active
    : 0;
  
  const collaboratorActiveChangePercent = previousMonthData && currentMonthData
    ? ((collaboratorActiveChange / previousMonthData.collaborators.active) * 100).toFixed(1)
    : 0;
  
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

  // Prepare comparison data for collaborators
  const collaboratorComparisonData = previousMonthData && currentMonthData ? [
    {
      month: 'Mês Anterior',
      active: previousMonthData.collaborators.active,
      inactive: previousMonthData.collaborators.inactive,
    },
    {
      month: 'Mês Atual',
      active: currentMonthData.collaborators.active,
      inactive: currentMonthData.collaborators.inactive,
    }
  ] : [];

  // Handle chart click to select date
  const handleChartClick = (data: any) => {
    setSelectedDate(data.date);
  };

  return (
    <div className="space-y-6">
      {/* Month Selector */}
      <Card className="bg-gradient-to-r from-blue-50 to-slate-50 border-slate-200 shadow-sm">
        <CardContent className="pt-6">
          <div className="flex items-center gap-4">
            <Calendar className="w-5 h-5 text-blue-600" />
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="px-4 py-2 border border-slate-300 rounded-lg bg-white text-slate-900 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {monthlyComparison.months.map(month => (
                <option key={month.id} value={month.id}>{month.label}</option>
              ))}
            </select>
            <span className="text-sm text-slate-600 ml-auto">
              Mês selecionado: <strong>{currentMonthData?.label}</strong>
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Top KPIs - Global Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard
          title="Total de Colaboradores"
          value={metrics.totalCollaborators}
          icon={<Users className="w-8 h-8" />}
        />
        <KPICard
          title="Colaboradores Ativos"
          value={currentMonthData?.collaborators.active || metrics.activeCollaborators}
          subtitle={`${((currentMonthData?.collaborators.active || metrics.activeCollaborators) / metrics.totalCollaborators * 100).toFixed(0)}% da equipe`}
          trend={collaboratorActiveChange > 0 ? "up" : collaboratorActiveChange < 0 ? "down" : "neutral"}
          trendValue={collaboratorActiveChange !== 0 ? `${collaboratorActiveChange > 0 ? '+' : ''}${collaboratorActiveChange} (${collaboratorActiveChangePercent}%)` : "Sem variação"}
        />
        <KPICard
          title="Média de Conciliações"
          value={currentMonthData?.collaborators.totalReconciliations ? Math.round(currentMonthData.collaborators.totalReconciliations / currentMonthData.collaborators.active) : metrics.avgReconciliationsPerCollaborator}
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

      {/* Comparison Chart - Collaborators Active vs Inactive */}
      {collaboratorComparisonData.length > 0 && (
        <Card className="bg-white border-slate-200 shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-slate-900">Comparativo: Colaboradores Ativos vs Inativos</CardTitle>
            <p className="text-sm text-slate-600 mt-2">Evolução entre mês anterior e mês atual</p>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={350}>
              <BarChart data={collaboratorComparisonData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#fff', border: '1px solid #3b82f6', borderRadius: '8px' }}
                  formatter={(value) => [value, '']}
                />
                <Bar dataKey="active" fill="#10b981" name="Ativos" radius={[8, 8, 0, 0]} />
                <Bar dataKey="inactive" fill="#ef4444" name="Inativos" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
            
            {/* Variation Summary */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-600 font-medium">Colaboradores Ativos</p>
                    <p className="text-2xl font-bold text-green-700 mt-1">{currentMonthData?.collaborators.active}</p>
                  </div>
                  <div className={`flex items-center gap-1 ${collaboratorActiveChange > 0 ? 'text-green-600' : collaboratorActiveChange < 0 ? 'text-red-600' : 'text-slate-600'}`}>
                    {collaboratorActiveChange > 0 ? <ArrowUp className="w-5 h-5" /> : collaboratorActiveChange < 0 ? <ArrowDown className="w-5 h-5" /> : null}
                    <span className="font-semibold">{collaboratorActiveChange > 0 ? '+' : ''}{collaboratorActiveChange}</span>
                  </div>
                </div>
                <p className="text-xs text-slate-600 mt-2">vs. mês anterior: {previousMonthData?.collaborators.active}</p>
              </div>
              
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-600 font-medium">Colaboradores Inativos</p>
                    <p className="text-2xl font-bold text-red-700 mt-1">{currentMonthData?.collaborators.inactive}</p>
                  </div>
                  <div className={`flex items-center gap-1 ${-collaboratorActiveChange > 0 ? 'text-green-600' : -collaboratorActiveChange < 0 ? 'text-red-600' : 'text-slate-600'}`}>
                    {-collaboratorActiveChange > 0 ? <ArrowDown className="w-5 h-5" /> : -collaboratorActiveChange < 0 ? <ArrowUp className="w-5 h-5" /> : null}
                    <span className="font-semibold">{-collaboratorActiveChange > 0 ? '' : '+'}{-collaboratorActiveChange}</span>
                  </div>
                </div>
                <p className="text-xs text-slate-600 mt-2">vs. mês anterior: {previousMonthData?.collaborators.inactive}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* General Overview - Collaborators Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Utilization Ranking Chart */}
        <Card className="bg-white border-slate-200 shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-slate-900">Ranking de Utilização</CardTitle>
            <p className="text-sm text-slate-600 mt-1">Percentual de aproveitamento da carteira</p>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={utilizationRanking.map(item => ({
                name: item.name.split(' ')[0],
                percentage: parseFloat(item.percentage as string),
              }))}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} tick={{ fontSize: 12 }} />
                <YAxis />
                <Tooltip formatter={(value) => `${typeof value === 'number' ? value.toFixed(1) : value}%`} />
                <Bar dataKey="percentage" fill="#8b5cf6" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Tempo de Uso */}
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
    </div>
  );
}
