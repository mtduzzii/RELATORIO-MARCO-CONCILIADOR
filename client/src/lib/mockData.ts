// Dados reais importados do arquivo JSON processado
import realDataJson from './realData.json';

export interface Company {
  id: string;
  name: string;
  reconciliations: number;
  lastUsed: string;
  status: string;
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

// Importar dados reais
export const companiesData: Company[] = realDataJson.companies as Company[];
export const collaboratorsData: Collaborator[] = realDataJson.collaborators as Collaborator[];
export const timeSeriesEvolution: TimeSeriesData[] = realDataJson.timeSeries;
export const banksUsage = realDataJson.banks;

// Calculate aggregated metrics from real data
export const calculateMetrics = () => {
  const metrics = realDataJson.metrics;
  
  return {
    totalCompanies: metrics.totalCompanies,
    usedCompanies: metrics.usedCompanies,
    unusedCompanies: metrics.unusedCompanies,
    totalReconciliations: metrics.totalReconciliations,
    coverage: metrics.coverage.toString(),
    totalCollaborators: metrics.totalCollaborators,
    activeCollaborators: metrics.activeCollaborators,
    avgReconciliationsPerCollaborator: metrics.avgReconciliationsPerCollaborator,
    avgCompaniesPerCollaborator: metrics.avgCompaniesPerCollaborator,
    avgHoursPerCollaborator: (metrics.totalReconciliations / metrics.activeCollaborators / 10).toFixed(1),
  };
};
