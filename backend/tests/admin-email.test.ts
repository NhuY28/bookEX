import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import http from "node:http";
import { Role } from "@prisma/client";
import app from "../src/app";
import prisma from "../src/config/database";
import { verifyToken } from "../src/utils/jwt";

async function runTests() {
  const originalAdminEmail = process.env.ADMIN_EMAIL;
  const server = http.createServer(app);
  const emails: string[] = [];
  const password = `Register-${randomUUID()}`;

  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const port = (server.address() as import("node:net").AddressInfo).port;
  const base = `http://127.0.0.1:${port}/api`;
  const email = () => {
    const value = `admin-email-${randomUUID()}@example.com`;
    emails.push(value);
    return value;
  };
  const register = async (address: string, role?: string) => {
    const response = await fetch(`${base}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: address, password, fullName: "Admin email test", role }),
    });
    return { status: response.status, body: await response.json() as any };
  };

  try {
    const adminEmail = email();
    process.env.ADMIN_EMAIL = ` ${adminEmail.toUpperCase()} `;
    const admin = await register(` ${adminEmail.toUpperCase()} `);
    assert.equal(admin.status, 201);
    assert.equal(admin.body.data.user.email, adminEmail);
    assert.equal(admin.body.data.user.role, Role.ADMIN);
    assert.equal(verifyToken(admin.body.data.token).role, Role.ADMIN);
    assert.equal((await prisma.user.findUniqueOrThrow({ where: { email: adminEmail } })).role, Role.ADMIN);
    assert.equal((await fetch(`${base}/users`, { headers: { Authorization: `Bearer ${admin.body.data.token}` } })).status, 200);
    console.log("PASS: matching email creates an admin with an admin token and access");

    const memberEmail = email();
    const member = await register(memberEmail, "ADMIN");
    assert.equal(member.status, 201);
    assert.equal(member.body.data.user.role, Role.USER);
    assert.equal(verifyToken(member.body.data.token).role, Role.USER);
    assert.equal((await fetch(`${base}/users`, { headers: { Authorization: `Bearer ${member.body.data.token}` } })).status, 403);
    console.log("PASS: a different email stays USER even if the request asks for ADMIN");

    const lookalike = `${adminEmail.split("@")[0]}+other@example.com`;
    emails.push(lookalike);
    assert.equal((await register(lookalike)).body.data.user.role, Role.USER);
    assert.equal((await register(adminEmail)).status, 409);
    console.log("PASS: email must match exactly after normalization; duplicates are rejected");

    delete process.env.ADMIN_EMAIL;
    assert.equal((await register(email())).body.data.user.role, Role.USER);
    process.env.ADMIN_EMAIL = "   ";
    assert.equal((await register(email())).body.data.user.role, Role.USER);
    console.log("PASS: missing or blank ADMIN_EMAIL gives ordinary registrations USER");

    process.env.ADMIN_EMAIL = memberEmail;
    const login = await fetch(`${base}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: memberEmail, password }),
    });
    assert.equal(login.status, 200);
    assert.equal(((await login.json()) as any).data.user.role, Role.USER);
    assert.equal((await prisma.user.findUniqueOrThrow({ where: { email: adminEmail } })).role, Role.ADMIN);
    console.log("PASS: changing the setting does not change existing users' roles");

    // Existing database roles remain authoritative, even without ADMIN_EMAIL.
    delete process.env.ADMIN_EMAIL;
    const promoted = await fetch(`${base}/users/${member.body.data.user.id}/role`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${admin.body.data.token}` },
      body: JSON.stringify({ role: Role.ADMIN }),
    });
    assert.equal(promoted.status, 200);
    assert.equal((await prisma.user.findUniqueOrThrow({ where: { email: memberEmail } })).role, Role.ADMIN);

    // The old token's USER claim does not override the updated database role.
    const memberHeaders = { Authorization: `Bearer ${member.body.data.token}` };
    assert.equal((await fetch(`${base}/users`, { headers: memberHeaders })).status, 200);
    const profile = await fetch(`${base}/auth/me`, { headers: memberHeaders });
    assert.equal(profile.status, 200);
    assert.equal(((await profile.json()) as any).data.role, Role.ADMIN);

    const adminLogin = await fetch(`${base}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: memberEmail, password }),
    });
    assert.equal(adminLogin.status, 200);
    const loggedIn = (await adminLogin.json()) as any;
    assert.equal(loggedIn.data.user.role, Role.ADMIN);
    assert.equal(verifyToken(loggedIn.data.token).role, Role.ADMIN);
    console.log("PASS: changing a member's stored role to ADMIN grants access and remains ADMIN on login without ADMIN_EMAIL");
  } finally {
    if (originalAdminEmail === undefined) delete process.env.ADMIN_EMAIL;
    else process.env.ADMIN_EMAIL = originalAdminEmail;
    await new Promise<void>((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
    const users = await prisma.user.findMany({ where: { email: { in: emails } }, select: { id: true } });
    await prisma.activityLog.deleteMany({ where: { userId: { in: users.map((user) => user.id) } } });
    await prisma.user.deleteMany({ where: { email: { in: emails } } });
    await prisma.$disconnect();
  }
}

runTests().catch((error) => {
  console.error("Admin email tests failed:", error);
  process.exitCode = 1;
});
