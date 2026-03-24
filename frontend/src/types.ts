export type UserRole = "ADMIN" | "AGENT";

export interface User {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  role: UserRole;
  active: boolean;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface Customer {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  company: string | null;
  createdAt: string;
  updatedAt: string;
}

export type TicketStatus = "OPEN" | "IN_PROGRESS" | "CLOSED";
export type TicketPriority = "LOW" | "MEDIUM" | "HIGH";

export interface TicketUserSummary {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
}

export interface TicketCustomerSummary {
  id: number;
  name: string;
  email: string;
}

export interface TicketNote {
  id: number;
  content: string;
  author: TicketUserSummary;
  createdAt: string;
}

export interface Ticket {
  id: number;
  title: string;
  description: string;
  status: TicketStatus;
  priority: TicketPriority;
  customer: TicketCustomerSummary;
  assignee: TicketUserSummary | null;
  createdBy: TicketUserSummary;
  createdAt: string;
  updatedAt: string;
  notes: TicketNote[];
}

export interface DashboardSummary {
  totalTickets: number;
  ticketsByStatus: Record<string, number>;
  recentTickets: Ticket[];
}

export interface KnowledgeArticle {
  id: number;
  title: string;
  content: string;
  published: boolean;
  createdByUserId: number | null;
  createdAt: string;
  updatedAt: string;
}
