export interface StudentCard {
  studentId: string;
  studentName: string;
  university: string;
  creditBalance: number;
  tokenBalance: number;
  cardDepositedDate: string;
  status: "active" | "pending_swap";
}

export interface CardRequest {
  id: string;
  studentId: string;
  studentName: string;
  university: string;
  type: "new_card" | "swap_in" | "swap_out";
  fromRestaurant?: string;
  date: string;
  status: "pending" | "accepted" | "rejected";
}

export interface RestaurantOrder {
  id: string;
  studentName: string;
  items: { name: string; qty: number; price: number }[];
  total: number;
  splitWith?: string[];
  status: "new" | "preparing" | "ready" | "completed";
  time: string;
  paymentMethod: "credit" | "token";
  buddyDelivery?: {
    buddyName: string;
    verificationCode: string;
    verified: boolean;
    deliveryTip?: number;
  };
}

export interface TokenRedemption {
  id: string;
  studentName: string;
  tokenType: "lunch" | "dinner";
  amount: number;
  time: string;
  status: "success" | "failed";
  failureReason?: string;
}

export interface StudentReport {
  studentId: string;
  studentName: string;
  totalSpent: number;
  totalTokensRedeemed: number;
  totalOrders: number;
  lastVisit: string;
  creditBalance: number;
}

export const mockStudentCards: StudentCard[] = [
  { studentId: "MAT-2024-001", studentName: "Raj Patel", university: "Università di Bologna", creditBalance: 22.5, tokenBalance: 5, cardDepositedDate: "Feb 12, 2026", status: "active" },
  { studentId: "MAT-2024-042", studentName: "Alessia Rossi", university: "Università di Bologna", creditBalance: 15, tokenBalance: 10, cardDepositedDate: "Jan 20, 2026", status: "active" },
  { studentId: "MAT-2024-078", studentName: "Matteo Bianchi", university: "Università di Bologna", creditBalance: 8, tokenBalance: 5, cardDepositedDate: "Mar 1, 2026", status: "active" },
  { studentId: "MAT-2024-103", studentName: "Sofia Greco", university: "Università di Padova", creditBalance: 30, tokenBalance: 10, cardDepositedDate: "Mar 5, 2026", status: "pending_swap" },
];

export const mockCardRequests: CardRequest[] = [
  { id: "cr1", studentId: "MAT-2024-155", studentName: "Luca Moretti", university: "Università di Bologna", type: "new_card", date: "Today, 09:30", status: "pending" },
  { id: "cr2", studentId: "MAT-2024-103", studentName: "Sofia Greco", university: "Università di Padova", type: "swap_in", fromRestaurant: "Kebab Palace", date: "Today, 10:15", status: "pending" },
  { id: "cr3", studentId: "MAT-2024-042", studentName: "Alessia Rossi", university: "Università di Bologna", type: "swap_out", fromRestaurant: "Sushi Mori", date: "Yesterday", status: "pending" },
];

export const mockRestaurantOrders: RestaurantOrder[] = [
  { id: "ro1", studentName: "Raj Patel", items: [{ name: "Margherita Pizza", qty: 1, price: 4.5 }, { name: "Pasta Carbonara", qty: 1, price: 5 }], total: 9.5, status: "new", time: "12:45", paymentMethod: "credit" },
  { id: "ro2", studentName: "Alessia Rossi", items: [{ name: "Bruschetta", qty: 2, price: 3 }, { name: "Insalata Mista", qty: 1, price: 3 }], total: 9, splitWith: ["Matteo Bianchi"], status: "preparing", time: "12:30", paymentMethod: "credit" },
  { id: "ro3", studentName: "Matteo Bianchi", items: [{ name: "Penne Arrabbiata", qty: 1, price: 4 }], total: 4, status: "ready", time: "12:15", paymentMethod: "token" },
  { id: "ro4", studentName: "Sofia Greco", items: [{ name: "Tiramisu", qty: 1, price: 3.5 }, { name: "Pasta Carbonara", qty: 1, price: 5 }], total: 8.5, status: "completed", time: "11:50", paymentMethod: "credit" },
];

export const mockTokenRedemptions: TokenRedemption[] = [
  { id: "tr1", studentName: "Raj Patel", tokenType: "lunch", amount: 5, time: "Today, 11:05", status: "success" },
  { id: "tr2", studentName: "Alessia Rossi", tokenType: "lunch", amount: 5, time: "Today, 11:10", status: "success" },
  { id: "tr3", studentName: "Matteo Bianchi", tokenType: "lunch", amount: 5, time: "Today, 11:30", status: "failed", failureReason: "POS terminal offline — retry needed" },
  { id: "tr4", studentName: "Sofia Greco", tokenType: "dinner", amount: 5, time: "Yesterday, 18:15", status: "success" },
  { id: "tr5", studentName: "Raj Patel", tokenType: "dinner", amount: 5, time: "Yesterday, 18:30", status: "failed", failureReason: "Token window expired at 21:00 — attempted at 21:05" },
];

export const mockStudentReports: StudentReport[] = [
  { studentId: "MAT-2024-001", studentName: "Raj Patel", totalSpent: 87.5, totalTokensRedeemed: 45, totalOrders: 18, lastVisit: "Today", creditBalance: 22.5 },
  { studentId: "MAT-2024-042", studentName: "Alessia Rossi", totalSpent: 62, totalTokensRedeemed: 30, totalOrders: 12, lastVisit: "Today", creditBalance: 15 },
  { studentId: "MAT-2024-078", studentName: "Matteo Bianchi", totalSpent: 34, totalTokensRedeemed: 20, totalOrders: 8, lastVisit: "Yesterday", creditBalance: 8 },
  { studentId: "MAT-2024-103", studentName: "Sofia Greco", totalSpent: 95, totalTokensRedeemed: 50, totalOrders: 22, lastVisit: "Mar 21", creditBalance: 30 },
];
