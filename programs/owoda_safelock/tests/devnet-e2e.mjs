/**
 * End-to-end Devnet verification test for owoda_safelock Anchor program.
 * Tests:
 * 1. create_lock initializes PDA, transfers initial SOL, writes exact 113-byte SolSafeLock layout
 * 2. deposit_lock tops up SOL and updates deposited_lamports
 * 3. withdraw_lock BEFORE unlock_at fails on-chain with custom error 6004 (VaultStillLocked)
 * 4. withdraw_lock AFTER unlock_at succeeds, closes PDA, and returns all SOL + rent to owner
 *
 * Run: NODE_PATH=../../api/node_modules node tests/devnet-e2e.mjs
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  AccountRole,
  address,
  appendTransactionMessageInstruction,
  createKeyPairSignerFromBytes,
  createSolanaRpc,
  createTransactionMessage,
  getAddressEncoder,
  getBase64EncodedWireTransaction,
  getProgramDerivedAddress,
  pipe,
  setTransactionMessageFeePayerSigner,
  setTransactionMessageLifetimeUsingBlockhash,
  signTransactionMessageWithSigners,
} from '../../../api/node_modules/@solana/kit/dist/index.node.mjs';

const PROGRAM_ID = address('9b9JDAhacTsWhrXCJJoQN2dt3FfbjWtXB4qr868iktCn');
const SYSTEM_PROGRAM = address('11111111111111111111111111111111');
const RPC_URL = process.env.SOLANA_DEVNET_RPC_URL || 'https://api.devnet.solana.com';

const DISC_CREATE_LOCK = Uint8Array.from([171, 216, 92, 167, 165, 8, 153, 90]);
const DISC_DEPOSIT_LOCK = Uint8Array.from([90, 43, 86, 52, 220, 191, 182, 1]);
const DISC_WITHDRAW_LOCK = Uint8Array.from([81, 157, 253, 160, 94, 29, 90, 143]);
const DISC_ACCOUNT = Uint8Array.from([162, 167, 26, 21, 174, 209, 3, 176]);

function u64Le(value) {
  const buf = new ArrayBuffer(8);
  new DataView(buf).setBigUint64(0, BigInt(value), true);
  return new Uint8Array(buf);
}

function i64Le(value) {
  const buf = new ArrayBuffer(8);
  new DataView(buf).setBigInt64(0, BigInt(value), true);
  return new Uint8Array(buf);
}

function u32Le(value) {
  const buf = new ArrayBuffer(4);
  new DataView(buf).setUint32(0, value, true);
  return new Uint8Array(buf);
}

function concatBytes(...chunks) {
  const total = chunks.reduce((acc, c) => acc + c.length, 0);
  const out = new Uint8Array(total);
  let offset = 0;
  for (const c of chunks) {
    out.set(c, offset);
    offset += c.length;
  }
  return out;
}

function encodeCreateLockData({ vaultId, label, targetNgn, unlockAt, initialLamports }) {
  const labelBytes = new TextEncoder().encode(label);
  return concatBytes(
    DISC_CREATE_LOCK,
    u64Le(vaultId),
    u32Le(labelBytes.length),
    labelBytes,
    u64Le(targetNgn),
    i64Le(unlockAt),
    u64Le(initialLamports),
  );
}

function encodeDepositLockData(amountLamports) {
  return concatBytes(DISC_DEPOSIT_LOCK, u64Le(amountLamports));
}

function decodeSafeLock(bytes) {
  assert.equal(bytes.length, 113, `Expected 113-byte SolSafeLock, got ${bytes.length}`);
  for (let i = 0; i < 8; i++) {
    assert.equal(bytes[i], DISC_ACCOUNT[i], 'Account discriminator mismatch');
  }
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const vaultId = view.getBigUint64(40, true);
  const labelSlice = bytes.subarray(48, 80);
  const nullIdx = labelSlice.indexOf(0);
  const label = new TextDecoder().decode(nullIdx >= 0 ? labelSlice.subarray(0, nullIdx) : labelSlice);
  const targetNgn = view.getBigUint64(80, true);
  const depositedLamports = view.getBigUint64(88, true);
  const createdAt = view.getBigInt64(96, true);
  const unlockAt = view.getBigInt64(104, true);
  const bump = bytes[112];
  return { vaultId, label, targetNgn, depositedLamports, createdAt, unlockAt, bump };
}

async function sendAndConfirm(rpc, signer, instruction) {
  const { value: latestBlockhash } = await rpc.getLatestBlockhash({ commitment: 'confirmed' }).send();
  const txMessage = pipe(
    createTransactionMessage({ version: 0 }),
    (m) => setTransactionMessageFeePayerSigner(signer, m),
    (m) => setTransactionMessageLifetimeUsingBlockhash(latestBlockhash, m),
    (m) => appendTransactionMessageInstruction(instruction, m),
  );
  const signed = await signTransactionMessageWithSigners(txMessage);
  const wire = getBase64EncodedWireTransaction(signed);
  const sig = await rpc.sendTransaction(wire, { encoding: 'base64', preflightCommitment: 'confirmed' }).send();

  for (let i = 0; i < 30; i++) {
    const status = await rpc.getSignatureStatuses([sig]).send();
    const entry = status.value[0];
    if (entry?.err) {
      throw new Error(`Transaction ${sig} failed: ${JSON.stringify(entry.err)}`);
    }
    if (entry?.confirmationStatus === 'confirmed' || entry?.confirmationStatus === 'finalized') {
      return sig;
    }
    await new Promise((r) => setTimeout(r, 1000));
  }
  throw new Error(`Timed out confirming ${sig}`);
}

async function main() {
  const walletPath = path.join(os.homedir(), '.config', 'solana', 'id.json');
  const secretBytes = Uint8Array.from(JSON.parse(fs.readFileSync(walletPath, 'utf8')));
  const owner = await createKeyPairSignerFromBytes(secretBytes);
  const rpc = createSolanaRpc(RPC_URL);

  const vaultId = BigInt(Date.now());
  const addressEncoder = getAddressEncoder();
  const [vaultPda, expectedBump] = await getProgramDerivedAddress({
    programAddress: PROGRAM_ID,
    seeds: [new TextEncoder().encode('safelock'), addressEncoder.encode(owner.address), u64Le(vaultId)],
  });

  console.log(`Owner:     ${owner.address}`);
  console.log(`Vault PDA: ${vaultPda} (id=${vaultId})`);

  // 1. create_lock (10-second lock so we can test both early rejection and post-unlock release)
  const unlockAt = BigInt(Math.floor(Date.now() / 1000) + 12);
  const initialLamports = 10_000_000n; // 0.01 SOL
  const createSig = await sendAndConfirm(rpc, owner, {
    programAddress: PROGRAM_ID,
    accounts: [
      { address: owner.address, role: AccountRole.WRITABLE_SIGNER },
      { address: vaultPda, role: AccountRole.WRITABLE },
      { address: SYSTEM_PROGRAM, role: AccountRole.READONLY },
    ],
    data: encodeCreateLockData({
      vaultId,
      label: 'Owoda E2E Test',
      targetNgn: 500_000n,
      unlockAt,
      initialLamports,
    }),
  });
  console.log(`1) create_lock confirmed: ${createSig}`);

  const accAfterCreate = await rpc.getAccountInfo(vaultPda, { encoding: 'base64', commitment: 'confirmed' }).send();
  assert.ok(accAfterCreate.value, 'Vault account must exist after create_lock');
  const decodedCreate = decodeSafeLock(Buffer.from(accAfterCreate.value.data[0], 'base64'));
  assert.equal(decodedCreate.vaultId, vaultId);
  assert.equal(decodedCreate.label, 'Owoda E2E Test');
  assert.equal(decodedCreate.targetNgn, 500_000n);
  assert.equal(decodedCreate.depositedLamports, initialLamports);
  assert.equal(decodedCreate.bump, expectedBump);
  console.log('   Decoded PDA verified:', decodedCreate);

  // 2. deposit_lock (+0.005 SOL)
  const topUpLamports = 5_000_000n;
  const depositSig = await sendAndConfirm(rpc, owner, {
    programAddress: PROGRAM_ID,
    accounts: [
      { address: owner.address, role: AccountRole.WRITABLE_SIGNER },
      { address: vaultPda, role: AccountRole.WRITABLE },
      { address: SYSTEM_PROGRAM, role: AccountRole.READONLY },
    ],
    data: encodeDepositLockData(topUpLamports),
  });
  console.log(`2) deposit_lock confirmed: ${depositSig}`);

  const accAfterDeposit = await rpc.getAccountInfo(vaultPda, { encoding: 'base64', commitment: 'confirmed' }).send();
  const decodedDeposit = decodeSafeLock(Buffer.from(accAfterDeposit.value.data[0], 'base64'));
  assert.equal(decodedDeposit.depositedLamports, initialLamports + topUpLamports);
  console.log(`   Updated deposited_lamports = ${decodedDeposit.depositedLamports}`);

  // 3. Early withdraw_lock must FAIL with VaultStillLocked (6004 = 0x1774)
  let earlyRejected = false;
  try {
    await sendAndConfirm(rpc, owner, {
      programAddress: PROGRAM_ID,
      accounts: [
        { address: owner.address, role: AccountRole.WRITABLE_SIGNER },
        { address: vaultPda, role: AccountRole.WRITABLE },
      ],
      data: DISC_WITHDRAW_LOCK,
    });
  } catch (err) {
    const errText = JSON.stringify(err, (_k, v) => (typeof v === 'bigint' ? v.toString() : v)) + String(err);
    assert.ok(
      errText.includes('6004') || errText.includes('0x1774') || errText.includes('VaultStillLocked'),
      `Expected VaultStillLocked (6004), got: ${errText}`,
    );
    earlyRejected = true;
    console.log('3) Early withdraw_lock rejected on-chain with VaultStillLocked (6004) as expected!');
  }
  assert.ok(earlyRejected, 'Early withdraw_lock MUST fail before unlock_at');

  // 4. Wait until unlock_at passes, then withdraw_lock succeeds and closes PDA
  const waitMs = Math.max(2000, Number(unlockAt) * 1000 - Date.now() + 4000);
  console.log(`   Waiting ${Math.ceil(waitMs / 1000)}s for on-chain Clock to pass unlock_at...`);
  await new Promise((r) => setTimeout(r, waitMs));

  const balBefore = (await rpc.getBalance(owner.address, { commitment: 'confirmed' }).send()).value;
  const withdrawSig = await sendAndConfirm(rpc, owner, {
    programAddress: PROGRAM_ID,
    accounts: [
      { address: owner.address, role: AccountRole.WRITABLE_SIGNER },
      { address: vaultPda, role: AccountRole.WRITABLE },
    ],
    data: DISC_WITHDRAW_LOCK,
  });
  console.log(`4) withdraw_lock confirmed: ${withdrawSig}`);

  const accAfterWithdraw = await rpc.getAccountInfo(vaultPda, { encoding: 'base64', commitment: 'confirmed' }).send();
  assert.equal(accAfterWithdraw.value, null, 'Vault PDA must be closed after withdraw_lock');
  const balAfter = (await rpc.getBalance(owner.address, { commitment: 'confirmed' }).send()).value;
  assert.ok(balAfter > balBefore + 14_000_000n, `Owner should reclaim locked SOL + rent (delta=${balAfter - balBefore})`);
  console.log(`   PDA closed cleanly! Owner reclaimed ${Number(balAfter - balBefore) / 1e9} SOL (locked + rent - tx fee).`);
  console.log('\nALL 4 DEVNET E2E SAFELOCK CHECKS PASSED!');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
