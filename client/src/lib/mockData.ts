// Mock data for dashboard - simulating real operational metrics

export interface Company {
  id: string;
  name: string;
  reconciliations: number;
  lastUsed: string;
  status: 'used' | 'unused';
  banks: number;
  responsible: string;
}

export interface Collaborator {
  id: string;
  name: string;
  totalReconciliations: number;
  companiesAttended: number;
  usageHours: number;
  banks: string[];
  companies: string[];
}

export interface TimeSeriesData {
  date: string;
  value: number;
  company?: string;
}

// Companies data
export const companiesData: Company[] = [
  { id: '1', name: 'Empresa Alpha', reconciliations: 245, lastUsed: '2026-03-23', status: 'used', banks: 3, responsible: 'João Silva' },
  { id: '2', name: 'Empresa Beta', reconciliations: 189, lastUsed: '2026-03-22', status: 'used', banks: 2, responsible: 'Maria Santos' },
  { id: '3', name: 'Empresa Gamma', reconciliations: 156, lastUsed: '2026-03-21', status: 'used', banks: 4, responsible: 'João Silva' },
  { id: '4', name: 'Empresa Delta', reconciliations: 142, lastUsed: '2026-03-20', status: 'used', banks: 2, responsible: 'Carlos Oliveira' },
  { id: '5', name: 'Empresa Epsilon', reconciliations: 128, lastUsed: '2026-03-19', status: 'used', banks: 3, responsible: 'Ana Costa' },
  { id: '6', name: 'Empresa Zeta', reconciliations: 95, lastUsed: '2026-03-18', status: 'used', banks: 1, responsible: 'Maria Santos' },
  { id: '7', name: 'Empresa Eta', reconciliations: 78, lastUsed: '2026-03-17', status: 'used', banks: 2, responsible: 'Carlos Oliveira' },
  { id: '8', name: 'Empresa Theta', reconciliations: 0, lastUsed: 'Nunca', status: 'unused', banks: 0, responsible: 'Pendente' },
  { id: '9', name: 'Empresa Iota', reconciliations: 0, lastUsed: 'Nunca', status: 'unused', banks: 0, responsible: 'Pendente' },
  { id: '10', name: 'Empresa Kappa', reconciliations: 0, lastUsed: 'Nunca', status: 'unused', banks: 0, responsible: 'Pendente' },
];

// Collaborators data
export const collaboratorsData: Collaborator[] = [
  {
    id: '1',
    name: 'João Silva',
    totalReconciliations: 412,
    companiesAttended: 4,
    usageHours: 42,
    banks: ['Banco do Brasil', 'Caixa', 'Itaú'],
    companies: ['Empresa Alpha', 'Empresa Gamma', 'Empresa Beta', 'Empresa Iota'],
  },
  {
    id: '2',
    name: 'Maria Santos',
    totalReconciliations: 356,
    companiesAttended: 3,
    usageHours: 38,
    banks: ['Bradesco', 'Santander', 'Itaú'],
    companies: ['Empresa Beta', 'Empresa Zeta', 'Empresa Theta'],
  },
  {
    id: '3',
    name: 'Carlos Oliveira',
    totalReconciliations: 298,
    companiesAttended: 3,
    usageHours: 35,
    banks: ['Banco do Brasil', 'Bradesco'],
    companies: ['Empresa Delta', 'Empresa Eta', 'Empresa Kappa'],
  },
  {
    id: '4',
    name: 'Ana Costa',
    totalReconciliations: 128,
    companiesAttended: 1,
    usageHours: 15,
    banks: ['Itaú'],
    companies: ['Empresa Epsilon'],
  },
];

// Time series data for evolution charts
export const timeSeriesEvolution: TimeSeriesData[] = [
  { date: '2026-03-01', value: 450 },
  { date: '2026-03-02', value: 520 },
  { date: '2026-03-03', value: 480 },
  { date: '2026-03-04', value: 610 },
  { date: '2026-03-05', value: 580 },
  { date: '2026-03-06', value: 690 },
  { date: '2026-03-07', value: 720 },
  { date: '2026-03-08', value: 850 },
  { date: '2026-03-09', value: 920 },
  { date: '2026-03-10', value: 1050 },
  { date: '2026-03-11', value: 1120 },
  { date: '2026-03-12', value: 1280 },
  { date: '2026-03-13', value: 1350 },
  { date: '2026-03-14', value: 1420 },
  { date: '2026-03-15', value: 1380 },
  { date: '2026-03-16', value: 1520 },
  { date: '2026-03-17', value: 1650 },
  { date: '2026-03-18', value: 1620 },
  { date: '2026-03-19', value: 1728 },
  { date: '2026-03-20', value: 1870 },
  { date: '2026-03-21', value: 1956 },
  { date: '2026-03-22', value: 2145 },
  { date: '2026-03-23', value: 2189 },
];

// Company adoption evolution
export const adoptionEvolution = [
  { month: 'Jan', adopted: 3, total: 10 },
  { month: 'Fev', adopted: 5, total: 10 },
  { month: 'Mar', adopted: 7, total: 10 },
];

// Banks usage
export const banksUsage = [
  { name: 'Itaú', count: 6 },
  { name: 'Banco do Brasil', count: 5 },
  { name: 'Bradesco', count: 4 },
  { name: 'Caixa', count: 3 },
  { name: 'Santander', count: 2 },
];

// Calculate aggregated metrics
export const calculateMetrics = () => {
  const totalCompanies = companiesData.length;
  const usedCompanies = companiesData.filter(c => c.status === 'used').length;
  const unusedCompanies = totalCompanies - usedCompanies;
  const totalReconciliations = companiesData.reduce((sum, c) => sum + c.reconciliations, 0);
  const coverage = ((usedCompanies / totalCompanies) * 100).toFixed(1);
  
  const totalCollaborators = collaboratorsData.length;
  const activeCollaborators = collaboratorsData.filter(c => c.totalReconciliations > 0).length;
  const avgReconciliationsPerCollaborator = (totalReconciliations / activeCollaborators).toFixed(0);
  const avgCompaniesPerCollaborator = (usedCompanies / activeCollaborators).toFixed(1);
  const avgHoursPerCollaborator = (collaboratorsData.reduce((sum, c) => sum + c.usageHours, 0) / activeCollaborators).toFixed(1);

  return {
    totalCompanies,
    usedCompanies,
    unusedCompanies,
    totalReconciliations,
    coverage,
    totalCollaborators,
    activeCollaborators,
    avgReconciliationsPerCollaborator,
    avgCompaniesPerCollaborator,
    avgHoursPerCollaborator,
  };
};
