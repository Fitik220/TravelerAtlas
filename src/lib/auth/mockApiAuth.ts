export type AuthRole = "user" | "admin";

export type AuthUser = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  role: AuthRole;
  createdAt: string;
};

export type PublicAuthUser = Omit<AuthUser, "password">;

export type RegisterUserInput = {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
};

const USERS_API_URL = "https://696b8664624d7ddccaa171f5.mockapi.io/prj/exams/users";
const SESSION_KEY = "ta_auth_user_id";

function isAuthRole(value: unknown): value is AuthRole {
  return value === "user" || value === "admin";
}

function normalizeUser(value: unknown): AuthUser | null {
  if (!value || typeof value !== "object") {
    return null;
  }

  const record = value as Record<string, unknown>;
  const id = typeof record.id === "string" ? record.id : "";
  const firstName = typeof record.firstName === "string" ? record.firstName : "";
  const lastName = typeof record.lastName === "string" ? record.lastName : "";
  const email = typeof record.email === "string" ? record.email : "";
  const password = typeof record.password === "string" ? record.password : "";
  const role = isAuthRole(record.role) ? record.role : "user";
  const createdAt = typeof record.createdAt === "string" ? record.createdAt : "";

  if (!id || !email) {
    return null;
  }

  return {
    id,
    firstName,
    lastName,
    email,
    password,
    role,
    createdAt,
  };
}

function toPublicUser(user: AuthUser): PublicAuthUser {
  return {
    id: user.id,
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
  };
}

export function getStoredUserId() {
  if (typeof window === "undefined") {
    return null;
  }

  return window.localStorage.getItem(SESSION_KEY);
}

export function setStoredUserId(userId: string) {
  window.localStorage.setItem(SESSION_KEY, userId);
}

export function clearStoredUserId() {
  window.localStorage.removeItem(SESSION_KEY);
}

export async function getUsers(): Promise<AuthUser[]> {
  const response = await fetch(USERS_API_URL, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("Unable to load users.");
  }

  const data: unknown = await response.json();

  if (!Array.isArray(data)) {
    return [];
  }

  return data.map(normalizeUser).filter((user): user is AuthUser => user !== null);
}

export async function getUserById(userId: string): Promise<PublicAuthUser | null> {
  const response = await fetch(`${USERS_API_URL}/${userId}`, {
    cache: "no-store",
  });

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error("Unable to load current user.");
  }

  const user = normalizeUser(await response.json());
  return user ? toPublicUser(user) : null;
}

export async function getStoredUser(): Promise<PublicAuthUser | null> {
  const userId = getStoredUserId();

  if (!userId) {
    return null;
  }

  const user = await getUserById(userId);

  if (!user) {
    clearStoredUserId();
  }

  return user;
}

export async function registerUser(input: RegisterUserInput): Promise<PublicAuthUser> {
  const normalizedEmail = input.email.trim().toLowerCase();
  const users = await getUsers();
  const existingUser = users.find((user) => user.email.toLowerCase() === normalizedEmail);

  if (existingUser) {
    throw new Error("This email is already registered.");
  }

  const response = await fetch(USERS_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      firstName: input.firstName.trim(),
      lastName: input.lastName.trim(),
      email: normalizedEmail,
      password: input.password,
      role: "user" satisfies AuthRole,
      createdAt: new Date().toISOString(),
    }),
  });

  if (!response.ok) {
    throw new Error("Unable to create account. Please try again.");
  }

  const user = normalizeUser(await response.json());

  if (!user) {
    throw new Error("Account was created, but the response was invalid.");
  }

  return toPublicUser(user);
}

export async function loginUser(email: string, password: string): Promise<PublicAuthUser> {
  const normalizedEmail = email.trim().toLowerCase();
  const users = await getUsers();
  const user = users.find((item) => item.email.toLowerCase() === normalizedEmail);

  if (!user || user.password !== password) {
    throw new Error("Invalid email or password.");
  }

  setStoredUserId(user.id);
  return toPublicUser(user);
}
