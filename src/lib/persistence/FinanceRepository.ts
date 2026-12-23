import type { FinanceStore } from '../portfolio';

export interface FinanceRepository {
  getData(): Promise<FinanceStore>;
  saveData(data: FinanceStore): Promise<void>;
}
