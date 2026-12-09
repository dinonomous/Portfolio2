import Image from "next/image";
import { profile } from "@/content/profile";
import { HeroMask } from "./HeroMask";
import styles from "./Hero.module.css";

const [first, ...rest] = profile.name.split(" ");
// Both layers share this structure so the maroon reveal lines up with the base text.

export function Hero() {
  return (
    <HeroMask
      base={
        <div className={styles.layer}>
          <span className={`dots ${styles.dotsA}`} aria-hidden="true" />
          <div className={styles.text} data-mask-big>
            <h1 className={styles.name}>{first} {rest.join(" ")}</h1>
            <p className={styles.role}>{profile.role}</p>
            <p className={styles.intro}>{profile.intro}</p>
            <p className={styles.sticker}>{profile.availability}</p>
          </div>
          <Image className={styles.photo} src="/assets/photoFrame.png" alt={`Portrait of ${profile.name}`}
            width={489} height={494} sizes="(max-width: 40rem) 6rem, 16rem" preload />
        </div>
      }
      alt={
        <div className={`${styles.layer} ${styles.alt}`}>
          <span className={`dots ${styles.dotsB}`} />
          <div className={styles.text}>
            <p className={styles.name}>{profile.alias}</p>
            <p className={styles.role}>{profile.aliasRole}</p>
            <p className={styles.intro}>{profile.aliasIntro}</p>
            <p className={styles.sticker}>The other résumé</p>
          </div>
          <Image className={styles.photo} src="/assets/photoFrame.png" alt="" width={489} height={494}
            sizes="(max-width: 40rem) 6rem, 16rem" />
        </div>
      }
    />
  );
}
