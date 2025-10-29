// Editable site settings + seed data (JS so it's easy to tweak)
// Structured for easy migration to Supabase

export const defaultSettings = {
  siteTitle: "MyPera",
  brandColor: "#006644",      // bottle green
  background: "#f8fafc",      // slate-50
  defaultCurrency: "PHP",
  defaultTimezone: "Asia/Manila",
};

export const settings = defaultSettings;

export const categories = [
  // Expense categories
  { name: "Food", iconName: "cake", bgColor: "bg-orange-500", textColor: "text-white", kind: "expense" },
  { name: "Shopping", iconName: "shopping-bag", bgColor: "bg-purple-500", textColor: "text-white", kind: "expense" },
  { name: "Entertainment", iconName: "film", bgColor: "bg-pink-500", textColor: "text-white", kind: "expense" },
  { name: "Travel", iconName: "airplane", bgColor: "bg-blue-500", textColor: "text-white", kind: "expense" },
  { name: "Home Rent", iconName: "home", bgColor: "bg-yellow-500", textColor: "text-white", kind: "expense" },
  { name: "Pet Groom", iconName: "heart", bgColor: "bg-cyan-500", textColor: "text-white", kind: "expense" },
  { name: "Recharge", iconName: "device-phone-mobile", bgColor: "bg-green-500", textColor: "text-white", kind: "expense" },
  // Income categories
  { name: "Salary", iconName: "banknotes", bgColor: "bg-emerald-500", textColor: "text-white", kind: "income" },
  { name: "Freelance", iconName: "briefcase", bgColor: "bg-indigo-500", textColor: "text-white", kind: "income" },
];

// User roles for authorization
export const userRoles = {
  ADMIN: 'admin',
  MODERATOR: 'moderator',
  PRO_USER: 'pro_user',
  USER: 'user'
};

// Password hashes (in production, use bcrypt. For demo, storing plain passwords with proper structure)
// In Supabase, passwords are hashed by default
const getPassword = (plainPassword) => plainPassword; // For mock only - Supabase handles hashing

// Book member roles for access control
export const bookMemberRoles = {
  OWNER: 'owner',
  ADMIN: 'admin',
  EDITOR: 'editor',
  VIEWER: 'viewer'
};

// Book member status
export const bookMemberStatus = {
  ACTIVE: 'active',
  INVITED: 'invited'
};

export const seed = {
  users: [
    { 
      id: "u1", 
      name: "John Doe", 
      email: "john@example.com", 
      password: getPassword("password123"),
      role: userRoles.ADMIN,
      emailVerified: true,
      createdAt: new Date().toISOString(),
      lastLoginAt: null
    },
    { 
      id: "u2", 
      name: "Jane Moderator", 
      email: "moderator@example.com", 
      password: getPassword("password123"),
      role: userRoles.MODERATOR,
      emailVerified: true,
      createdAt: new Date().toISOString(),
      lastLoginAt: null
    },
    { 
      id: "u3", 
      name: "Pro User", 
      email: "pro@example.com", 
      password: getPassword("password123"),
      role: userRoles.PRO_USER,
      emailVerified: true,
      createdAt: new Date().toISOString(),
      lastLoginAt: null
    },
    { 
      id: "u4", 
      name: "Regular User", 
      email: "user@example.com", 
      password: getPassword("password123"),
      role: userRoles.USER,
      emailVerified: false,
      createdAt: new Date().toISOString(),
      lastLoginAt: null
    }
  ],
  books: [
    {
      id: "b1",
      name: "Personal",
      type: "personal",
      currency: "PHP",
      timezone: "Asia/Manila",
      createdBy: "u1",
      createdAt: new Date().toISOString(),
      archivedAt: null,
    }
  ],
  bookMembers: [
    { 
      bookId: "b1", 
      userId: "u1", 
      role: bookMemberRoles.OWNER, 
      status: bookMemberStatus.ACTIVE,
      createdAt: new Date().toISOString() 
    }
  ],
  transactions: [
    { id: "t1", type: "expense", category: "Food", amount: 45, date: "2025-04-15", bookId: "b1", createdAt: "2025-04-15T08:00:00.000Z", createdBy: "u1" },
    { id: "t2", type: "expense", category: "Shopping", amount: 280, date: "2025-04-15", bookId: "b1", createdAt: "2025-04-15T08:00:00.000Z", createdBy: "u1" },
    { id: "t3", type: "expense", category: "Entertainment", amount: 60, date: "2025-04-14", bookId: "b1", createdAt: "2025-04-14T08:00:00.000Z", createdBy: "u1" },
    { id: "t4", type: "expense", category: "Travel", amount: 250, date: "2025-04-14", bookId: "b1", createdAt: "2025-04-14T08:00:00.000Z", createdBy: "u1" },
    { id: "t5", type: "income", category: "Salary", amount: 2500, date: "2025-04-10", bookId: "b1", createdAt: "2025-04-10T08:00:00.000Z", createdBy: "u1" },
    { id: "t6", type: "income", category: "Freelance", amount: 500, date: "2025-04-11", bookId: "b1", createdAt: "2025-04-11T08:00:00.000Z", createdBy: "u1" },
    { id: "t7", type: "expense", category: "Home Rent", amount: 350, date: "2025-04-20", bookId: "b1", createdAt: "2025-04-20T08:00:00.000Z", createdBy: "u1" },
    { id: "t8", type: "expense", category: "Pet Groom", amount: 50, date: "2025-04-20", bookId: "b1", createdAt: "2025-04-20T08:00:00.000Z", createdBy: "u1" },
    { id: "t9", type: "expense", category: "Recharge", amount: 100, date: "2025-04-21", bookId: "b1", createdAt: "2025-04-21T08:00:00.000Z", createdBy: "u1" }
  ]
};
