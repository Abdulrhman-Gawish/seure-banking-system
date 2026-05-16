const { PrismaClient: AuthPrisma } = require('./auth-service/node_modules/@prisma/client');
const authDb = new AuthPrisma({ datasources: { db: { url: 'postgresql://postgres:admin@localhost:5432/secure_bank_auth?schema=public' } } });

const { PrismaClient: UserPrisma } = require('./user-service/node_modules/@prisma/client');
const userDb = new UserPrisma({ datasources: { db: { url: 'postgresql://postgres:admin@localhost:5432/secure_bank_users?schema=public' } } });

const { PrismaClient: AccountPrisma } = require('./account-service/node_modules/@prisma/client');
const accountDb = new AccountPrisma({ datasources: { db: { url: 'postgresql://postgres:admin@localhost:5432/secure_bank_accounts?schema=public' } } });

async function run() {
  const users = await authDb.user.findMany();
  console.log('Found', users.length, 'users in auth DB.');

  for (const user of users) {
    const profile = await userDb.userProfile.findUnique({ where: { userId: user.id } });
    if (!profile) {
      await userDb.userProfile.create({
        data: {
          userId: user.id,
          email: user.email,
          fullName: user.fullName
        }
      });
      console.log('Created profile for', user.email);
    } else {
      console.log('Profile already exists for', user.email);
    }

    const account = await accountDb.bankAccount.findUnique({ where: { authUserId: user.id } });
    if (!account) {
      const accountNumber = Array.from({ length: 12 }, () => Math.floor(Math.random() * 10)).join('');
      const newAcc = await accountDb.bankAccount.create({
        data: {
          authUserId: user.id,
          accountNumber: accountNumber,
          status: 'ACTIVE',
          balance: 1000.00,
          currency: 'USD'
        }
      });
      await accountDb.accountAudit.create({
        data: {
          accountId: newAcc.id,
          changeType: 'ACCOUNT_CREATED',
          newValue: 'ACTIVE',
          reason: 'Backfill',
          performedBy: 'SYSTEM'
        }
      });
      console.log('Created account for', user.email);
    } else {
      console.log('Account already exists for', user.email);
    }
  }

  await authDb.$disconnect();
  await userDb.$disconnect();
  await accountDb.$disconnect();
  console.log('Done.');
}
run().catch(console.error);
