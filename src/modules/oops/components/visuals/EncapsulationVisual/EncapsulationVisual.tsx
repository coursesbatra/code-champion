import { useState } from "react";
import { useConsoleLog } from "../../../hooks/useConsoleLog";
import { cx } from "../../../../../utils/cx";
import { MethodButton } from "../../MethodButton";
import { VisualStage } from "../../VisualStage";
import styles from "./EncapsulationVisual.module.css";

type Door = "deposit" | "withdraw" | "balance";
type Flash = { kind: "ok" | "rejected" | "blocked"; door?: Door; key: number };

const DOORS: { id: Door; label: string }[] = [
  { id: "deposit", label: "deposit()" },
  { id: "withdraw", label: "withdraw()" },
  { id: "balance", label: "get balance" },
];

/** A private balance that can only change through methods that check the rules. */
export function EncapsulationVisual({ hint }: { hint: string }) {
  const [balance, setBalance] = useState(100);
  const [flash, setFlash] = useState<Flash | null>(null);
  const { lines, log, clear } = useConsoleLog();

  const show = (kind: Flash["kind"], door?: Door) => setFlash({ kind, door, key: Date.now() });

  const deposit = (amount: number) => {
    log(`account.deposit(${amount})`, "code");
    setBalance(balance + amount);
    show("ok", "deposit");
    log(`✔ rule passed (amount > 0) → balance is now ${balance + amount}`);
  };

  const withdraw = (amount: number) => {
    log(`account.withdraw(${amount})`, "code");
    if (amount > balance) {
      show("rejected", "withdraw");
      log(`Error: Not enough money. The method refused, balance stays ${balance}`, "error");
      return;
    }
    setBalance(balance - amount);
    show("ok", "withdraw");
    log(`✔ rule passed (amount ≤ balance) → balance is now ${balance - amount}`);
  };

  const read = () => {
    log("account.balance", "code");
    show("ok", "balance");
    log(`${balance} (read-only copy, safe to share)`);
  };

  const hack = () => {
    log("account.#balance = -500", "code");
    show("blocked");
    log("Error: Property '#balance' is not accessible outside class 'BankAccount'", "error");
  };

  const reset = () => {
    setBalance(100);
    setFlash(null);
    clear();
  };

  const doorState = (door: Door) =>
    flash?.door === door ? (flash.kind === "rejected" ? styles.doorRejected : styles.doorActive) : undefined;

  return (
    <VisualStage hint={hint} lines={lines} onReset={reset}>
      <div className={styles.layout}>
        <div className={styles.outside}>
          <span className={styles.tag}>Outside code</span>
          <div className={styles.group}>
            <span className={styles.groupLabel}>✅ Through public methods</span>
            <MethodButton onClick={() => deposit(50)}>deposit(50)</MethodButton>
            <MethodButton onClick={() => withdraw(30)}>withdraw(30)</MethodButton>
            <MethodButton onClick={() => withdraw(500)}>withdraw(500)</MethodButton>
            <MethodButton onClick={read}>account.balance</MethodButton>
          </div>
          <div className={styles.group}>
            <span className={styles.groupLabel}>🚫 Touch the data directly</span>
            <MethodButton tone="danger" onClick={hack}>
              account.#balance = -500
            </MethodButton>
          </div>
        </div>

        <div
          key={flash?.kind === "blocked" ? flash.key : "capsule"}
          className={cx(styles.capsule, flash?.kind === "blocked" && styles.shake)}
        >
          <span className={styles.capsuleTitle}>account : BankAccount</span>

          <div className={styles.doors}>
            {DOORS.map((door) => (
              <span key={`${door.id}-${flash?.door === door.id ? flash.key : 0}`} className={cx(styles.door, doorState(door.id))}>
                <span aria-hidden>🚪</span> {door.label}
              </span>
            ))}
          </div>

          <div className={styles.wall}>
            <div
              key={flash?.key ?? 0}
              className={cx(
                styles.vault,
                flash?.kind === "ok" && flash.door !== "balance" && styles.vaultOk,
                (flash?.kind === "rejected" || flash?.kind === "blocked") && styles.vaultNo,
              )}
            >
              <span className={styles.lock} aria-hidden>
                {flash?.kind === "blocked" ? "🛡️" : "🔒"}
              </span>
              <span className={styles.private}>private #balance</span>
              <strong className={styles.amount}>💰 {balance}</strong>
            </div>
            {flash?.kind === "blocked" && <span className={styles.blockedMsg}>Access denied: it&apos;s private!</span>}
          </div>
          <p className={styles.rules}>Rules inside: deposit &gt; 0 · withdraw ≤ balance · never negative</p>
        </div>
      </div>
    </VisualStage>
  );
}
