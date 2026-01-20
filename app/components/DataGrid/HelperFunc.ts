import { Row, SortState } from ".";

export const generateMockData = (count: number): Row[] => {
  return Array.from({ length: count }, (_, i) => ({
    id: `row-${i}`,
    firstName: `First${i}`,
    lastName: `Last${i}`,
    email: `user${i}@example.com`,
    age: 20 + (i % 50),
    salary: 30000 + (i % 100) * 1000,
    department: ["Engineering", "Sales", "Marketing", "HR"][i % 4],
    status: ["Active", "Inactive", "Pending"][i % 3],
    joinDate: new Date(2020 + (i % 5), i % 12, (i % 28) + 1)
      .toISOString()
      .split("T")[0],
  }));
};

export const sortData = (data: Row[], sorts: SortState[]): Row[] => {
  if (sorts.length === 0) return data;

  return [...data].sort((a, b) => {
    for (const sort of sorts) {
      const aVal = a[sort.columnId];
      const bVal = b[sort.columnId];

      if (aVal === bVal) continue;

      const modifier = sort.direction === "asc" ? 1 : -1;

      if (aVal == null) return modifier;
      if (bVal == null) return -modifier;

      if (typeof aVal === "number" && typeof bVal === "number") {
        return (aVal - bVal) * modifier;
      }

      return String(aVal).localeCompare(String(bVal)) * modifier;
    }
    return 0;
  });
};
