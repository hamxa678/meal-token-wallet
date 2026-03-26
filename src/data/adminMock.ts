export interface AdminRestaurant {
  id: string;
  name: string;
  email: string;
  address: string;
  cuisine: string;
  vatNumber: string;
  status: "active" | "suspended" | "pending";
  subscriptionPlan: "free_trial" | "basic" | "premium";
  joinedDate: string;
  totalStudents: number;
  totalRevenue: number;
}

export interface AdminStudent {
  id: string;
  name: string;
  email: string;
  university: string;
  course: string;
  studentId: string;
  status: "active" | "suspended";
  joinedDate: string;
  totalSpent: number;
  currentRestaurant: string | null;
}

export interface AdminTransaction {
  id: string;
  type: "order" | "token_redemption" | "gift" | "credit_topup";
  studentName: string;
  restaurantName: string;
  amount: number;
  date: string;
  status: "completed" | "failed" | "pending";
}

export interface AdminCoupon {
  id: string;
  code: string;
  description: string;
  discountPercent: number;
  applicableTo: "all" | "specific";
  restaurantIds: string[];
  validFrom: string;
  validUntil: string;
  usageCount: number;
  maxUsage: number;
  status: "active" | "expired" | "disabled";
}

export const mockAdminRestaurants: AdminRestaurant[] = [
  { id: "r1", name: "Trattoria da Marco", email: "marco@trattoria.it", address: "Via Zamboni 33, Bologna", cuisine: "Italian", vatNumber: "IT12345678901", status: "active", subscriptionPlan: "premium", joinedDate: "Jan 15, 2026", totalStudents: 45, totalRevenue: 12500 },
  { id: "r2", name: "Kebab Palace", email: "info@kebabpalace.it", address: "Via Indipendenza 12, Bologna", cuisine: "Turkish", vatNumber: "IT98765432101", status: "active", subscriptionPlan: "basic", joinedDate: "Feb 1, 2026", totalStudents: 28, totalRevenue: 6800 },
  { id: "r3", name: "Sushi Mori", email: "contact@sushimori.it", address: "Via Rizzoli 8, Bologna", cuisine: "Japanese", vatNumber: "IT55566677788", status: "suspended", subscriptionPlan: "premium", joinedDate: "Dec 10, 2025", totalStudents: 52, totalRevenue: 18200 },
  { id: "r4", name: "La Piada Romagnola", email: "piada@romagnola.it", address: "Via Ugo Bassi 5, Bologna", cuisine: "Italian", vatNumber: "IT11122233344", status: "active", subscriptionPlan: "free_trial", joinedDate: "Mar 10, 2026", totalStudents: 12, totalRevenue: 1500 },
  { id: "r5", name: "Burger & Friends", email: "hello@burgerfriends.it", address: "Via Marconi 22, Bologna", cuisine: "American", vatNumber: "IT44455566677", status: "pending", subscriptionPlan: "basic", joinedDate: "Mar 20, 2026", totalStudents: 0, totalRevenue: 0 },
];

export const mockAdminStudents: AdminStudent[] = [
  { id: "s1", name: "Raj Patel", email: "raj.patel@studio.unibo.it", university: "Università di Bologna", course: "Computer Science", studentId: "MAT-2024-001", status: "active", joinedDate: "Jan 5, 2026", totalSpent: 87.5, currentRestaurant: "Trattoria da Marco" },
  { id: "s2", name: "Alessia Rossi", email: "alessia.rossi@studio.unibo.it", university: "Università di Bologna", course: "Economics", studentId: "MAT-2024-042", status: "active", joinedDate: "Jan 20, 2026", totalSpent: 62, currentRestaurant: "Trattoria da Marco" },
  { id: "s3", name: "Matteo Bianchi", email: "matteo.bianchi@studio.unibo.it", university: "Università di Bologna", course: "Engineering", studentId: "MAT-2024-078", status: "active", joinedDate: "Mar 1, 2026", totalSpent: 34, currentRestaurant: "Kebab Palace" },
  { id: "s4", name: "Sofia Greco", email: "sofia.greco@studenti.unipd.it", university: "Università di Padova", course: "Medicine", studentId: "MAT-2024-103", status: "suspended", joinedDate: "Mar 5, 2026", totalSpent: 95, currentRestaurant: null },
  { id: "s5", name: "Luca Moretti", email: "luca.moretti@studio.unibo.it", university: "Università di Bologna", course: "Architecture", studentId: "MAT-2024-155", status: "active", joinedDate: "Mar 12, 2026", totalSpent: 15, currentRestaurant: "La Piada Romagnola" },
];

export const mockAdminTransactions: AdminTransaction[] = [
  { id: "at1", type: "order", studentName: "Raj Patel", restaurantName: "Trattoria da Marco", amount: 9.5, date: "Today, 12:45", status: "completed" },
  { id: "at2", type: "token_redemption", studentName: "Alessia Rossi", restaurantName: "Trattoria da Marco", amount: 4.3, date: "Today, 11:10", status: "completed" },
  { id: "at3", type: "token_redemption", studentName: "Matteo Bianchi", restaurantName: "Kebab Palace", amount: 4.3, date: "Today, 11:30", status: "failed" },
  { id: "at4", type: "gift", studentName: "Raj Patel", restaurantName: "—", amount: 3, date: "Yesterday, 14:20", status: "completed" },
  { id: "at5", type: "credit_topup", studentName: "Sofia Greco", restaurantName: "Sushi Mori", amount: 20, date: "Yesterday, 10:00", status: "completed" },
  { id: "at6", type: "order", studentName: "Luca Moretti", restaurantName: "La Piada Romagnola", amount: 6.5, date: "Mar 22, 13:15", status: "completed" },
  { id: "at7", type: "token_redemption", studentName: "Raj Patel", restaurantName: "Trattoria da Marco", amount: 11.8, date: "Mar 21, 18:30", status: "failed" },
  { id: "at8", type: "order", studentName: "Alessia Rossi", restaurantName: "Kebab Palace", amount: 7, date: "Mar 21, 12:00", status: "completed" },
];

export const mockAdminCoupons: AdminCoupon[] = [
  { id: "c1", code: "NEWUSER", description: "100% off first month for new restaurants", discountPercent: 100, applicableTo: "all", restaurantIds: [], validFrom: "Jan 1, 2026", validUntil: "Dec 31, 2026", usageCount: 12, maxUsage: 500, status: "active" },
  { id: "c2", code: "SPRING25", description: "25% off premium subscription", discountPercent: 25, applicableTo: "all", restaurantIds: [], validFrom: "Mar 1, 2026", validUntil: "Apr 30, 2026", usageCount: 5, maxUsage: 100, status: "active" },
  { id: "c3", code: "PARTNER10", description: "10% off for partner restaurants", discountPercent: 10, applicableTo: "specific", restaurantIds: ["r1", "r2"], validFrom: "Feb 1, 2026", validUntil: "Feb 28, 2026", usageCount: 8, maxUsage: 50, status: "expired" },
];

export interface PlatformSettings {
  lunchTokenPrice: number;
  dinnerTokenPrice: number;
  platformFeePercent: number;
  announcement: string;
}

export const mockPlatformSettings: PlatformSettings = {
  lunchTokenPrice: 4.3,
  dinnerTokenPrice: 11.8,
  platformFeePercent: 5,
  announcement: "Welcome to the student meal platform! New restaurants can use code NEWUSER for a free first month.",
};
