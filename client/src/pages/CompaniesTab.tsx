import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { KPICard } from "@/components/KPICard";
import { 
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, 
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart as PieChartIcon
} from "recharts";
import { companiesData, calculateMetrics, timeSeriesEvolution, banksUsage } from "@/lib/mockData";
import { Building2, TrendingUp, Users } from "lucide-react";

export default function CompaniesTab() {
  const metrics = calculateMetrics();
  
  // Prepare data for charts
  const topCompanies = companiesData
    .filter(c => c.status === 'used')
    .sort((a, b) => b.reconciliations - a.reconciliations)
    .slice(0, 8);

  const coverageData = [
    { name: 'Utilizadas', value: metrics.usedCompanies, fill: '#3b82f6' },
    { name: 'Não Utilizadas', value: metrics.unusedCompanies, fill: '#e5e7eb' },
  ];

  const COLORS = ['#3b82f6', '#60a5fa', '#93c5fd', '#dbeafe', '#bfdbfe', '#7dd3fc', '#38bdf8', '#0ea5e9'];

  return (
    <div className="space-y-6">
      {/* Top KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard
          title="Total de Empresas"
          value={metrics.totalCompanies}
          icon={<Building2 className="w-8 h-8" />}
        />
        <KPICard
          title="Empresas Utilizadas"
          value={metrics.usedCompanies}
          subtitle={`${metrics.coverage}% de cobertura`}
          trend="up"
          trendValue="+2 este mês"
          icon={<TrendingUp className="w-8 h-8" />}
        />
        <KPICard
          title="Empresas Não Utilizadas"
          value={metrics.unusedCompanies}
          icon={<Users className="w-8 h-8" />}
        />
        <KPICard
          title="Volumetria Total"
          value={metrics.totalReconciliations.toLocaleString()}
          subtitle="conciliações"
          trend="up"
          trendValue="+15% vs mês anterior"
        />
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Coverage Pie Chart */}
        <Card className="bg-white border-slate-200 shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-slate-900">Cobertura da Carteira</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={coverageData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value, percent }) => `${name}: ${value} (${(percent * 100).toFixed(0)}%)`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {coverageData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Top Companies Bar Chart */}
        <Card className="bg-white border-slate-200 shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-slate-900">Top Empresas por Volumetria</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={topCompanies}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} tick={{ fontSize: 12 }} />
                <YAxis />
                <Tooltip />
                <Bar dataKey="reconciliations" fill="#3b82f6" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 gap-6">
        {/* Evolution Line Chart */}
        <Card className="bg-white border-slate-200 shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-slate-900">Evolução de Utilização (Março)</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={timeSeriesEvolution}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis />
                <Tooltip />
                <Line 
                  type="monotone" 
                  dataKey="value" 
                  stroke="#3b82f6" 
                  strokeWidth={2}
                  dot={false}
                  name="Conciliações"
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Table */}
      <Card className="bg-white border-slate-200 shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-slate-900">Relatório Detalhado de Empresas</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold text-slate-700">Empresa</th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-700">Status</th>
                  <th className="px-4 py-3 text-right font-semibold text-slate-700">Volumetria</th>
                  <th className="px-4 py-3 text-center font-semibold text-slate-700">Bancos</th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-700">Última Utilização</th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-700">Responsável</th>
                </tr>
              </thead>
              <tbody>
                {companiesData.map((company, idx) => (
                  <tr key={company.id} className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50'}>
                    <td className="px-4 py-3 font-medium text-slate-900">{company.name}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-block px-2 py-1 rounded text-xs font-medium ${
                        company.status === 'used' 
                          ? 'bg-green-100 text-green-700' 
                          : 'bg-slate-100 text-slate-600'
                      }`}>
                        {company.status === 'used' ? 'Utilizada' : 'Não Utilizada'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right text-slate-900 font-medium">{company.reconciliations.toLocaleString()}</td>
                    <td className="px-4 py-3 text-center text-slate-900">{company.banks}</td>
                    <td className="px-4 py-3 text-slate-600">{company.lastUsed}</td>
                    <td className="px-4 py-3 text-slate-600">{company.responsible}</td>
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
