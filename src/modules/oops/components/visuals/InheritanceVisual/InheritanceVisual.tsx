import { useState } from "react";
import { useConsoleLog } from "../../../hooks/useConsoleLog";
import { cx } from "../../../../../utils/cx";
import { VisualStage } from "../../VisualStage";
import styles from "./InheritanceVisual.module.css";

type ClassName = "Animal" | "Dog" | "Cat";
type Origin = "own" | "inherited" | "overridden";

interface Member {
  name: string;
  origin: Origin;
  output: string;
}

interface ClassInfo {
  icon: string;
  variable: string;
  declaration: string;
  members: Member[];
}

const CLASSES: Record<ClassName, ClassInfo> = {
  Animal: {
    icon: "🐾",
    variable: "animal",
    declaration: "class Animal",
    members: [
      { name: "name", origin: "own", output: '"Buddy"' },
      { name: "eat()", origin: "own", output: "Buddy is eating" },
      { name: "makeSound()", origin: "own", output: "..." },
    ],
  },
  Dog: {
    icon: "🐶",
    variable: "rex",
    declaration: "class Dog extends Animal",
    members: [
      { name: "name", origin: "inherited", output: '"Rex"' },
      { name: "eat()", origin: "inherited", output: "Rex is eating" },
      { name: "makeSound()", origin: "overridden", output: "Woof! 🐕" },
      { name: "fetch()", origin: "own", output: "Rex fetches the ball 🎾" },
    ],
  },
  Cat: {
    icon: "🐱",
    variable: "tom",
    declaration: "class Cat extends Animal",
    members: [
      { name: "name", origin: "inherited", output: '"Tom"' },
      { name: "eat()", origin: "inherited", output: "Tom is eating" },
      { name: "makeSound()", origin: "overridden", output: "Meow! 🐈" },
      { name: "climb()", origin: "own", output: "Tom climbs the tree 🌳" },
    ],
  },
};

const ORIGIN_LABEL: Record<Origin, string> = {
  own: "own",
  inherited: "from Animal",
  overridden: "override",
};

const WHERE: Record<Origin, string> = {
  own: "its own code",
  inherited: "Animal's code",
  overridden: "its own version, not Animal's",
};

/** A clickable class tree: see what each child inherits, overrides and adds. */
export function InheritanceVisual({ hint }: { hint: string }) {
  const [selected, setSelected] = useState<ClassName>("Dog");
  const [lastCalled, setLastCalled] = useState<string | null>(null);
  const { lines, log, clear } = useConsoleLog();
  const info = CLASSES[selected];
  const isChild = selected !== "Animal";

  const select = (name: ClassName) => {
    setSelected(name);
    setLastCalled(null);
  };

  const call = (member: Member) => {
    setLastCalled(member.name);
    log(`${info.variable}.${member.name}`, "code");
    log(`${member.output}   ← runs ${selected === "Animal" ? "Animal's code" : WHERE[member.origin]}`);
  };

  const node = (name: ClassName) => (
    <button
      type="button"
      className={cx(
        styles.node,
        selected === name && styles.selected,
        name === "Animal" && isChild && styles.parentOf,
      )}
      onClick={() => select(name)}
    >
      <span aria-hidden>{CLASSES[name].icon}</span>
      {name}
    </button>
  );

  return (
    <VisualStage
      hint={hint}
      lines={lines}
      onReset={() => {
        select("Dog");
        clear();
      }}
    >
      <div className={styles.layout}>
        <div className={styles.tree}>
          {node("Animal")}
          <svg viewBox="0 0 200 50" preserveAspectRatio="none" className={styles.links} aria-hidden>
            <path d="M100 0 V20 H45 V50" className={cx(styles.link, selected === "Dog" && styles.linkActive)} />
            <path d="M100 0 V20 H155 V50" className={cx(styles.link, selected === "Cat" && styles.linkActive)} />
          </svg>
          <div className={styles.children}>
            {node("Dog")}
            {node("Cat")}
          </div>
          <span className={styles.isA}>{isChild ? `A ${selected} is an Animal` : "The parent (base) class"}</span>
        </div>

        <div key={selected} className={styles.members}>
          <code className={styles.declaration}>{info.declaration}</code>
          <p className={styles.instance}>
            Object: <code>{info.variable}</code>. Click a member to use it.
          </p>
          <div className={styles.memberList}>
            {info.members.map((member, index) => (
              <button
                key={member.name}
                type="button"
                className={cx(
                  styles.member,
                  styles[member.origin],
                  lastCalled === member.name && styles.called,
                )}
                style={{ animationDelay: `${index * 70}ms` }}
                onClick={() => call(member)}
              >
                <code>{member.name}</code>
                {isChild && <span className={styles.badge}>{ORIGIN_LABEL[member.origin]}</span>}
              </button>
            ))}
          </div>
          {isChild && (
            <div className={styles.legend}>
              <span className={styles.inherited}>inherited: free from parent</span>
              <span className={styles.overridden}>overridden: changed</span>
              <span className={styles.own}>own: new in child</span>
            </div>
          )}
        </div>
      </div>
    </VisualStage>
  );
}
