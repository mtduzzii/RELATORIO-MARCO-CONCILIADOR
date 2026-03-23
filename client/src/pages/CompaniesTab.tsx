import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { KPICard } from "@/components/KPICard";
import { useState } from "react";
import { 
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, 
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from "recharts";
import { companiesData, calculateMetrics, timeSeriesEvolution, banksUsage } from "@/lib/mockData";
import { Building2, TrendingUp, Users, Calendar, ArrowUp, ArrowDown } from "lucide-react";
import monthlyComparison from "@/lib/monthlyComparison.json";

export default function CompaniesTab() {
  const [selectedMonth, setSelectedMonth] = useState(monthlyComparison.currentMonth);
  const metrics = calculateMetrics();
  
  const currentMonthData = monthlyComparison.months.find(m => m.id === selectedMonth);
  const currentMonthIndex = monthlyComparison.months.findIndex(m => m.id === selectedMonth);
  const previousMonthData = currentMonthIndex > 0 ? monthlyComparison.months[currentMonthIndex - 1] : null;
  
  // Calculate variations
  const companyUtilizationChange = previousMonthData && currentMonthData
    ? currentMonthData.companies.utilized - previousMonthData.companies.utilized
    : 0;
  
  const companyUtilizationChangePercent = previousMonthData && currentMonthData
    ? ((companyUtilizationChange / previousMonthData.companies.utilized) * 100).toFixed(1)
    : 0;

  // Prepare data for charts
  const topCompanies = companiesData
    .filter(c => c.status === 'used')
    .sort((a, b) => b.reconciliations - a.reconciliations)
    .slice(0, 8);

  const coverageData = [
    { name: 'Utilizadas', value: metrics.usedCompanies, fill: '#3b82f6' },
    { name: 'Não Utilizadas', value: metrics.unusedCompanies, fill: '#e5e7eb' },
  ];

  // Prepare comparison data
  const comparisonData = previousMonthData && currentMonthData ? [
    {
      month: 'Mês Anterior',
      utilized: previousMonthData.companies.utilized,
      notUtilized: previousMonthData.companies.notUtilized,
    },
    {
      month: 'Mês Atual',
      utilized: currentMonthData.companies.utilized,
      notUtilized: currentMonthData.companies.notUtilized,
    }
  ] : [];

  const COLORS = ['#3b82f6', '#60a5fa', '#93c5fd', '#dbeafe', '#bfdbfe', '#7dd3fc', '#38bdf8', '#0ea5e9'];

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

      {/* Top KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard
          title="Total de Empresas"
          value={metrics.totalCompanies}
          icon={<Building2 className="w-8 h-8" />}
        />
        <KPICard
          title="Empresas Utilizadas"
          value={currentMonthData?.companies.utilized || metrics.usedCompanies}
          subtitle={`${((currentMonthData?.companies.utilized || metrics.usedCompanies) / metrics.totalCompanies * 100).toFixed(0)}% de cobertura`}
          trend={companyUtilizationChange > 0 ? "up" : companyUtilizationChange < 0 ? "down" : "neutral"}
          trendValue={companyUtilizationChange !== 0 ? `${companyUtilizationChange > 0 ? '+' : ''}${companyUtilizationChange} (${companyUtilizationChangePercent}%)` : "Sem variação"}
          icon={<TrendingUp className="w-8 h-8" />}
        />
        <KPICard
          title="Empresas Não Utilizadas"
          value={currentMonthData?.companies.notUtilized || metrics.unusedCompanies}
          icon={<Users className="w-8 h-8" />}
        />
        <KPICard
          title="Volumetria Total"
          value={currentMonthData?.companies.totalReconciliations.toLocaleString() || metrics.totalReconciliations.toLocaleString()}
          subtitle="conciliações"
          trend="up"
          trendValue={currentMonthData ? `+${currentMonthData.companies.totalReconciliations - (previousMonthData?.companies.totalReconciliations || 0)}` : ""}
        />
      </div>

      {/* Comparison Chart */}
      {comparisonData.length > 0 && (
        <Card className="bg-white border-slate-200 shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-slate-900">Comparativo: Empresas Utilizadas vs Não Utilizadas</CardTitle>
            <p className="text-sm text-slate-600 mt-2">Evolução entre mês anterior e mês atual</p>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={350}>
              <BarChart data={comparisonData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#fff', border: '1px solid #3b82f6', borderRadius: '8px' }}
                  formatter={(value) => [value, '']}
                />
                <Legend />
                <Bar dataKey="utilized" fill="#10b981" name="Utilizadas" radius={[8, 8, 0, 0]} />
                <Bar dataKey="notUtilized" fill="#ef4444" name="Não Utilizadas" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
            
            {/* Variation Summary */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-600 font-medium">Empresas Utilizadas</p>
                    <p className="text-2xl font-bold text-green-700 mt-1">{currentMonthData?.companies.utilized}</p>
                  </div>
                  <div className={`flex items-center gap-1 ${companyUtilizationChange > 0 ? 'text-green-600' : companyUtilizationChange < 0 ? 'text-red-600' : 'text-slate-600'}`}>
                    {companyUtilizationChange > 0 ? <ArrowUp className="w-5 h-5" /> : companyUtilizationChange < 0 ? <ArrowDown className="w-5 h-5" /> : null}
                    <span className="font-semibold">{companyUtilizationChange > 0 ? '+' : ''}{companyUtilizationChange}</span>
                  </div>
                </div>
                <p className="text-xs text-slate-600 mt-2">vs. mês anterior: {previousMonthData?.companies.utilized}</p>
              </div>
              
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-600 font-medium">Empresas Não Utilizadas</p>
                    <p className="text-2xl font-bold text-red-700 mt-1">{currentMonthData?.companies.notUtilized}</p>
                  </div>
                  <div className={`flex items-center gap-1 ${-companyUtilizationChange > 0 ? 'text-green-600' : -companyUtilizationChange < 0 ? 'text-red-600' : 'text-slate-600'}`}>
                    {-companyUtilizationChange > 0 ? <ArrowDown className="w-5 h-5" /> : -companyUtilizationChange < 0 ? <ArrowUp className="w-5 h-5" /> : null}
                    <span className="font-semibold">{-companyUtilizationChange > 0 ? '' : '+'}{-companyUtilizationChange}</span>
                  </div>
                </div>
                <p className="text-xs text-slate-600 mt-2">vs. mês anterior: {previousMonthData?.companies.notUtilized}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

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
