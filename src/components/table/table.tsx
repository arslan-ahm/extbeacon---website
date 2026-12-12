import type { ReactNode } from 'react';
import styles from './table.module.css';

interface ChildrenProps {
  children?: ReactNode;
}

export const Table = ({ children }: ChildrenProps) => (
  <table className={styles.table}>{children}</table>
);

export const TableRow = ({ children }: ChildrenProps) => (
  <tr className={styles.row}>{children}</tr>
);

export const TableHead = ({ children }: ChildrenProps) => (
  <thead className={styles.head}>{children}</thead>
);

export const TableBody = ({ children }: ChildrenProps) => (
  <tbody className={styles.body}>{children}</tbody>
);

export const TableHeadCell = ({ children }: ChildrenProps) => (
  <th className={styles.headCell}>{children}</th>
);

export const TableCell = ({ children }: ChildrenProps) => (
  <td className={styles.cell}>{children}</td>
);
