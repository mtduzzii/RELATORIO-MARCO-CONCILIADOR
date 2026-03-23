import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { KPICard } from "@/components/KPICard";
import { 
  BarChart, Bar, LineChart, Line, ScatterChart, Scatter,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from "recharts";
import { collaboratorsData, calculateMetrics } from "@/lib/mockData";
import { Users, Clock, Briefcase, TrendingUp } from "lucide-react";

export default function CollaboratorsTab() {
  const metrics = calculateMetrics();
  
  // Prepare data for charts
  const collaboratorsSorted = [...collaboratorsData].sort((a, b) => b.totalReconciliations - a.totalReconciliations);

  const productivityData = collaboratorsSorted.map(c => ({
    name: c.name.split(' ')[0], // First name only for space
    reconciliations: c.totalReconciliations,
    companies: c.companiesAttended,
  }));

  const usageHoursData = collaboratorsSorted.map(c => ({
    name: c.name.split(' ')[0],
    hours: c.usageHours,
  }));

  const concentrationData = collaboratorsSorted.map((c, idx) => ({
    name: c.name.split(' ')[0],
    percentage: ((c.totalReconciliations / metrics.totalReconciliations) * 100).toFixed(1),
    cumulative: collaboratorsSorted.slice(0, idx + 1).reduce((sum, col) => sum + col.totalReconciliations, 0),
  }));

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

      {/* Detailed Table */}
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

      {/* Distribution Analysis */}
      <Card className="bg-white border-slate-200 shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-slate-900">Análise de Concentração (Pareto)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {concentrationData.map((item, idx) => {
              const cumulativePercentage = (
                collaboratorsSorted.slice(0, idx + 1).reduce((sum, c) => sum + c.totalReconciliations, 0) / 
                metrics.totalReconciliations * 100
              ).toFixed(1);
              return (
                <div key={idx} className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="font-medium text-slate-900">{item.name}</span>
                    <span className="text-sm text-slate-600">{item.percentage}% (Acumulado: {cumulativePercentage}%)</span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-2">
                    <div 
                      className="bg-blue-500 h-2 rounded-full" 
                      style={{ width: `${item.percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          <p className="text-xs text-slate-600 mt-4 pt-4 border-t border-slate-200">
            A análise de Pareto mostra como a volumetria de conciliações está distribuída entre os colaboradores. 
            Uma distribuição equilibrada indica boa cobertura operacional.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
