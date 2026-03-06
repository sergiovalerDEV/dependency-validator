export interface ScoringRule {
  rule: string;
  deduction: number;
  description: string;
}

export const SCORING_RULES: Record<string, ScoringRule> = {
  'non-existent-package': {
    rule: 'non-existent-package',
    deduction: 10,
    description: 'Package not found on registry',
  },
  'non-existent-version': {
    rule: 'non-existent-version',
    deduction: 10,
    description: 'Version not found on registry',
  },
  'git-dependency': {
    rule: 'git-dependency',
    deduction: 5,
    description: 'Dependency installed from git',
  },
  'file-dependency': {
    rule: 'file-dependency',
    deduction: 5,
    description: 'Dependency installed from local file',
  },
  'custom-registry': {
    rule: 'custom-registry',
    deduction: 3,
    description: 'Dependency from custom registry',
  },
};
